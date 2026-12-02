// Сторож выпуска (.github/scripts/watchdog-*.sh, #86): поддельные gh и npm в PATH.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, chmodSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const days = n => new Date(Date.now() - n * 86400e3).toISOString()

function run (script, { pulls = [], crash = [], release = null, npmHas = true, env = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'watchdog-'))
  const bin = join(dir, 'bin')
  execFileSync('mkdir', ['-p', bin, join(dir, 'packages/icons-json')])
  // collect берёт имя пакета из packages/icons-json/package.json текущего каталога
  writeFileSync(join(dir, 'packages/icons-json/package.json'), readFileSync(join(root, 'packages/icons-json/package.json')))
  writeFileSync(join(dir, 'pulls.json'), JSON.stringify(pulls))
  writeFileSync(join(dir, 'crash.json'), JSON.stringify(crash))
  writeFileSync(join(dir, 'release.json'), JSON.stringify(release))
  writeFileSync(join(bin, 'gh'), `#!/usr/bin/env bash
echo "$*" >> "${dir}/gh.log"
case "$*" in
  *pulls\\?state=open*) cat "${dir}/pulls.json" ;;
  *severity*) cat "${dir}/crash.json" ;;
  *releases/latest*) if [ "$(cat "${dir}/release.json")" = null ]; then echo 'HTTP 404' >&2; exit 1; fi; cat "${dir}/release.json" ;;
  *issues\\?state=open*) echo '[]' ;;
  *) cat > /dev/null ;;
esac
`)
  writeFileSync(join(bin, 'npm'), npmHas ? '#!/usr/bin/env bash\necho 0.5.0\n' : '#!/usr/bin/env bash\necho "npm error code E404" >&2; exit 1\n')
  chmodSync(join(bin, 'gh'), 0o755); chmodSync(join(bin, 'npm'), 0o755)
  const out = join(dir, 'out')
  writeFileSync(out, '')
  execFileSync('bash', [join(root, '.github/scripts', script)], {
    cwd: dir,
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, REPO: 'bx-shef/b24-icons', MAX_OPEN_DAYS: '14', CRASH_MAX_OPEN_DAYS: '2', MARKER: '<!-- release-watchdog -->', GITHUB_OUTPUT: out, API_RETRY_SLEEP: '0', ...env },
    stdio: 'pipe'
  })
  return { dir, output: readFileSync(out, 'utf8'), findings: existsSync(join(dir, 'findings.md')) ? readFileSync(join(dir, 'findings.md'), 'utf8') : '', log: existsSync(join(dir, 'gh.log')) ? readFileSync(join(dir, 'gh.log'), 'utf8') : '' }
}

const pr = age => [{ number: 77, created_at: days(age), labels: [{ name: 'autorelease: pending' }] }]

const withPkg = opts => run('watchdog-collect.sh', opts)

test('watchdog: свежий PR выпуска — тишина', () => {
  const r = withPkg({ pulls: pr(3) })
  assert.match(r.output, /found=false/)
})

test('watchdog: PR выпуска старше 14 дней — находка', () => {
  const r = withPkg({ pulls: pr(15) })
  assert.match(r.output, /found=true/)
  assert.match(r.findings, /PR выпуска #77 открыт 15 дн\./)
})

test('watchdog: при severity:crash порог 2 дня', () => {
  const r = withPkg({ pulls: pr(3), crash: [{ number: 1 }] })
  assert.match(r.output, /found=true/)
})

test('watchdog: тег есть, версии в npm нет — находка', () => {
  const r = withPkg({ release: { tag_name: 'v0.6.0' }, npmHas: false })
  assert.match(r.findings, /Тег `v0\.6\.0` есть, а `@bxshefby\/icons-json@0\.6\.0` в npm нет/)
})

test('watchdog: отчёт открывает issue с маркером', () => {
  const r = withPkg({ pulls: pr(20) })
  execFileSync('bash', [join(root, '.github/scripts/watchdog-report.sh')], {
    cwd: r.dir,
    env: { ...process.env, PATH: `${r.dir}/bin:${process.env.PATH}`, REPO: 'bx-shef/b24-icons', MARKER: '<!-- release-watchdog -->', API_RETRY_SLEEP: '0' },
    stdio: 'pipe'
  })
  assert.match(readFileSync(join(r.dir, 'gh.log'), 'utf8'), /repos\/bx-shef\/b24-icons\/issues -f title=chore: выпуск ждёт/)
  assert.match(readFileSync(join(r.dir, 'body.md'), 'utf8'), /^<!-- release-watchdog -->/)
})

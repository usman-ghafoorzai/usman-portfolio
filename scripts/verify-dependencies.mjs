import {spawnSync} from 'node:child_process'
import {mkdtempSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const npmCli = process.env.npm_execpath
if (!npmCli) throw new Error('Run dependency verification through npm.')

const diagnostics = mkdtempSync(join(tmpdir(), 'portfolio-dependencies-'))
const checks = [
  ['install', ['ci']],
  ['tree', ['ls', '--all', '--json']],
  ['audit', ['audit', '--json']],
]
if (process.argv.includes('--runtime')) {
  checks.push(['runtime-audit', ['audit', '--omit=dev', '--json']])
}

for (const [name, args] of checks) {
  const result = spawnSync(process.execPath, [npmCli, '--logs-dir', diagnostics, ...args], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  writeFileSync(join(diagnostics, `${name}.stdout`), result.stdout ?? '')
  writeFileSync(join(diagnostics, `${name}.stderr`), result.stderr ?? '')
  let passed = !result.error && result.status === 0
  if (name.includes('audit') && passed) {
    try {
      const report = JSON.parse(result.stdout)
      passed = report.metadata?.vulnerabilities?.total === 0 &&
        Object.keys(report.vulnerabilities ?? {}).length === 0
    } catch {
      passed = false
    }
  }
  if (!passed) {
    console.error(`Dependency ${name} verification failed. Review private diagnostics.`)
    process.exit(1)
  }
}

console.log('Dependency installation, tree and audit verification passed.')

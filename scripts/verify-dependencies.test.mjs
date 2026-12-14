import {spawnSync} from 'node:child_process'
import {mkdtempSync, writeFileSync} from 'node:fs'
import {afterEach, beforeEach, expect, test, vi} from 'vitest'

vi.mock('node:child_process', () => ({spawnSync: vi.fn()}))
vi.mock('node:fs', () => ({mkdtempSync: vi.fn(), writeFileSync: vi.fn()}))

const marker = 'PRIVATE_DIAGNOSTIC_SENTINEL'

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('npm_execpath', 'npm-cli.js')
  vi.mocked(spawnSync).mockReset()
  vi.mocked(writeFileSync).mockReset()
  vi.mocked(mkdtempSync).mockReturnValue('private-diagnostics')
  vi.spyOn(process, 'exit').mockImplementation(code => { throw new Error('exit ' + code) })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

function scenario(name) {
  vi.mocked(spawnSync).mockImplementation((_command, args) => {
    const phase = args.includes('ci') ? 'install' : args.includes('ls') ? 'tree' : 'audit'
    return {
      status: name === phase ? 1 : 0,
      stdout: name === 'malformed' ? 'invalid json' : JSON.stringify({
        metadata: {vulnerabilities: {total: name === 'finding' ? 1 : 0}},
        vulnerabilities: name === 'inconsistent' ? {example: {}} : {},
      }),
      stderr: marker,
    }
  })
}

test.each(['install', 'tree', 'audit', 'malformed', 'finding', 'inconsistent'])(
  'fails closed for %s without publishing private diagnostics', async name => {
    scenario(name)
    await expect(import('./verify-dependencies.mjs')).rejects.toThrow('exit 1')
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('verification failed'))
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(marker)
    expect(writeFileSync).toHaveBeenCalledWith(expect.any(String), marker)
  },
)

test('accepts successful installation, tree and full audit', async () => {
  scenario('success')
  await import('./verify-dependencies.mjs')
  expect(spawnSync).toHaveBeenCalledTimes(3)
  for (const [, args] of vi.mocked(spawnSync).mock.calls) {
    expect(args).toEqual(expect.arrayContaining(['--logs-dir', 'private-diagnostics']))
  }
  expect(console.log).toHaveBeenCalledWith(expect.stringContaining('verification passed'))
  expect(JSON.stringify(vi.mocked(console.log).mock.calls)).not.toContain(marker)
})

test('rejects a failed production-only audit after the full audit passes', async () => {
  scenario('success')
  const normalRun = vi.mocked(spawnSync).getMockImplementation()
  vi.mocked(spawnSync).mockImplementation((command, args, options) =>
    args.includes('--omit=dev') ? {status: 1, stdout: '{}', stderr: marker} :
      normalRun(command, args, options))
  const originalArgs = process.argv
  process.argv = [...originalArgs, '--runtime']
  try {
    await expect(import('./verify-dependencies.mjs')).rejects.toThrow('exit 1')
    expect(spawnSync).toHaveBeenCalledTimes(4)
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(marker)
  } finally {
    process.argv = originalArgs
  }
})

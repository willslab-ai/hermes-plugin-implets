// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { expect, it } from 'vitest'

it('ships one ESM entry and imports only host modules', async () => {
  const source = readFileSync('desktop/plugin.js', 'utf8')
  const result = await build({
    stdin: { contents: source },
    bundle: false,
    metafile: true,
    write: false,
    format: 'esm'
  })
  const imports = Object.values(result.metafile.outputs)[0].imports
  expect(imports.length).toBeGreaterThan(0)
  const allowed = ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', '@hermes/plugin-sdk']
  for (const entry of imports) expect(allowed).toContain(entry.path)
  expect(Buffer.byteLength(source)).toBeLessThan(512 * 1024)
})

it.skipIf(!process.env.HERMES_CHECKOUT)('passes the host desktop admission and review checks', () => {
  const result = execFileSync(
    process.env.PYTHON || 'python',
    [
      '-c',
      'from pathlib import Path; import sys; from hermes_cli.plugin_validate_desktop import desktop_surface_hits as hits, desktop_review_findings as review; p=Path(sys.argv[1]); print(hits(p) + hits(p, review))',
      process.cwd()
    ],
    { cwd: process.env.HERMES_CHECKOUT, encoding: 'utf8' }
  )
  expect(result.trim()).toBe('[]')
})

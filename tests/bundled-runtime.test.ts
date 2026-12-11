import { expect, it } from 'vitest'

it('ships the runtime configurator in the installed Desktop bundle', async () => {
  // @ts-expect-error The generated JavaScript artifact has no declaration file.
  const bundle = await import('../desktop/plugin.js')
  expect(typeof bundle.configureImpletRuntime).toBe('function')
  expect(() => bundle.configureImpletRuntime({ ambientFps: 12 })).not.toThrow()
})

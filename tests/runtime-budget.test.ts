import { afterEach, expect, it, vi } from 'vitest'

const { configureImpletRuntime } = vi.hoisted(() => ({ configureImpletRuntime: vi.fn() }))

vi.mock('@implets/core', async original => ({
  ...(await original<typeof import('@implets/core')>()),
  configureImpletRuntime
}))

afterEach(() => configureImpletRuntime.mockReset())

it('tunes the shared Implet loop for Hermes Desktop when the plugin activates', async () => {
  const { default: plugin, DESKTOP_RUNTIME } = await import('../src')
  plugin.register({ register: vi.fn(() => () => {}), onDispose: () => {} } as never)
  expect(configureImpletRuntime).toHaveBeenCalledWith(DESKTOP_RUNTIME)
  expect(DESKTOP_RUNTIME).toEqual({ activeFps: 30, ambientFps: 12, pauseWhenUnfocused: true })
})

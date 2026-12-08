import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import plugin from '../src'
import { AppearanceMotionSetting } from '../src/appearance-settings'
import { ImpletAvatar } from '../src/face'
import { SettingsEditor } from '../src/settings-editor'
import { useAgentIdentity, persistPortalAgentAppearance, syncAgentPortraitAsset } from './sdk'
import { editorDna } from '../src/dna'
vi.mock('../src/dna', async original => ({
  ...(await original<typeof import('../src/dna')>()),
  renderImpletPng: vi.fn(async () => 'portrait')
}))
vi.mock('@implets/react', () => ({
  Implet: ({ animated, title }: { animated?: boolean; title?: string }) => (
    <div data-testid={`implet-${title}`} data-animated={String(Boolean(animated))} />
  ),
  ImpletStudio: ({
    value,
    onChange,
    footerSlot
  }: {
    value: string
    onChange(dna: string): void
    footerSlot: import('react').ReactNode
  }) => (
    <>
      <input aria-label="DNA" value={value} onChange={e => onChange(e.target.value)} />
      {footerSlot}
    </>
  )
}))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

it('registers only on activation and removes its stylesheet', () => {
  const cleanups: Array<() => void> = []
  const register = vi.fn(() => () => {})
  expect(document.head.querySelector('style[data-hermes-plugin]')).toBeNull()
  expect(plugin.register({ register, onDispose: fn => cleanups.push(fn) })).toBeUndefined()
  expect(register).toHaveBeenCalledTimes(4)
  expect(document.head.querySelector('style[data-hermes-plugin]')).toBeTruthy()
  cleanups.forEach(fn => fn())
  expect(document.head.querySelector('style[data-hermes-plugin]')).toBeNull()
})

it('scopes the draft and retry to the editing owner', async () => {
  const identity = {
    owner: { connectionId: 'left', profile: 'sage' },
    name: 'sage',
    color: null,
    shape: null,
    hasPhoto: false
  }
  useAgentIdentity.mockReturnValue(identity)
  const view = render(<SettingsEditor />)
  const draft = 'v1:star:gloss:c=123456'
  fireEvent.change(screen.getByLabelText('DNA'), { target: { value: draft } })
  useAgentIdentity.mockReturnValue({ ...identity, owner: { ...identity.owner, connectionId: 'right' } })
  view.rerender(<SettingsEditor />)
  expect((screen.getByLabelText('DNA') as HTMLInputElement).value).toBe(editorDna(null, 'sage'))
  fireEvent.change(screen.getByLabelText('DNA'), { target: { value: draft } })
  persistPortalAgentAppearance.mockResolvedValueOnce({
    metadataSaved: true,
    assetSynced: false,
    error: 'upload failed'
  })
  fireEvent.click(screen.getByText('Use & Save Implet'))
  const next = 'implets:' + draft
  await waitFor(() =>
    expect(persistPortalAgentAppearance).toHaveBeenCalledWith(
      { connectionId: 'right', profile: 'sage' },
      { image: null, shape: next, portraitPng: 'portrait' }
    )
  )
  syncAgentPortraitAsset.mockResolvedValue({ metadataSaved: true, assetSynced: true })
  fireEvent.click(await screen.findByText('Retry portrait'))
  await screen.findByText('Portrait saved.')
  expect(syncAgentPortraitAsset).toHaveBeenCalledWith({ connectionId: 'right', profile: 'sage' }, next, 'portrait')
})

it('supports global and per-agent animation switches and disables per-agent when global is off', () => {
  const store = new Map<string, unknown>()
  const cleanups: Array<() => void> = []
  plugin.register({
    storage: {
      get: <T,>(k: string, fallback: T) => (store.has(k) ? (store.get(k) as T) : fallback),
      set: (k: string, v: unknown) => {
        store.set(k, v)
      },
      remove: (k: string) => {
        store.delete(k)
      }
    },
    register: vi.fn(() => () => {}),
    onDispose: fn => cleanups.push(fn)
  })
  useAgentIdentity.mockReturnValue({
    owner: { connectionId: 'local', profile: 'sage' },
    name: 'sage',
    color: null,
    shape: 'implets:v1:pebble:clay:c=8b5cf6',
    hasPhoto: false
  })
  const shape = 'implets:v1:pebble:clay:c=8b5cf6'
  render(
    <>
      <AppearanceMotionSetting />
      <SettingsEditor />
      <ImpletAvatar animated color={null} name="sage" shape={shape} size={36} />
      <ImpletAvatar animated color={null} name="scout" shape={shape} size={36} />
    </>
  )
  const globalToggle = screen.getByLabelText('Animate Implets') as HTMLInputElement
  const agentToggle = screen.getByRole('switch', { name: 'Animate this Implet' }) as HTMLButtonElement
  expect(globalToggle.checked).toBe(true)
  expect(agentToggle.getAttribute('aria-checked')).toBe('true')
  expect(agentToggle.disabled).toBe(false)
  expect(screen.getByTestId('implet-sage').getAttribute('data-animated')).toBe('true')
  expect(screen.getByTestId('implet-scout').getAttribute('data-animated')).toBe('true')

  // Turn off animation for just sage
  fireEvent.click(agentToggle)
  expect(agentToggle.getAttribute('aria-checked')).toBe('false')
  expect(screen.getByTestId('implet-sage').getAttribute('data-animated')).toBe('false')
  expect(screen.getByTestId('implet-scout').getAttribute('data-animated')).toBe('true')

  // Turn global animation off -> scout also stops, per-agent switch is disabled & off
  fireEvent.click(globalToggle)
  expect(globalToggle.checked).toBe(false)
  expect(agentToggle.disabled).toBe(true)
  expect(agentToggle.getAttribute('aria-checked')).toBe('false')
  expect(screen.getByTestId('implet-sage').getAttribute('data-animated')).toBe('false')
  expect(screen.getByTestId('implet-scout').getAttribute('data-animated')).toBe('false')

  // Turn global back on -> scout resumes, sage remembers its off setting, per-agent re-enabled
  fireEvent.click(globalToggle)
  expect(agentToggle.disabled).toBe(false)
  expect(agentToggle.getAttribute('aria-checked')).toBe('false')
  expect(screen.getByTestId('implet-sage').getAttribute('data-animated')).toBe('false')
  expect(screen.getByTestId('implet-scout').getAttribute('data-animated')).toBe('true')

  cleanups.forEach(fn => fn())
})

it('toggles Use Implet cleanly between remembered Implet and remembered cyanotype orb without lighting up Save', async () => {
  const store = new Map<string, unknown>()
  const cleanups: Array<() => void> = []
  plugin.register({
    storage: {
      get: <T,>(k: string, fallback: T) => (store.has(k) ? (store.get(k) as T) : fallback),
      set: (k: string, v: unknown) => {
        store.set(k, v)
      },
      remove: (k: string) => {
        store.delete(k)
      }
    },
    register: vi.fn(() => () => {}),
    onDispose: fn => cleanups.push(fn)
  })
  const baseIdentity = {
    owner: { connectionId: 'local', profile: 'sage' },
    name: 'sage',
    color: null,
    shape: 'orb:42',
    hasPhoto: false
  }
  useAgentIdentity.mockReturnValue(baseIdentity)
  const view = render(<SettingsEditor />)

  // When using an orb, Use Implet is OFF, Save Implet is NOT shown, and Animate this Implet is disabled
  const useSwitch = screen.getByRole('switch', { name: 'Use Implet' }) as HTMLButtonElement
  const motionSwitch = screen.getByRole('switch', { name: 'Animate this Implet' }) as HTMLButtonElement
  expect(useSwitch.getAttribute('aria-checked')).toBe('false')
  expect(screen.queryByText('Save Implet')).toBeNull()
  expect(screen.queryByText('Use & Save Implet')).toBeNull()
  expect(motionSwitch.disabled).toBe(true)

  // Turn Use Implet ON -> saves Implet + 160x160 PNG
  persistPortalAgentAppearance.mockResolvedValue({ metadataSaved: true, assetSynced: true })
  fireEvent.click(useSwitch)
  const savedDna = editorDna(null, 'sage')
  await waitFor(() =>
    expect(persistPortalAgentAppearance).toHaveBeenCalledWith(
      baseIdentity.owner,
      { shape: 'implets:' + savedDna, image: null, portraitPng: 'portrait' }
    )
  )

  // Rerender as active Implet -> Use Implet is ON, Save Implet disabled until edited
  const activeIdentity = { ...baseIdentity, shape: 'implets:' + savedDna }
  useAgentIdentity.mockReturnValue(activeIdentity)
  view.rerender(<SettingsEditor />)
  expect(screen.getByRole('switch', { name: 'Use Implet' }).getAttribute('aria-checked')).toBe('true')
  expect((screen.getByText('Save Implet') as HTMLButtonElement).disabled).toBe(true)

  // Turn Use Implet OFF -> restores previously remembered orb:42!
  persistPortalAgentAppearance.mockClear()
  fireEvent.click(screen.getByRole('switch', { name: 'Use Implet' }))
  await waitFor(() =>
    expect(persistPortalAgentAppearance).toHaveBeenCalledWith(baseIdentity.owner, { shape: 'orb:42', image: null })
  )

  cleanups.forEach(fn => fn())
})

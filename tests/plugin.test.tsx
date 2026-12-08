import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import plugin from '../src'
import { SettingsEditor } from '../src/settings-editor'
import { useAgentIdentity, persistPortalAgentAppearance, syncAgentPortraitAsset, host } from './sdk'
import { editorDna } from '../src/dna'
vi.mock('../src/dna', async original => ({
  ...(await original<typeof import('../src/dna')>()),
  renderBotlingPng: vi.fn(async () => 'portrait')
}))
vi.mock('@botlings/react', () => ({
  BotlingStudio: ({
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
  expect(register).toHaveBeenCalledTimes(3)
  expect(document.head.querySelector('style[data-hermes-plugin]')).toBeTruthy()
  cleanups.forEach(fn => fn())
  expect(document.head.querySelector('style[data-hermes-plugin]')).toBeNull()
})

it('scopes the draft and retry to the editing owner and applies defaults only to eligible rows', async () => {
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
  fireEvent.click(screen.getByText('Save Botling'))
  const next = 'botlings:' + draft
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
  host.requestProfile.mockResolvedValue({
    profiles: [
      { name: 'photo', has_avatar: true, ui_meta: { 'hermes-bots': { imageKind: 'photo' } } },
      { name: 'picked', ui_meta: { 'hermes-bots': { shape: 'orb:5' } } },
      { name: 'fresh' }
    ]
  })
  persistPortalAgentAppearance.mockResolvedValue({ metadataSaved: true, assetSynced: true })
  fireEvent.click(screen.getByText('Apply Botlings to uncustomized agents'))
  await screen.findByText('Applied Botlings to 1 agents.')
  expect(persistPortalAgentAppearance).toHaveBeenLastCalledWith(
    { connectionId: 'right', profile: 'fresh' },
    expect.objectContaining({ shape: expect.stringMatching(/^botlings:v1:/), portraitPng: 'portrait' })
  )
})

import { vi } from 'vitest'
export const AGENT_AVATAR_PROVIDER_AREA = 'agent.avatarProvider'
export const AGENT_AVATAR_PICKER_AREA = 'agent.avatarPicker'
export const AGENT_IDENTITY_AREA = 'agent.identity'
export const APPEARANCE_AREAS = { extra: 'appearance.extra' } as const
export const useAgentIdentity = vi.fn()
export const persistPortalAgentAppearance = vi.fn()
export const syncAgentPortraitAsset = vi.fn()
export const defaultAvatarIndexFor = vi.fn(() => 7)
export const formatOrbShape = vi.fn((index: number, inverted = false) =>
  inverted ? `orb:${index}:inv` : `orb:${index}`
)
export const host = { requestProfile: vi.fn() }

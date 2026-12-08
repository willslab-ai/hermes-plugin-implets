import { Botling } from '@botlings/react'
import type { AgentAvatarRenderProps } from '@hermes/plugin-sdk'
import { readShape } from './dna'

// Botling SVGs include generous viewBox headroom (-8 -16 60 68) for hats, halos, and shadows.
// Scaling 1.24x matches the optical weight of circular stock orbs inside overflow-visible slots.
const OPTICAL_STYLE = { transform: 'scale(1.24)', transformOrigin: 'center' } as const

export function BotlingAvatar({ shape, name, color, ...props }: AgentAvatarRenderProps) {
  const config = readShape(shape, name, color)
  return config ? <Botling {...props} config={config} style={OPTICAL_STYLE} title={name} /> : null
}

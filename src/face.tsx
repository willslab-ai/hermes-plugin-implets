import { Botling } from '@botlings/react'
import type { AgentAvatarRenderProps } from '@hermes/plugin-sdk'
import { readShape } from './dna'
import { useMotionPrefs } from './motion'

// Botling SVGs include generous viewBox headroom (-8 -16 60 68) for hats, halos, and shadows.
// Scale slightly higher in 24-32px chat-message slots so faces match stock orb weight, while
// keeping tiny <=20px stacked chips modest so circular AvatarStack wrappers don't clip toppers.
function opticalScale(size: number) {
  if (size <= 20) return 1.2
  if (size <= 32) return 1.38
  return 1.26
}

export function BotlingAvatar({ shape, name, color, animated, size, ...props }: AgentAvatarRenderProps) {
  const { isBotlingAnimated } = useMotionPrefs()
  const config = readShape(shape, name, color)
  return config ? (
    <Botling
      {...props}
      animated={Boolean(animated && isBotlingAnimated(name))}
      config={config}
      size={size}
      style={{ transform: `scale(${opticalScale(size)})`, transformOrigin: 'center' }}
      title={name}
    />
  ) : null
}

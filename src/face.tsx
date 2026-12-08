import { Botling } from '@botlings/react'
import type { AgentAvatarRenderProps } from '@hermes/plugin-sdk'
import { readShape } from './dna'

export function BotlingAvatar({ shape, name, color, ...props }: AgentAvatarRenderProps) {
  const config = readShape(shape, name, color)
  return config ? <Botling {...props} config={config} title={name} /> : null
}

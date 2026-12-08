import {
  botlingFromSeed,
  DEFAULT_BOTLING_CONFIG,
  encodeBotlingDna,
  normalizeHex,
  parseBotlingDna,
  parseCssColor,
  renderBotlingSvg,
  rgbToHex
} from '@botlings/core'

const legacyEyes: Record<string, number> = { sm: 0.78, md: 1, lg: 1.24, xl: 1.48 }

function seeded(name: string) {
  return ['default', 'hermes'].includes(name.trim().toLowerCase())
    ? { ...DEFAULT_BOTLING_CONFIG, variant: 'squircle' as const }
    : botlingFromSeed(name)
}

export function readShape(shape: string | null, name = 'agent', color?: string | null) {
  if (!shape) return null
  if (shape.startsWith('botlings:')) {
    const dna = shape.slice('botlings:'.length)
    return dna.startsWith('v1:') ? parseBotlingDna(dna) : null
  }
  if (shape.startsWith('v1:')) return parseBotlingDna(shape)
  if (shape === 'botling' || shape === 'grokbot') return seeded(name)
  if (!/^(botling|grokbot):/.test(shape)) return null
  const fallback = seeded(name)
  const [prefix, variant, finish, options = ''] = shape.split(':')
  if (prefix === 'botling' && shape.startsWith('botling:v1:')) return parseBotlingDna(shape.slice(8))
  const finishColor = normalizeHex(finish) ?? (finish && /^hsla?\(/i.test(finish) ? finish : null)
  const legacyColor = finishColor ?? color
  if (!variant) return null
  const bodyColor = legacyColor ? rgbToHex(parseCssColor(legacyColor)) : fallback.color
  const tokens = ['c=' + bodyColor.slice(1)]
  if (prefix === 'grokbot') {
    tokens.push('e=1')
  }
  // Commas inside legacy CSS colors are part of the value.
  for (const token of options.split(/,(?=[a-z]+=)/)) {
    const [key, value] = token.split('=')
    if (!value || !key) {
      continue
    }
    if (key === 'e' && Object.hasOwn(legacyEyes, value)) {
      tokens.push('e=' + legacyEyes[value])
    } else if (key === 'hc') {
      tokens.push('tc=' + (value === 'blonde' ? 'gold' : value))
    } else if (key === 'c' && !normalizeHex(value)) {
      tokens.push('c=' + rgbToHex(parseCssColor(value)).slice(1))
    } else {
      tokens.push(token)
    }
  }
  const dna = [
    'v1',
    variant || fallback.variant,
    finish === 'chrome' ? 'gloss' : finishColor ? 'clay' : finish || 'clay',
    tokens.join(',')
  ].join(':')
  return parseBotlingDna(dna)
}

export function matchesShape(shape: string) {
  return readShape(shape) !== null
}
export function editorDna(shape: string | null, name: string, color?: string | null) {
  return encodeBotlingDna(readShape(shape, name, color) ?? seeded(name))
}
export function writeShape(dna: string) {
  const config = parseBotlingDna(dna)
  if (!config) throw new Error('Invalid Botling DNA.')
  return 'botlings:' + encodeBotlingDna(config)
}
export async function renderBotlingPng(shape: string, name = 'agent', color?: string | null): Promise<string> {
  const dna = readShape(shape, name, color)
  if (!dna) throw new Error('Invalid Botling shape.')
  const size = 160
  const svg = renderBotlingSvg(dna, { size, animated: false })
  const image = new Image()
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Portrait canvas is unavailable.')
  }
  context.drawImage(image, 0, 0, size, size)
  return canvas.toDataURL('image/png')
}

import {
  impletFromSeed,
  DEFAULT_IMPLET_CONFIG,
  encodeImpletDna,
  parseImpletDna,
  renderImpletSvg
} from '@implets/core'

function seeded(name: string) {
  return ['default', 'hermes'].includes(name.trim().toLowerCase())
    ? { ...DEFAULT_IMPLET_CONFIG, variant: 'squircle' as const }
    : impletFromSeed(name)
}

/** Reads a stored avatar shape: `implets:v1:...` (written by this plugin) or bare `v1:...` DNA. */
export function readShape(shape: string | null) {
  if (!shape) return null
  if (shape.startsWith('implets:')) {
    const dna = shape.slice('implets:'.length)
    return dna.startsWith('v1:') ? parseImpletDna(dna) : null
  }
  return shape.startsWith('v1:') ? parseImpletDna(shape) : null
}

export function matchesShape(shape: string) {
  return readShape(shape) !== null
}
export function editorDna(shape: string | null, name: string) {
  return encodeImpletDna(readShape(shape) ?? seeded(name))
}
export function writeShape(dna: string) {
  const config = parseImpletDna(dna)
  if (!config) throw new Error('Invalid Implet DNA.')
  return 'implets:' + encodeImpletDna(config)
}
export async function renderImpletPng(shape: string): Promise<string> {
  const dna = readShape(shape)
  if (!dna) throw new Error('Invalid Implet shape.')
  const size = 160
  const svg = renderImpletSvg(dna, { size, animated: false })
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

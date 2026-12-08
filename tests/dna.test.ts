import { describe, expect, it } from 'vitest'
import { editorDna, matchesShape, readShape, writeShape } from '../src/dna'

describe('persisted identities', () => {
  it('writes canonical namespaced DNA and declines other schemes', () => {
    const shape = writeShape('v1:star:gloss:c=123456')
    expect(shape).toBe('implets:v1:star:gloss:c=123456')
    expect(readShape(shape)).toEqual(readShape(shape.slice('implets:'.length)))
    for (const raw of ['v1:foreign:data', 'implets:v1:foreign:data', 'orb:30', 'implets:', 'grokbot-extra'])
      expect(matchesShape(raw)).toBe(false)
  })
  it('rejects retired brand schemes and seeds an editor default', () => {
    for (const raw of ['implet', 'implet:star', 'implet:v1:star:clay', 'botlings:v1:star:clay', 'grokbot:star'])
      expect(matchesShape(raw)).toBe(false)
    expect(editorDna(null, 'default')).toMatch(/^v1:squircle:/)
  })
})

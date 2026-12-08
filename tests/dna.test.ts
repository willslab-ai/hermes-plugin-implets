import { describe, expect, it } from 'vitest'
import { editorDna, matchesShape, readShape, writeShape } from '../src/dna'

describe('persisted identities', () => {
  it('writes canonical namespaced DNA and declines other schemes', () => {
    const shape = writeShape('v1:star:gloss:c=123456')
    expect(shape).toBe('botlings:v1:star:gloss:c=123456')
    expect(readShape(shape)).toEqual(readShape(shape.slice('botlings:'.length)))
    for (const raw of ['v1:foreign:data', 'botlings:v1:foreign:data', 'orb:30', 'botlings:', 'grokbot-extra'])
      expect(matchesShape(raw)).toBe(false)
  })
  it('migrates saved and seeded legacy forms', () => {
    for (const raw of ['botling', 'grokbot', 'botling:star', 'grokbot:star', 'botling:v1:star:clay'])
      expect(matchesShape(raw)).toBe(true)
    expect(readShape('grokbot:squircle:chrome:e=lg,hc=blonde,c=hsl(120, 100%, 50%)')).toMatchObject({
      variant: 'squircle',
      finish: 'gloss',
      eyeSize: 1.24,
      color: '#00ff00'
    })
    for (const color of ['#ff0000', 'ff0000', 'hsl(0, 100%, 50%)']) {
      expect(readShape('grokbot:star:' + color)?.color).toBe('#ff0000')
    }
    expect(editorDna(null, 'default')).toMatch(/^v1:squircle:/)
  })
})

import { ImpletStudio } from '@implets/react'
import type { AgentAvatarPickerProps } from '@hermes/plugin-sdk'
import { editorDna, matchesShape, writeShape } from './dna'

export function PickerEditor({ name, color, shape, hasPhoto, onSelect }: AgentAvatarPickerProps) {
  const dna = editorDna(shape, name)
  const select = (value: string) => onSelect(writeShape(value))
  return (
    <ImpletStudio
      name={name}
      value={dna}
      onChange={select}
      stageSize={260}
      showNameInput={false}
      footerSlot={
        (hasPhoto || !matchesShape(shape)) && (
          <button className="bs-btn primary" type="button" onClick={() => select(dna)}>
            Use this Implet
          </button>
        )
      }
    />
  )
}

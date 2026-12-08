import { BotlingStudio } from '@botlings/react'
import type { AgentAvatarPickerProps } from '@hermes/plugin-sdk'
import { editorDna, matchesShape, writeShape } from './dna'

export function PickerEditor({ name, color, shape, hasPhoto, onSelect }: AgentAvatarPickerProps) {
  const dna = editorDna(shape, name, color)
  const select = (value: string) => onSelect(writeShape(value))
  return (
    <BotlingStudio
      name={name}
      value={dna}
      onChange={select}
      stageSize={260}
      showNameInput={false}
      footerSlot={
        (hasPhoto || !matchesShape(shape)) && (
          <button className="bs-btn primary" type="button" onClick={() => select(dna)}>
            Use this Botling
          </button>
        )
      }
    />
  )
}

import { useState } from 'react'
import { BotlingStudio } from '@botlings/react'
import {
  host,
  persistPortalAgentAppearance,
  syncAgentPortraitAsset,
  useAgentIdentity,
  type AgentIdentityInfo
} from '@hermes/plugin-sdk'
import { editorDna, matchesShape, renderBotlingPng, writeShape } from './dna'

interface ProfileRow {
  name: string
  has_avatar?: boolean
  ui_meta?: { 'hermes-bots'?: { shape?: string; imageKind?: string; image?: string } }
}

async function applyDefaults({ owner }: AgentIdentityInfo) {
  const route = owner.connectionId
    ? {
        connectionId: owner.connectionId,
        profile: owner.profile,
        targetProfile: owner.profile,
        mode: owner.connectionId === 'local' ? ('local' as const) : ('remote' as const)
      }
    : owner.profile
  const { profiles } = await host.requestProfile<{ profiles: ProfileRow[] }>(route, 'profiles.list', {
    include_sessions: false
  })
  let count = 0
  for (const row of profiles) {
    const meta = row.ui_meta?.['hermes-bots']
    if (meta?.shape || meta?.image || meta?.imageKind === 'photo') continue
    const shape = writeShape(editorDna(null, row.name))
    const portraitPng = await renderBotlingPng(shape)
    const result = await persistPortalAgentAppearance(
      { ...owner, profile: row.name },
      { shape, image: null, portraitPng, onlyIfUncustomized: true }
    )
    if (result.error) throw new Error(row.name + ': ' + result.error)
    if (result.metadataSaved) count++
  }
  return 'Applied Botlings to ' + count + ' agents.'
}

function Editor({ info }: { info: AgentIdentityInfo }) {
  const { owner, name, shape, color, hasPhoto } = info
  const saved = editorDna(shape, name, color)
  const [draft, setDraft] = useState<string | null>(null)
  const [pending, setPending] = useState<{ shape: string; png: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const dna = draft ?? saved
  async function run(action: () => Promise<string>) {
    setBusy(true)
    try {
      setStatus(await action())
    } catch (error) {
      setStatus(String(error))
    } finally {
      setBusy(false)
    }
  }
  async function save() {
    const next = writeShape(dna)
    const png = await renderBotlingPng(next)
    const result = await persistPortalAgentAppearance(owner, { shape: next, image: null, portraitPng: png })
    if (result.metadataSaved) {
      setDraft(current => (current === draft ? null : current))
      setPending(result.assetSynced ? null : { shape: next, png })
    }
    return result.error || 'Botling saved.'
  }
  async function retry() {
    if (!pending) return ''
    const result = await syncAgentPortraitAsset(owner, pending.shape, pending.png)
    if (result.assetSynced) setPending(null)
    return result.error || 'Portrait saved.'
  }
  return (
    <section aria-label="Botling identity">
      <BotlingStudio
        value={dna}
        name={name}
        onChange={setDraft}
        showNameInput={false}
        stageSize={260}
        footerSlot={
          <button
            type="button"
            disabled={busy || (!hasPhoto && matchesShape(shape ?? '') && dna === saved)}
            onClick={() => void run(save)}
          >
            Save Botling
          </button>
        }
      />
      {pending && (
        <button type="button" disabled={busy} onClick={() => void run(retry)}>
          Retry portrait
        </button>
      )}
      <button type="button" disabled={busy} onClick={() => void run(() => applyDefaults(info))}>
        Apply Botlings to uncustomized agents
      </button>
      <span role="status">{status}</span>
    </section>
  )
}
export function SettingsEditor() {
  const info = useAgentIdentity()
  return info ? <Editor key={JSON.stringify([info.owner.connectionId, info.owner.profile])} info={info} /> : null
}

import { useId, useState } from 'react'
import { BotlingStudio } from '@botlings/react'
import * as sdk from '@hermes/plugin-sdk'
import {
  persistPortalAgentAppearance,
  syncAgentPortraitAsset,
  useAgentIdentity,
  type AgentIdentityInfo
} from '@hermes/plugin-sdk'
import { editorDna, matchesShape, renderBotlingPng, writeShape } from './dna'
import { useMotionPrefs } from './motion'

function Editor({ info }: { info: AgentIdentityInfo }) {
  const { owner, name, shape, color, hasPhoto } = info
  const { globalAnimated, isAgentPreferenceEnabled, setAgentAnimated } = useMotionPrefs()
  const agentAnimated = isAgentPreferenceEnabled(owner.profile)
  const motionSwitchId = useId()
  const NativeSwitch = sdk.Switch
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
          <div className="bs-actions">
            <button
              className="bs-btn primary"
              type="button"
              disabled={busy || (!hasPhoto && matchesShape(shape ?? '') && dna === saved)}
              onClick={() => void run(save)}
            >
              Save Botling
            </button>
            {draft !== null && (
              <button className="bs-btn" type="button" disabled={busy} onClick={() => setDraft(null)}>
                Cancel
              </button>
            )}
            {pending && (
              <button className="bs-btn" type="button" disabled={busy} onClick={() => void run(retry)}>
                Retry portrait
              </button>
            )}
            {status && (
              <span className="bs-status" role="status">
                {status}
              </span>
            )}
            <div
              className={`bs-motion-toggle${!globalAnimated ? ' disabled' : ''}`}
              title={!globalAnimated ? 'Disabled globally in Settings → Appearance' : undefined}
            >
              {NativeSwitch ? (
                <NativeSwitch
                  aria-label="Animate this Botling"
                  checked={globalAnimated && agentAnimated}
                  disabled={!globalAnimated}
                  id={motionSwitchId}
                  onCheckedChange={checked => setAgentAnimated(owner.profile, checked)}
                />
              ) : (
                <button
                  aria-checked={globalAnimated && agentAnimated}
                  aria-label="Animate this Botling"
                  className={`bs-switch${globalAnimated && agentAnimated ? ' checked' : ''}`}
                  disabled={!globalAnimated}
                  id={motionSwitchId}
                  onClick={() => setAgentAnimated(owner.profile, !agentAnimated)}
                  role="switch"
                  type="button"
                >
                  <span className="bs-switch-thumb" />
                </button>
              )}
              <label className="bs-motion-label" htmlFor={motionSwitchId}>
                Animate this Botling
                {!globalAnimated && <span className="bs-motion-hint"> (off globally)</span>}
              </label>
            </div>
          </div>
        }
      />
    </section>
  )
}
export function SettingsEditor() {
  const info = useAgentIdentity()
  return info ? <Editor key={JSON.stringify([info.owner.connectionId, info.owner.profile])} info={info} /> : null
}

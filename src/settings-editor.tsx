import { useEffect, useId, useState } from 'react'
import { BotlingStudio } from '@botlings/react'
import * as sdk from '@hermes/plugin-sdk'
import {
  persistPortalAgentAppearance,
  syncAgentPortraitAsset,
  useAgentIdentity,
  type AgentIdentityInfo
} from '@hermes/plugin-sdk'
import { editorDna, matchesShape, renderBotlingPng, writeShape } from './dna'
import {
  getRememberedBotling,
  getRememberedOrb,
  setRememberedBotling,
  setRememberedOrb,
  useMotionPrefs
} from './motion'

function RenderSwitch({
  checked,
  disabled,
  id,
  label,
  onChange
}: {
  checked: boolean
  disabled: boolean
  id: string
  label: string
  onChange: (checked: boolean) => void
}) {
  const NativeSwitch = sdk.Switch
  if (NativeSwitch) {
    return (
      <NativeSwitch
        aria-label={label}
        checked={checked}
        disabled={disabled}
        id={id}
        onCheckedChange={onChange}
      />
    )
  }
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={`bs-switch${checked ? ' checked' : ''}`}
      disabled={disabled}
      id={id}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span className="bs-switch-thumb" />
    </button>
  )
}

function Editor({ info }: { info: AgentIdentityInfo }) {
  const { owner, name, shape, color, hasPhoto } = info
  const { globalAnimated, isAgentPreferenceEnabled, setAgentAnimated } = useMotionPrefs()
  const agentAnimated = isAgentPreferenceEnabled(owner.profile)
  const useSwitchId = useId()
  const motionSwitchId = useId()

  const isBotlingShape = matchesShape(shape ?? '')
  const isBotlingActive = !hasPhoto && isBotlingShape
  const rememberedBotling = getRememberedBotling(owner)
  const baseDna = isBotlingShape
    ? editorDna(shape, name, color)
    : rememberedBotling
      ? editorDna(rememberedBotling, name, color)
      : editorDna(null, name, color)

  const [draft, setDraft] = useState<string | null>(null)
  const [pending, setPending] = useState<{ shape: string; png: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (isBotlingShape) {
      setRememberedBotling(owner, editorDna(shape, name, color))
    } else if (shape && shape.trim().toLowerCase().startsWith('orb:')) {
      setRememberedOrb(owner, shape)
    }
  }, [owner, shape, name, color, isBotlingShape])

  const dna = draft ?? baseDna
  const hasDraft = draft !== null && draft !== baseDna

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

  async function save(targetDna = dna) {
    const next = writeShape(targetDna)
    setRememberedBotling(owner, targetDna)
    const png = await renderBotlingPng(next)
    const result = await persistPortalAgentAppearance(owner, { shape: next, image: null, portraitPng: png })
    if (result.metadataSaved) {
      setDraft(current => (current === draft ? null : current))
      setPending(result.assetSynced ? null : { shape: next, png })
    }
    return result.error || 'Botling saved.'
  }

  async function toggleUseBotling(nextEnabled: boolean) {
    if (nextEnabled) {
      return save(dna)
    }
    setRememberedBotling(owner, dna)
    const fallbackOrb =
      getRememberedOrb(owner) ??
      (sdk.formatOrbShape && sdk.defaultAvatarIndexFor
        ? sdk.formatOrbShape(sdk.defaultAvatarIndexFor(owner.profile || name), false)
        : 'orb:0')
    const result = await persistPortalAgentAppearance(owner, { shape: fallbackOrb, image: null })
    if (result.metadataSaved) {
      setDraft(null)
      setPending(null)
    }
    return result.error || 'Switched back to artwork.'
  }

  async function retry() {
    if (!pending) return ''
    const result = await syncAgentPortraitAsset(owner, pending.shape, pending.png)
    if (result.assetSynced) setPending(null)
    return result.error || 'Portrait saved.'
  }

  const motionDisabled = !globalAnimated || !isBotlingActive
  const motionHint = !globalAnimated ? ' (off globally)' : !isBotlingActive ? ' (Botling off)' : null
  const modeLabel = isBotlingActive ? 'Active' : hasPhoto ? 'Using photo' : 'Using artwork'

  return (
    <section aria-label="Botling identity" className="bs-identity-section">
      <div className="bs-identity-header">
        <div className="bs-identity-heading">
          <div className="bs-identity-title-row">
            <span className="bs-identity-title">Botling</span>
            <span className={`bs-mode-badge${isBotlingActive ? ' active' : ''}`}>{modeLabel}</span>
          </div>
          <span className="bs-identity-desc">
            {isBotlingActive
              ? 'This agent uses a live 3D Botling. Turn off to return to Hermes artwork.'
              : 'Turn on to use this Botling instead of Hermes artwork or an uploaded photo.'}
          </span>
        </div>
        <div className="bs-identity-switch">
          <label className="bs-motion-label" htmlFor={useSwitchId}>
            Use Botling
          </label>
          <RenderSwitch
            checked={isBotlingActive}
            disabled={busy}
            id={useSwitchId}
            label="Use Botling"
            onChange={checked => void run(() => toggleUseBotling(checked))}
          />
        </div>
      </div>
      <BotlingStudio
        value={dna}
        name={name}
        onChange={setDraft}
        showNameInput={false}
        stageSize={260}
        footerSlot={
          <div className="bs-actions">
            {isBotlingActive ? (
              <button
                className="bs-btn primary"
                type="button"
                disabled={busy || !hasDraft}
                onClick={() => void run(() => save())}
              >
                Save Botling
              </button>
            ) : hasDraft ? (
              <button
                className="bs-btn primary"
                type="button"
                disabled={busy}
                onClick={() => void run(() => save())}
              >
                Use &amp; Save Botling
              </button>
            ) : null}
            {hasDraft && (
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
              className={`bs-motion-toggle${motionDisabled ? ' disabled' : ''}`}
              title={
                !globalAnimated
                  ? 'Disabled globally in Settings → Appearance'
                  : !isBotlingActive
                    ? 'Turn on Use Botling to animate this agent'
                    : undefined
              }
            >
              <RenderSwitch
                checked={!motionDisabled && agentAnimated}
                disabled={motionDisabled}
                id={motionSwitchId}
                label="Animate this Botling"
                onChange={checked => setAgentAnimated(owner.profile, checked)}
              />
              <label className="bs-motion-label" htmlFor={motionSwitchId}>
                Animate this Botling
                {motionHint && <span className="bs-motion-hint">{motionHint}</span>}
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

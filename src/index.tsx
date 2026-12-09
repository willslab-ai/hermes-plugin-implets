import * as sdk from '@hermes/plugin-sdk'
import * as impletsCore from '@implets/core'
import { AppearanceMotionSetting } from './appearance-settings'
import { matchesShape, renderImpletPng } from './dna'
import { ImpletAvatar } from './face'
import { initMotionPrefs } from './motion'
import { SettingsEditor } from './settings-editor'
import { PickerEditor } from './picker-editor'
import { mountStyles } from './styles'

/**
 * Hermes Desktop shows many avatars at once (sidebar rows, headers, overview). One shared loop
 * animates them all: keep ambient motion light, keep pointer gaze smooth, and stop entirely
 * while Hermes is not the focused window. Unfocused-but-visible animation cost ~1.3 CPU cores
 * on Main-Laptop with v1.0.0's redesign. Guarded so older @implets/core builds still load.
 */
export const DESKTOP_RUNTIME = { activeFps: 30, ambientFps: 12, pauseWhenUnfocused: true } as const

function configureDesktopRuntime() {
  const configure = (impletsCore as { configureImpletRuntime?: (options: typeof DESKTOP_RUNTIME) => void })
    .configureImpletRuntime
  configure?.(DESKTOP_RUNTIME)
}

const plugin: sdk.HermesPlugin = {
  id: 'implets',
  name: 'Implets',
  register(ctx) {
    if (!sdk.AGENT_AVATAR_PROVIDER_AREA) return
    configureDesktopRuntime()
    initMotionPrefs(ctx)
    mountStyles(ctx)
    ctx.register({
      area: sdk.AGENT_AVATAR_PROVIDER_AREA,
      id: 'face',
      data: {
        label: 'Implet',
        schemes: ['implets:', 'v1:'],
        match: matchesShape,
        render: ImpletAvatar
      }
    })
    if (sdk.AGENT_IDENTITY_AREA)
      ctx.register({ area: sdk.AGENT_IDENTITY_AREA, id: 'identity', render: () => <SettingsEditor /> })
    if (sdk.APPEARANCE_AREAS?.extra)
      ctx.register({ area: sdk.APPEARANCE_AREAS.extra, id: 'motion', render: () => <AppearanceMotionSetting /> })
    if (sdk.AGENT_AVATAR_PICKER_AREA)
      ctx.register({
        area: sdk.AGENT_AVATAR_PICKER_AREA,
        id: 'studio',
        data: {
          label: 'Implet',
          wideEditor: true,
          match: matchesShape,
          portrait: renderImpletPng,
          render: PickerEditor
        }
      })
  }
}
export default plugin

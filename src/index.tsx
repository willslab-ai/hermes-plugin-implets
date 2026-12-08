import * as sdk from '@hermes/plugin-sdk'
import { AppearanceMotionSetting } from './appearance-settings'
import { matchesShape, renderBotlingPng } from './dna'
import { BotlingAvatar } from './face'
import { initMotionPrefs } from './motion'
import { SettingsEditor } from './settings-editor'
import { PickerEditor } from './picker-editor'
import { mountStyles } from './styles'

const plugin: sdk.HermesPlugin = {
  id: 'botlings',
  name: 'Botlings',
  register(ctx) {
    if (!sdk.AGENT_AVATAR_PROVIDER_AREA) return
    initMotionPrefs(ctx)
    mountStyles(ctx)
    ctx.register({
      area: sdk.AGENT_AVATAR_PROVIDER_AREA,
      id: 'face',
      data: {
        label: 'Botling',
        schemes: ['botlings:', 'v1:', 'botling', 'grokbot'],
        match: matchesShape,
        render: BotlingAvatar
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
          label: 'Botling',
          wideEditor: true,
          match: matchesShape,
          portrait: renderBotlingPng,
          render: PickerEditor
        }
      })
  }
}
export default plugin

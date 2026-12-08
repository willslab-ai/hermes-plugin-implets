import studio from '@implets/react/studio.css'
import theme from './theme.css'
import type { PluginContext } from '@hermes/plugin-sdk'
export function mountStyles(ctx: PluginContext) {
  const style = document.createElement('style')
  style.dataset.hermesPlugin = 'implets'
  style.textContent = studio.replaceAll('.implet-exploded', '.implet-studio .implet-exploded') + '\n' + theme
  document.head.append(style)
  ctx.onDispose(() => style.remove())
}

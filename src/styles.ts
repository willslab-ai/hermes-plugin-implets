import studio from '@botlings/react/studio.css'
import theme from './theme.css'
import type { PluginContext } from '@hermes/plugin-sdk'
export function mountStyles(ctx: PluginContext) {
  const style = document.createElement('style')
  style.dataset.hermesPlugin = 'botlings'
  style.textContent = studio.replaceAll('.botling-exploded', '.botling-studio .botling-exploded') + '\n' + theme
  document.head.append(style)
  ctx.onDispose(() => style.remove())
}

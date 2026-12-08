import * as sdk from '@hermes/plugin-sdk'
import { useMotionPrefs } from './motion'

export function AppearanceMotionSetting() {
  const { globalAnimated, setGlobalAnimated } = useMotionPrefs()
  const ToggleRow = sdk.ToggleRow
  if (ToggleRow) {
    return (
      <ToggleRow
        checked={globalAnimated}
        description="Let Implet avatars follow your cursor, blink, and react to moods across Hermes. Turn off for still 3D portraits everywhere."
        label="Animate Implets"
        onChange={setGlobalAnimated}
      />
    )
  }
  return (
    <label className="bs-motion-toggle">
      <input
        type="checkbox"
        checked={globalAnimated}
        onChange={e => setGlobalAnimated(e.target.checked)}
      />
      <span>Animate Implets</span>
    </label>
  )
}

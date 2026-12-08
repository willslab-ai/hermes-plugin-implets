# Botlings for Hermes Desktop

> **Compatibility note:** Requires the proposed Desktop agent avatar-provider seam (`agent.avatarProvider` + `agent.identity`), which is not yet included in a stock `NousResearch/hermes-agent` release. On builds without the seam, this plugin cleanly no-ops on load.

Customizable 3D SVG [Botlings](https://github.com/willslab-ai/botlings) avatars and live **Botling Studio** editor packaged as a standalone, desktop-only plugin for Hermes Desktop — zero core patches, zero third-party dependencies in `hermes-agent`, and zero visual impact when disabled.

![Live Botlings on the Hermes Desktop sidebar agent cards and group chat header following the cursor, while transcript avatars and the sidebar group stack stay static](./docs/after-group-chat-live.gif)

![Live Botling Studio in Hermes Desktop Agent Settings → General → Identity, above the stock Artwork row](./docs/after-settings-studio-live.gif)

### Before & After (Stock Hermes vs. Botlings Plugin Enabled)

![The same Hermes Desktop group chat view with no avatar plugin, then with hermes-plugin-botlings enabled](./docs/before-after-chat-and-groups.png)

Stock view on its own: [`docs/before-stock.png`](./docs/before-stock.png).

> *These are real Hermes Desktop captures. The Electron app was built from `NousResearch/hermes-agent` `upstream/main` (`65fec565f5`) plus the proposed two-slot seam. The build also has a small `hermes-bots` change so group-room avatars read the roster's route-scoped record, which is what Agent Settings saves update. It also forwards `animated` through `AgentMark`, `BotBadge` and `RoomBotAvatar`, so transcript history rows and the sidebar group stack render with `animated={false}` while sidebar agent cards and the group header stay live. It ran this repository's built `desktop/plugin.js` against a real `hermes serve` gateway in a sandboxed `HERMES_HOME` with demo agents. A mock model supplied the scripted chat replies. Before and After show the same session with the plugin folder removed and then restored. The GIFs are CDP screencast frames; the arrow cursor is drawn in afterwards because screencast frames don't include the OS pointer.*

## How It Works

Install this repository as a Desktop plugin in a Hermes build that exposes the `agent.avatarProvider` and `agent.identity` contribution areas. Hermes Desktop loads the committed, unminified `desktop/plugin.js` (~167 KB ESM, using only `@hermes/plugin-sdk` and `react*` externals, passing `hermes_cli/plugin_validate_desktop.py` with 0 forbidden findings and 0 review warnings).

- Open **Agent Settings → General → Identity** to customize any agent with the live Botling Studio, and use the **Use Botling** switch to toggle cleanly between your remembered Botling and your previously chosen Hermes artwork.
- Saving writes a namespaced `botlings:v1:...` shape to `ui_meta['hermes-bots']` plus a canonical 160 × 160 static PNG to `profiles.set_asset('avatar')` so CLI, Web, and disabled-plugin notices stay crisp.
- Existing legacy `v1:`, `botling:`, and `grokbot:` shapes render automatically when enabled. Uploaded photos always take precedence.
- Toggle **Animate Botlings** globally in **Settings → Appearance**, or toggle **Animate this Botling** per agent inside **Agent Settings → General → Identity** (automatically disabled when **Use Botling** or global animation is off).
- Disable or uninstall the plugin at any time to cleanly remove its stylesheet (`ctx.onDispose`) and return to built-in Hermes artwork immediately.

## Local Development

Use Node 26. Run:

```bash
npm ci
npm run build
npm run typecheck
npm test
```

Commit the rebuilt `desktop/plugin.js` alongside source changes. Set `HERMES_CHECKOUT` to a Hermes checkout to include `hermes_cli/plugin_validate_desktop.py` in `npm test`, or pass `AVATAR_PLUGIN_BUNDLE` and `AVATAR_PLUGIN_SHAPE` to Hermes Desktop's `agent-avatar-runtime.test.tsx`.

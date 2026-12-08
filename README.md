# Botlings for Hermes Desktop

Install this repository as a Desktop plugin in a Hermes build that supports the agent avatar provider and Identity contribution areas. The runtime loads the committed `desktop/plugin.js`. Enable Botlings in Plugins, then open Agent Settings → Identity to customize a portrait. Classic Create and Edit also show a Botling tab when the host supports it.

Saving writes a namespaced shape and a static 160 × 160 PNG on the selected agent's gateway. Existing Botling and Grokbot shapes render when enabled. Uploaded photos take precedence. **Apply Botlings to uncustomized agents** assigns an explicit appearance to eligible profiles on the selected gateway. Disable the plugin to return to built-in artwork. Messages can still display the saved PNG.

## Local development

Use Node 26. Run `npm ci`, `npm run build`, `npm run typecheck` and `npm test`. Commit the rebuilt bundle with source changes. Hermes Desktop's runtime integration test accepts the path to this bundle and a matching shape via `AVATAR_PLUGIN_BUNDLE` and `AVATAR_PLUGIN_SHAPE`.

Set `HERMES_CHECKOUT` to a Hermes checkout to include its Python Desktop admission validator in the plugin test run.

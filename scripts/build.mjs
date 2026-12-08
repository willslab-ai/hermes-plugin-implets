import { build } from 'esbuild'
await build({
  entryPoints: ['src/index.tsx'],
  outfile: 'desktop/plugin.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: false,
  jsx: 'automatic',
  alias: { '@botlings/core': '@botlings/core/unminified' },
  external: ['@hermes/plugin-sdk', 'react', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  loader: { '.css': 'text' }
})

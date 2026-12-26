import { build } from 'esbuild'
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('dist/fonts', { recursive: true })
for (const [from, to] of [
  [
    '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
    'instrument',
  ],
  [
    '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
    'instrument-i',
  ],
  [
    '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
    'manrope',
  ],
])
  copyFileSync('node_modules/' + from, 'dist/fonts/' + to + '.woff2')
for (const f of ['index.html', 'seal.svg'])
  copyFileSync('src/' + f, 'dist/' + f)
writeFileSync(
  'dist/404.html',
  readFileSync('src/index.html', 'utf8').replace(
    '<head>',
    '<head><base href="/">',
  ),
)
const licenses = [
  'react',
  'react-dom',
  'scheduler',
  '@fontsource/instrument-serif',
  '@fontsource-variable/manrope',
]
writeFileSync(
  'dist/licenses.txt',
  readFileSync('NOTICE.txt', 'utf8') +
    '\n\n' +
    licenses
      .map(
        (name) =>
          name +
          '\n\n' +
          readFileSync('node_modules/' + name + '/LICENSE', 'utf8'),
      )
      .join('\n\n'),
)
await Promise.all([
  build({
    entryPoints: ['src/main.jsx'],
    format: 'iife',
    jsx: 'automatic',
    outfile: 'dist/store.js',
    bundle: true,
    minify: true,
    legalComments: 'none',
    target: ['safari16', 'chrome108'],
    define: { 'process.env.NODE_ENV': '"production"' },
  }),
  build({
    entryPoints: ['src/style.css'],
    outfile: 'dist/site.css',
    minify: true,
    bundle: true,
    external: ['./fonts/*', './media/*'],
  }),
])

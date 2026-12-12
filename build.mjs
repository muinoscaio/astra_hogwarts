import { build } from 'esbuild'
import fs from 'node:fs'
import { extname } from 'node:path'
import { parseArgs } from 'node:util'

// The soundtrack travels with the HTML. A source-only build can use the
// three included scene scores without any runtime downloads.
const { values, positionals } = parseArgs({
  options: { local: { type: 'boolean' }, theme: { type: 'string' }, title: { type: 'string' } },
  allowPositionals: true,
})
if (positionals.length > 1 || (positionals.length && (!values.local || values.theme)))
  throw new Error('Use --theme PATH [--title NAME] or --local [PATH]')
const themePath =
  values.theme || positionals[0] || (fs.existsSync('music/Edwiges.m4a') ? 'music/Edwiges.m4a' : null)
let theme = ''
if (themePath) {
  const type = {
    '.m4a': 'audio/mp4',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.wav': 'audio/wav',
    '.flac': 'audio/flac',
  }[extname(themePath).toLowerCase()]
  if (!type) throw new Error('Unknown audio format')
  const data = fs.readFileSync(themePath).toString('base64')
  const title = values.title || (themePath === 'music/Edwiges.m4a' ? 'Hedwig’s Theme' : 'Main theme')
  const payload = JSON.stringify(['data:' + type + ';base64,' + data, title]).replaceAll('<', '\\u003c')
  theme = '<script type="application/json" id="game-theme">' + payload + '</script>'
}
const bundled = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2022',
  loader: {
    '.mp3': 'dataurl',
    '.webp': 'dataurl',
    '.jpg': 'dataurl',
    '.svg': 'dataurl',
  },
  legalComments: 'inline',
})
const licenses = [
  'three',
  'three-mesh-bvh',
  '@fontsource/cinzel',
  '@fontsource/eb-garamond',
  '@fontsource/manrope',
]
  .map((m) => fs.readFileSync('node_modules/' + m + '/LICENSE', 'utf8'))
  .join('\n')
const css = fs
  .readFileSync('src/style.css', 'utf8')
  .replace(
    /url\(([^)]+\.woff2)\)/g,
    (_, f) =>
      'url(data:font/woff2;base64,' +
      fs.readFileSync('node_modules/@fontsource/' + f).toString('base64') +
      ')',
  )
const html = fs
  .readFileSync('src/page.html', 'utf8')
  .replace('</head>', () => theme + '</head>')
  .replace('/*STYLE*/', () => css + '\n/*' + licenses + '*/')
  .replace('/*APP*/', () => bundled.outputFiles[0].text.replaceAll('</script', '<\\/script'))

fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', html)
if (values.local) fs.writeFileSync('Hogwarts.html', html)
console.log('Built dist/index.html' + (values.local ? ' and Hogwarts.html' : '') + '.')

import { build } from 'esbuild'
import fs from 'node:fs'
import { extname } from 'node:path'
import { parseArgs } from 'node:util'

// The public build has a fixed input graph. Personal audio is read only after
// writing dist/index.html, and only on request for a separate offline copy.
const { values, positionals } = parseArgs({
  options: { local: { type: 'boolean' }, title: { type: 'string' } },
  allowPositionals: true,
})
if (positionals.length > 1 || (!values.local && (positionals.length || values.title))) {
  throw new Error('Usage: node build.mjs [--local [audio-file] [--title "Track name"]]')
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
const licenses = ['three', '@fontsource/cinzel', '@fontsource/eb-garamond', '@fontsource/manrope']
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
  .replace('/*STYLE*/', () => css + '\n/*' + licenses + '*/')
  .replace('/*APP*/', () => bundled.outputFiles[0].text.replaceAll('</script', '<\\/script'))

fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', html)
console.log('Built dist/index.html with the three original scores.')

if (values.local) {
  let file = positionals[0]
  if (!file) {
    const candidates = fs.readdirSync('music').filter((name) => /\.m4a$/i.test(name))
    if (candidates.length !== 1) throw new Error('Specify an audio file with --local <audio-file>.')
    file = 'music/' + candidates[0]
  }
  const mime = {
    '.m4a': 'audio/mp4',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.wav': 'audio/wav',
    '.flac': 'audio/flac',
  }[extname(file).toLowerCase()]
  if (!mime) throw new Error('Choose an M4A, MP3, Ogg, WAV or FLAC audio file.')
  const track = [
    'data:' + mime + ';base64,' + fs.readFileSync(file, 'base64'),
    values.title || 'Personal soundtrack',
  ]
  const json = JSON.stringify(track).replaceAll('<', '\\u003c')
  const personal = '<script type="application/json" id="personal-track">' + json + '</script>'
  fs.writeFileSync(
    'Hogwarts.html',
    html.replace('</head>', () => personal + '</head>'),
  )
  console.log('Built a separate personal copy in Hogwarts.html.')
}

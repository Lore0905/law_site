import fs from 'node:fs'
import { render, esc } from '../public/view.js'

const snapshot = 'pages-content'
const data = process.env.DATA_DIR || 'data'
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const defaults = read('initial.json')
const exporting = process.argv.includes('--export')
const source = exporting ? data : snapshot
const site = exporting && !fs.existsSync(source + '/site.json') ? defaults : read(source + '/site.json')

// Keep only fields that belong to the public portfolio.
const pick = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj[k]]))
const images = new Set()
function photo(p) {
  if (!p) return null
  if (p.src !== '/ritratto.webp') {
    if (!/^\/uploads\/[a-f0-9]{64}\.webp$/.test(p.src)) throw Error('Percorso immagine non valido')
    if (!fs.lstatSync(source + p.src).isFile()) throw Error('Foto mancante')
    images.add(p.src)
  }
  return pick(p, ['src','x','y','zoom','alt'])
}
const content = {
  ...pick(site, Object.keys(defaults)),
  revision: 0,
  photo: photo(site.photo),
  bioPhoto: photo(site.bioPhoto),
  cards: site.cards.map(c => ({ ...pick(c, ['title','body','details','icon']), photo: photo(c.photo) }))
}

function copyImages(to) {
  fs.mkdirSync(to + '/uploads', {recursive:true})
  for (const path of images) fs.copyFileSync(source + path, to + path)
}

if (exporting) {
  copyImages(snapshot)
  fs.writeFileSync(snapshot + '/site.json', JSON.stringify(content, null, 2) + '\n')
  for (const file of fs.readdirSync(snapshot + '/uploads')) {
    if (/^[a-f0-9]{64}\.webp$/.test(file) && !images.has('/uploads/' + file))
      fs.unlinkSync(snapshot + '/uploads/' + file)
  }
  console.log('Esportazione pronta in pages-content')
} else {
  const out = 'dist'
  fs.rmSync(out, {recursive:true, force:true})
  copyImages(out)
  for (const file of ['app.js','icons.js','view.js','sans.woff2','serif.woff2','lucide-license.txt','manrope-license.txt','newsreader-license.txt'])
    fs.copyFileSync('public/' + file, out + '/' + file)
  for (const p of [content.photo, content.bioPhoto, ...content.cards.map(c => c.photo)]) {
    if (!p) continue
    if (p.src === '/ritratto.webp') fs.copyFileSync('public/ritratto.webp', out + p.src)
    p.src = '.' + p.src
  }
  fs.writeFileSync(out + '/style.css', fs.readFileSync('public/style.css','utf8').replaceAll('url(/','url(./'))
  fs.writeFileSync(out + '/site.json', JSON.stringify(content))
  fs.writeFileSync(out + '/index.html', `<!doctype html>
<html lang="it" data-static>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(content.brand)} | ${esc(content.label)}</title>
<link rel="stylesheet" href="./style.css">
</head>
<body><main>${render(content)}</main><dialog></dialog>
<script type="module" src="./app.js"></script></body></html>`)
  console.log('Sito statico pronto in dist')
}

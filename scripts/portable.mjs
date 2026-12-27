import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const dir = 'dist-single/'
const mime = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
  json: 'application/json',
}
const files = {}
for (const group of ['photos', 'audio', 'pano']) {
  for (const name of readdirSync(dir + group, { recursive: true })) {
    const type = mime[name.split('.').pop()]
    if (type) files[group + '/' + name] = [type, readFileSync(dir + group + '/' + name, 'base64')]
  }
}
const script = `<script>
window.afrasiabFiles=Object.create(null)
for(const [path,[type,data]] of Object.entries(${JSON.stringify(files)})){
 const raw=atob(data),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 window.afrasiabFiles[path]=URL.createObjectURL(new Blob([bytes],{type}))
}
</script>`
const html = readFileSync(dir + 'index.html', 'utf8')
  .replace(/<link [^>]*https:\/\/fonts\.[^>]+>/g, '')
  .replace('<head>', () => '<head>' + script)
writeFileSync(dir + 'Afrosiyob.html', html)

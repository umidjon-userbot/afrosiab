import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => f.parentPath.slice(5) + '/' + f.name)
  .map((v) => v.replace(/^\//, ''))
  .sort()
const hash = createHash('sha256')
for (const f of files) hash.update(f).update(readFileSync('dist/' + f))
const required = files.filter(
  (f) =>
    !f.includes('/') ||
    f.startsWith('assets/') ||
    f.endsWith('.json') ||
    f.startsWith('pano/') ||
    f.startsWith('photos/thumb/') ||
    /^photos\/afrasiab-(north|south|west|east)-wall/.test(f),
)
writeFileSync(
  'dist/sw.js',
  `
const prefix='afrasiab-'+self.registration.scope+'-',key=prefix+'${hash.digest('hex').slice(0, 16)}'
const base=${JSON.stringify(required)}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key)
 await c.addAll(base.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope)||r.headers.has('Range'))return
 e.respondWith((async()=>{
 const c=await caches.open(key)
 const url=r.mode==='navigate'&&new URL(r.url).pathname===new URL(self.registration.scope).pathname?'index.html':r
 const cached=await c.match(url)
 if(cached)return cached
 const response=await fetch(r)
 if(response.ok&&response.status===200&&/\\.(jpg|jpeg|webp|png)$/i.test(new URL(r.url).pathname))await c.put(r,response.clone()).catch(()=>{})
 return response
 })())
})
`,
)

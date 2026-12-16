import http from 'node:http'
import fs from 'node:fs'
import {randomBytes,timingSafeEqual} from 'node:crypto'
import sharp from 'sharp'
import {render,esc,choices} from './public/view.js'

const random=()=>randomBytes(32).toString('hex')
const data=process.env.DATA_DIR||'data'
fs.mkdirSync(data+'/uploads',{recursive:true,mode:0o700})
const tokenFile=data+'/admin-token.txt', file=data+'/site.json'
if(!fs.existsSync(tokenFile))fs.writeFileSync(tokenFile,random()+'\n',{flag:'wx',mode:0o600})
const token=fs.readFileSync(tokenFile,'utf8').trim()
if(!/^[a-f0-9]{64}$/.test(token))throw Error('Token non valido')
const defaults=JSON.parse(fs.readFileSync('initial.json'))
if(!fs.existsSync(file)&&fs.existsSync('pages-content/site.json')){
 fs.cpSync('pages-content/uploads',data+'/uploads',{recursive:true,force:false})
 fs.copyFileSync('pages-content/site.json',file)
}
let site={...defaults,revision:0,...(fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{})}
const sessions=new Map()
setInterval(()=>{for(const [id,end] of sessions)if(end<Date.now())sessions.delete(id)},60000).unref()
const uploaded=p=>/^\/uploads\/[a-f0-9]{64}\.webp$/.test(p)
const between=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
const string=s=>typeof s==='string'&&s.length<=10000
const photo=p=>p===null||p&&string(p.src)&&(p.src==='/ritratto.webp'||uploaded(p.src)&&fs.existsSync(data+p.src))&&between(p.x,0,100)&&between(p.y,0,100)&&between(p.zoom,100,300)&&string(p.alt)
function valid(s){
 return Object.keys(defaults).every(k=>typeof defaults[k]!=='string'||string(s[k]))&&photo(s.photo)&&photo(s.bioPhoto)&&Array.isArray(s.cards)&&s.cards.length<=100&&s.cards.every(c=>choices.includes(c.icon)&&[c.title,c.body,c.details].every(string)&&photo(c.photo??null))
}
async function read(req,limit){
 const chunks=[]
 let size=0
 for await(const part of req){size+=part.length;if(size>limit)throw Error();chunks.push(part)}
 return Buffer.concat(chunks)
}
const mime={css:'text/css',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',txt:'text/plain'}
http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 const send=(code,msg='',type='text/plain')=>{res.writeHead(code,{'Content-Type':type});res.end(msg)}
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 res.setHeader('Cache-Control','no-store')
 const sid=req.headers.cookie?.match(/(?:^|; )sid=([a-f0-9]{64})/)?.[1]
 const auth=sessions.get(sid)>Date.now()
 try{
 if(req.method==='GET'){
  if(path==='/'||path==='/admin/edit'){
   const admin=path!=='/'
   if(admin)res.setHeader('X-Robots-Tag','noindex')
   const login=admin&&!auth
   return send(200,`<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(site.brand)} | ${esc(site.label)}</title><link rel="stylesheet" href="/style.css"><body><main>${login?'<form id="login"><h2>Modifica sito</h2><label>Token di accesso<input type="password" required autocomplete="current-password"></label><button class="btn">Accedi</button><p role="alert"></p></form>':render(site,admin)}</main><dialog></dialog><script type="module" src="/app.js"></script></body></html>`,'text/html; charset=utf-8')
  }
  if(path==='/api/site')return send(200,JSON.stringify(site),'application/json')
  const target=uploaded(path)?data+path:/^\/[a-z-]+\.(js|css|woff2|webp|txt)$/.test(path)?'public'+path:null
  if(target&&fs.existsSync(target))return send(200,fs.readFileSync(target),mime[path.split('.').pop()])
  return send(404)
 }
 if(req.method!=='POST'||req.headers['x-editor']!=='1')return send(403)
 if(path==='/api/login'){
  const input=await read(req,128)
  if(input.length!==64||!timingSafeEqual(input,Buffer.from(token)))return send(401,'Token non valido')
  const id=random()
  sessions.set(id,Date.now()+28800000)
  res.setHeader('Set-Cookie','sid='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'+(process.env.SECURE_COOKIE==='1'?'; Secure':''))
  return send(204)
 }
 if(!auth)return send(401,'Sessione scaduta. Accedi di nuovo.')
 if(path==='/api/logout'){sessions.delete(sid);return send(204)}
 if(path==='/api/upload'){
  const img=sharp(await read(req,12*1024*1024),{limitInputPixels:50000000})
  if(!['jpeg','webp','png','avif','heif'].includes((await img.metadata()).format))return send(400,'Formato non valido')
  const src='/uploads/'+random()+'.webp'
  await img.rotate().resize(2400,2400,{fit:'inside',withoutEnlargement:true}).webp({quality:88}).toFile(data+src)
  return send(200,src)
 }
 if(path==='/api/site'){
  const next=JSON.parse(await read(req,1024*1024))
  if(next.revision!==site.revision)return send(409,'Sito aggiornato da un’altra sessione. Ricarica la pagina.')
  if(!valid(next))return send(400,'Contenuti non validi')
  next.revision++
  fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2))
  fs.renameSync(file+'.tmp',file)
  site=next
  return send(200,String(site.revision))
 }
 send(404)
 }catch{send(400,'Operazione non riuscita. Verifica formato e dimensioni.')}
}).listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1',()=>console.log('Sito avviato sulla porta',process.env.PORT||3000,'· Token in',tokenFile))

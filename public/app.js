import {render,tool,esc,icon,picture,choices} from './view.js'
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const admin=location.pathname==='/admin/edit'
let editing=admin, dirty=false
const s=await fetch(document.documentElement.hasAttribute('data-static') ? './site.json' : '/api/site').then(r=>r.json())
async function post(path,body){
 const res=await fetch('/api/'+path,{method:'POST',headers:{'X-Editor':'1'},body})
 const msg=await res.text()
 if(!res.ok)throw Error(msg||'Errore di rete')
 return msg
}
if($('#login'))$('#login').onsubmit=async e=>{
 e.preventDefault()
 try{await post('login',$('input').value.trim());location.reload()}catch(err){$('form p').textContent=err.message}
}
function arrows(){
 const track=$('.track')
 if(!track)return
 const max=track.scrollWidth-track.clientWidth
 $('.arrows').hidden=max<2
 $('[data-act=prev]').disabled=track.scrollLeft<2
 $('[data-act=next]').disabled=track.scrollLeft>=max-2
 track.onscroll=arrows
}
window.onresize=arrows
arrows()
function redraw(){
 const x=$('.track')?.scrollLeft||0
 main.innerHTML=render(s,editing)+(editing?'':'<button class="btn back" data-act="back">Torna alle modifiche</button>')
 if(editing)$('.arrows').insertAdjacentHTML('beforebegin',tool('add','Aggiungi scheda','plus'))
 if($('.track'))$('.track').scrollLeft=x
 if(editing&&dirty)$('.bar small').textContent='Modifiche da pubblicare'
 if(editing)document.title=s.brand+' | '+s.label
 arrows()
}
if(admin&&!$('#login'))redraw()
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
function modal(title,html,apply,submit='Applica'){
 dialog.setAttribute('aria-label',title)
 dialog.innerHTML=tool('close','Chiudi','x')+'<h3>'+esc(title)+'</h3><form>'+html+(apply?'<button class="btn">'+submit+'</button>':'')+'</form>'
 dialog.showModal()
 $('dialog form').onsubmit=e=>{
  e.preventDefault()
  if(!apply)return
  const adding=title==='Nuova scheda'
  apply(Object.fromEntries(new FormData(e.target)))
  dirty=true
  dialog.close()
  redraw()
  if(adding)$('.add').previousElementSibling.scrollIntoView({block:'nearest',inline:'center'})
 }
}
function field(name,title,value,rows=1){
 return `<label>${title}<textarea rows="${rows}" maxlength="10000" name="${name}" required>${esc(value)}</textarea></label>`
}
function imageEditor(original,ratio){
 let p=original?{...original}:null
 const box=$('#imageBox')
 function refresh(){
 box.innerHTML=`<label>Carica foto (JPG, PNG o WebP, max 12 MB)<input type="file" accept="image/jpeg,image/png,image/webp"></label>
 ${p?`<div class="sample" style="aspect-ratio:${ratio}">${picture(p)}</div>
 ${[['x','Posizione orizzontale'],['y','Posizione verticale'],['zoom','Zoom']].map(([key,title])=>`<label>${title}<input type="range" min="${key==='zoom'?100:0}" max="${key==='zoom'?300:100}" value="${p[key]}" data-axis="${key}"></label>`).join('')}
 <label>Descrizione foto<input id="alt" value="${esc(p.alt)}"></label><button type="button" id="remove">Rimuovi foto</button>`:''}`
 if(p){
 $('#remove').onclick=()=>{p=null;refresh()}
 $('#alt').oninput=e=>p.alt=e.target.value
 box.querySelectorAll('[data-axis]').forEach(el=>el.oninput=()=>{p[el.dataset.axis]=+el.value;$('.sample').innerHTML=picture(p)})
 }
 const submit=$('dialog form .btn')
 box.querySelector('input').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 if(file.size>12582912)return alert('Il file supera 12 MB')
 submit.disabled=true
 try{
 const src=await post('upload',file)
 if(box.isConnected){p={src,x:50,y:50,zoom:100,alt:''};refresh()}
 }catch(err){alert(err.message)}finally{submit.disabled=false}
 }
 }
 refresh()
 return ()=>p
}
function editCard(i){
 const c=s.cards[i]||{title:'',body:'',details:'',icon:'scale'}
 modal(c.title?'Modifica scheda':'Nuova scheda',field('title','Titolo',c.title)+field('body','Sintesi',c.body,2)+field('details','Approfondimento',c.details,4).replace(' required','')+'<div class="choices">'+choices.map(k=>`<label><input type="radio" name="icon" value="${k}" ${k===c.icon?'checked':''}>${icon(k)}</label>`).join('')+'</div><div id="imageBox"></div>',values=>{s.cards[i]={...values,photo:getPhoto()}})
 const getPhoto=imageEditor(c.photo,2)
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.key)e.target.click()})
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]')||e.target.closest('.photo')?.querySelector('.editPhoto'), key=e.target.closest('[data-key]')?.dataset.key
 if(editing&&key){
 e.preventDefault()
 modal('Modifica testo',field('value','Testo',s[key],Math.min(10,Math.ceil(s[key].length/40)+2)),v=>s[key]=v.value.trim())
 $('textarea').focus()
 return
 }
 if(e.target.closest('nav a'))$('nav').classList.remove('show')
 if(!el)return
 const [action,id]=el.dataset.act.split('-'), i=Number(id)
 const track=$('.track')
 switch(action){
 case 'consult':{
 const phone='tel:'+s.phone.replace(/[^+0-9]/g,'')
 const mail='mailto:'+s.email.trim()+'?subject='+encodeURIComponent('Richiesta di consulenza')
 const option=(href,symbol,label,value)=>`<a href="${esc(href)}">${icon(symbol)}<span><b>${label}</b><small>${esc(value)}</small></span>${icon('arrow-up-right')}</a>`
 modal(s.cta,'<div class="consult">'+option(phone,'phone','Chiama lo studio',s.phone)+option(mail,'mail','Invia un’email',s.email)+'</div>')
 break}
 case 'menu':$('nav').classList.toggle('show');break
 case 'next':case 'prev':track.scrollBy({left:(action==='next'?1:-1)*(track.firstElementChild.offsetWidth+20),behavior:'smooth'});break
 case 'close':dialog.close();break
 case 'read':{
 const c=s.cards[i]
 modal(c.title,'<p>'+esc(c.body)+'</p><p>'+esc(c.details)+'</p><a class="btn" href="#contacts">'+esc(s.headerButton)+icon('arrow-up-right')+'</a>')
 $('dialog a').onclick=()=>dialog.close()
 break}
 case 'add':editCard(s.cards.length);break
 case 'edit':editCard(i);break
 case 'delete':modal('Elimina scheda','<p>Eliminare “'+esc(s.cards[i].title)+'”?</p>',()=>s.cards.splice(i,1),'Elimina');break
 case 'img':{
 modal('Modifica foto','<div id="imageBox"></div>',()=>s[id]=getPhoto())
 const getPhoto=imageEditor(s[id],id==='photo'?1.5:2)
 break}
 case 'preview':case 'back':editing=!editing;redraw();break
 case 'logout':
 if(!dirty||confirm('Uscire senza pubblicare?')){await post('logout');dirty=false;location.reload()}
 break
 case 'save':
 el.disabled=true
 try{
 const payload=JSON.stringify(s)
 const rev=await post('site',payload)
 dirty=JSON.stringify(s)!==payload
 s.revision=Number(rev)
 redraw()
 if(!dirty)modal('Modifiche pubblicate','<p>Il sito è aggiornato.</p>')
 }catch(err){alert(err.message)}finally{el.disabled=false}
 }
})

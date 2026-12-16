import icons from './icons.js'
export const choices=['users-round','scroll-text','building-2','scale','briefcase-business','handshake','house','shield-check','landmark']
export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const icon=k=>'<svg aria-hidden="true" '+icons[k]
export const picture=p=>p?`<img src="${esc(p.src)}" alt="${esc(p.alt)}" style="object-position:${p.x}% ${p.y}%;transform-origin:${p.x}% ${p.y}%;transform:scale(${p.zoom/100})">`:''
export const tool=(action,title,symbol)=>`<button type="button" class="tool" data-act="${action}" title="${title}" aria-label="${title}">${icon(symbol)}</button>`
export function render(s,edit=false){
 const t=k=>edit?`<span data-key="${k}" tabindex="0">${esc(s[k])||'Modifica'}</span>`:esc(s[k])
 const nav=['home','profile','areas','contacts'].map(k=>`<a href="#${k}">${t(k)}</a>`).join('')
 const photo=k=>`<div class="photo ${k}">${picture(s[k])}${edit?`<button class="btn editPhoto" data-act="img-${k}">${icon('image')} ${s[k]?'Modifica foto':'Aggiungi foto'}</button>`:''}</div>`
 const cards=s.cards.map((c,i)=>`<article>
  ${c.photo?`<div class="thumb">${picture(c.photo)}</div>`:icon(c.icon)}
  <h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>
  <button class="open" data-act="${edit?'edit':'read'}-${i}" aria-label="${esc(c.title)}">${icon('arrow-up-right')}</button>
  ${edit?`<aside>${tool('edit-'+i,'Modifica scheda','pencil')}${tool('delete-'+i,'Elimina scheda','trash-2')}</aside>`:''}
 </article>`).join('')
 const link=(key,symbol,url)=>`<a href="${esc(url)}">${icon(symbol)}${t(key)}</a>`
 return `${edit?`<div class="bar"><b>Modifica sito</b><small>Clicca sui testi o sulle foto</small><button data-act="preview">Anteprima</button><button data-act="save" class="btn">Pubblica</button>${tool('logout','Esci','log-out')}</div>`:''}
 <header id="home"><div class="wrap">
 <a href="#home" class="brand"><strong>${t('initials')}</strong><div>${t('brand')}<small>${t('subtitle')}</small></div></a>
 <nav>${nav}</nav><a class="btn head" href="#contacts">${t('headerButton')}${icon('arrow-up-right')}</a>${tool('menu','Menu','menu')}
 </div></header>
 <section class="hero ${s.photo?'':'empty'}">
 ${photo('photo')}
 <div class="wrap"><div class="copy">
 <div class="label">${t('label')}</div><h1>${t('name')}</h1>
 <p>${t('intro')}</p>
 <div class="actions"><button type="button" class="btn" aria-haspopup="dialog" data-act="consult">${t('cta')}${icon('arrow-up-right')}</button><a href="#profile" class="under">${t('bioLink')}${icon('arrow-down')}</a></div>
 </div></div></section>
 ${edit||cards?`<section class="wrap areas" id="areas"><div class="row"><h2>${t('heading')}</h2><div class="arrows">${tool('prev','Precedenti','arrow-left')}${tool('next','Successive','arrow-right')}</div></div>
 <div class="track">${cards}${edit?'<button class="add" data-act="add">'+icon('plus')+' Aggiungi scheda</button>':''}</div></section>`:''}
 <section id="profile"><div class="wrap split"><div><div class="label">${t('bioLabel')}</div><h2>${t('bioTitle')}</h2>${s.bioPhoto||edit?photo('bioPhoto'):''}</div><p>${t('bio')}</p></div></section>
 <section id="contacts"><div class="wrap split"><div><h2>${t('contactTitle')}</h2><p>${t('contactText')}</p></div><div class="links">
 ${link('email','mail','mailto:'+s.email)}${link('phone','phone','tel:'+s.phone.replace(/[^+0-9]/g,''))}${link('address','map-pin','https://maps.google.com/?q='+encodeURIComponent(s.address))}
 ${edit?link('linkedin','arrow-up-right', '#contacts'):/^https:\/\/(www\.)?linkedin\.com\/in\//.test(s.linkedin)?`<a href="${esc(s.linkedin)}" target="_blank" rel="noopener noreferrer">${icon('arrow-up-right')}LinkedIn</a>`:''}
 </div></div><footer class="wrap row">${t('footer')}<a href="#home">${t('top')}${icon('arrow-up-right')}</a></footer></section>`
}

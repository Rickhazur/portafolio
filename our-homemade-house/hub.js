function meetingUrl(raw){
 if(!/^https:\/\/[^\s<>"]+$/i.test(raw||'')) return ''
 try{
  const url=new URL(raw)
  return url.username||url.password?'':url.href
 }catch{return ''}
}
function deckUrl(raw){
 const safe=meetingUrl(raw)
 if(!safe)return ''
 const url=new URL(safe)
 if(!['www.canva.com','canva.com'].includes(url.host)||!/^\/design\/[\w-]+(?:\/[\w-]+)?\/view\/?$/.test(url.pathname))return ''
 return url.origin+url.pathname
}
function sharedDeck(lesson){
 for(const row of String(lesson?.homework||'').split('\n')){
  if(row.startsWith('Canva: '))return deckUrl(row.slice(7).trim())
 }
 return ''
}
function setDeck(button){
 const box=button.closest('.lessonBody')
 const field=box.querySelector('[data-lf="homework"]'),input=box.querySelector('[data-share]')
 const url=deckUrl(input.value.trim())
 if(input.value.trim()&&!url){
  input.setCustomValidity('Paste a Canva viewing link ending in /view. Keep edit links in the teacher field.')
  input.reportValidity();return
 }
 const rows=field.value.split('\n')
 const i=rows.findIndex(row=>row.startsWith('Canva: ')&&deckUrl(row.slice(7).trim()))
 if(i<0&&url)rows.push('Canva: '+url)
 else if(i>=0)rows[i]=url?'Canva: '+url:''
 field.value=rows.join('\n').trim()
 input.value=url
 field.dispatchEvent(new Event('input',{bubbles:true}))
 field.dispatchEvent(new Event('change',{bubbles:true}))
}
function classMinutes(value){
 const m=/^\s*(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?(?=\s|$|[-–])/i.exec(value||'')
 if(!m||+m[1]>23||(m[3]&&(!+m[1]||+m[1]>12)))return Infinity
 return 60*(m[3]?+m[1]%12+(/pm/i.test(m[3])?12:0):+m[1])+(+m[2]||0)
}
// With no duration or time zone on legacy classes, keep the latest start
// available until the next start. All rooms remain in the full schedule.
function featuredClass(rows,date=new Date()){
 const now=date.getHours()*60+date.getMinutes()
 return rows.filter(o=>o.today&&classMinutes(o.c.time)<=now).at(-1)||rows[0]
}
function classActions(o){
 const deck=sharedDeck(o.lesson?.l)
 return '<div class="hubActions">'+ptJoinBtn(o.c)+(deck?'<a class="btn ghost sm" lang="en" target="_blank" rel="noopener noreferrer" href="'+pe(deck)+'">Canva slides</a>':'')+'</div>'
}
function townClass(k){
 const o=featuredClass(ptOccurrences([k],21,30))
 if(!o)return ''
 return `<div class="hub"><div><b>${pe(o.c.title)}</b><small>${o.today?'Today':pe(pShort(o.d))} · ${pe(o.c.time||'Time pending')}</small></div>${classActions(o)}</div>`
}
function familyPractice(kids){
 const rows=kids.filter(k=>k.profile).map(k=>{
  const count=ptD().activity?.filter(a=>a.child_id===k.profile.id&&a.kind==='vocab'&&String(a.day).slice(0,10)>=pYmd(pAdd(pToday(),-6))).length||0
  const word=ptKidWords(k)[0]?.es||'la manzana'
  return `<p><b>${pe(k.name)} · ${count} of 7 days</b><br>Take turns using <strong lang="es">${pe(word)}</strong> in a sentence.</p>`
 })
 return rows.length?'<section class="card"><h3>Spanish practice · last 7 days</h3>'+rows.join('')+'</section>':''
}
const HUB_CSS=`
@media(max-width:460px){.kgame .kbar{gap:4px}.kgame .kbar button{flex:1;padding:4px;font-size:14px}}
.hub,.hubActions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.hub{margin:0 0 22px;gap:16px;justify-content:space-between}
.hub small{display:block;font-size:14px;font-weight:500}
.next .hubActions{margin-top:14px}
.next .hubActions .btn{background:#ffcf6b;color:#193d32;border-color:transparent}
.next .hubActions .ghost{color:white;border-color:#bcd2c5;background:transparent}
.nx-act{flex-wrap:wrap}
.hwl .ht,.hub b,.lrow .grow,.next h2{overflow-wrap:anywhere}
.pp main{min-width:0}
@media(max-width:1000px){.pp main{padding-bottom:96px}}
.hubActions .btn{min-height:44px;white-space:normal;text-align:center}
@media(max-width:760px){
 .lrow:has(.hubActions),.next-row:has(.hubActions){flex-wrap:wrap}
 .hubActions{width:100%;gap:6px}
 .hubActions .btn{flex:1}
 .hub{gap:10px}
 .hub>div:not(.hubActions){font-size:15px}
 .hub+.kframe iframe{height:calc(100dvh - 267px);min-height:350px}
}`

function homeworkText(text){
 const link=sharedDeck({homework:text})
 return link?'<a class="lnk" href="'+pe(link)+'" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" onkeydown="event.stopPropagation()">Review Canva slides ↗</a>':pe(text)
}


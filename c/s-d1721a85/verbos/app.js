(function(){
"use strict";
const D=window.VD, V=D.V, G=D.G, P=D.P;
const BY={}; V.forEach(v=>BY[v.inf]=v);
const GK=Object.keys(G);
const app=document.getElementById('app'), live=document.getElementById('live');
const IMG='../img/';
const PICS=['c4-portada-01.jpg','c4-colorado-02.jpg','c4-sesion-01.jpg','c4-verbos-04.jpg','c4-colorado-04.jpg','mercado-oaxaca.jpg','c4-sesion-07.jpg','c4-verbos-03.jpg','c4-colorado-01.jpg','leccion-3-taxi-oaxaca.jpg'];

/* ---------- storage ---------- */
const KEY='shannon-verbos-v1';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
let S;
try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}
if(!S||typeof S!=='object') S={};
S=Object.assign({points:0,streak:0,best:0,lastDay:null,group:'all',mute:false,verbs:{},games:{},sessions:0},S);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const vs=inf=>{let r=S.verbs[inf]; if(!r){r=S.verbs[inf]={h:[],box:0,due:null,seen:0,ok:0}} return r};
function record(inf,ok){const r=vs(inf); r.seen++; if(ok) r.ok++; r.h.push(ok?1:0); if(r.h.length>5) r.h.shift();
  if(ok){r.box=Math.min(4,(r.box||0)+1)} else {r.box=0}
  const days=[0,1,2,4,7][r.box]; const d=new Date(); d.setDate(d.getDate()+days);
  r.due=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); save();}
const mastery=inf=>{const r=S.verbs[inf]; if(!r||!r.h.length) return 0; return r.h.reduce((a,b)=>a+b,0)/Math.max(r.h.length,3)};
const mastered=inf=>{const r=S.verbs[inf]; return !!r && r.h.length>=4 && r.h.slice(-4).every(x=>x===1)};
function touchDay(){const t=today(); if(S.lastDay===t) return; if(S.lastDay && dayDiff(S.lastDay,t)===1) S.streak++; else S.streak=1; S.best=Math.max(S.best||0,S.streak); S.lastDay=t; save();}
function curStreak(){ if(!S.lastDay) return 0; const d=dayDiff(S.lastDay,today()); return d<=1?S.streak:0}

/* ---------- utils ---------- */
const rnd=n=>Math.floor(Math.random()*n);
function shuffle(a){a=a.slice(); for(let i=a.length-1;i>0;i--){const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]} return a}
const pick=a=>a[rnd(a.length)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const announce=t=>{live.textContent=''; setTimeout(()=>{live.textContent=t},30)};
const pool=g=>V.filter(v=>g==='all'||v.g===g);
const gname=g=>g==='all'?'Todos los verbos':G[g].name;
if(!S.cov) S.cov={};
function markSeen(game,inf){ const c=S.cov[game]=S.cov[game]||{}; c[inf]=(c[inf]||0)+1; save(); }
const covCount=(game,inf)=>((S.cov&&S.cov[game])||{})[inf]||0;
const seenAnywhere=inf=>['flash','listen','build','reto'].some(g=>covCount(g,inf)>0)||!!(S.verbs[inf]&&S.verbs[inf].seen);
function coverPick(game,list,n,key){ key=key||(x=>x.inf); const by={}; list.forEach(x=>{const c=covCount(game,key(x)); (by[c]=by[c]||[]).push(x)}); const out=[]; Object.keys(by).map(Number).sort((a,b)=>a-b).forEach(c=>{ if(out.length<n) weightedPick(by[c],n-out.length).forEach(x=>out.push(x)); }); return out; }
function weight(v){const r=S.verbs[v.inf]; if(!r||!r.seen) return 3; let w=1+(1-mastery(v.inf))*3; if(r.due && r.due<=today()) w+=2; return w}
function weightedPick(list,n){const L=list.map(v=>({v,k:Math.pow(Math.random(),1/weight(v))})); L.sort((a,b)=>b.k-a.k); return L.slice(0,n).map(x=>x.v)}
let TOKEN=0; const newToken=()=>++TOKEN;

/* ---------- audio ---------- */
let cur=null;
function audioURL(id,sp){return 'audio/'+id+'-'+(sp||'n')+'.mp3'}
function play(id,sp){return new Promise(res=>{ if(!id){res(false);return} try{ if(cur){cur.pause()} const a=new Audio(audioURL(id,sp)); cur=a; let done=false; const fin=ok=>{if(!done){done=true;res(ok)}}; a.onended=()=>fin(true); a.onerror=()=>fin(false); const p=a.play(); if(p&&p.catch) p.catch(()=>fin(false)); setTimeout(()=>fin(true),9000);}catch(e){res(false)} })}
function stopAudio(){ if(cur){try{cur.pause()}catch(e){} cur=null} }
let AC=null;
function tone(freq,t0,dur,type,vol){ if(!AC) return; const o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.value=freq; g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol||0.18,t0+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0+dur+0.02)}
function sfx(kind){ if(S.mute) return; try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); const t=AC.currentTime;
  if(kind==='ok'){tone(660,t,0.12,'triangle'); tone(880,t+0.09,0.18,'triangle')}
  else if(kind==='bad'){tone(220,t,0.2,'sine',0.14); tone(175,t+0.12,0.25,'sine',0.12)}
  else if(kind==='flip'){tone(520,t,0.06,'triangle',0.08)}
  else if(kind==='tick'){tone(1200,t,0.04,'square',0.04)}
  else if(kind==='combo'){tone(784,t,0.1,'triangle'); tone(988,t+0.07,0.1,'triangle'); tone(1319,t+0.14,0.2,'triangle')}
  else if(kind==='win'){[523,659,784,1047].forEach((f,i)=>tone(f,t+i*0.11,0.3,'triangle'))}
  else if(kind==='tap'){tone(700,t,0.04,'triangle',0.06)}
 }catch(e){} }

/* ---------- confetti ---------- */
const fx=document.getElementById('fx'), fxc=fx.getContext('2d'); let parts=[], raf=null;
function resizeFx(){fx.width=innerWidth*devicePixelRatio; fx.height=innerHeight*devicePixelRatio; fxc.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
addEventListener('resize',resizeFx); resizeFx();
function confetti(n,colors){ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; colors=colors||['#733635','#9DC5C8','#b8893a','#F6F6EF','#2f6a4f','#fff'];
  for(let i=0;i<(n||90);i++){parts.push({x:innerWidth/2+(Math.random()-.5)*120,y:innerHeight*0.35,vx:(Math.random()-.5)*9,vy:-Math.random()*9-3,g:.28,s:5+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:pick(colors),life:110+Math.random()*40})}
  if(!raf) loopFx(); }
function loopFx(){ fxc.clearRect(0,0,innerWidth,innerHeight); parts=parts.filter(p=>p.life>0 && p.y<innerHeight+20);
  parts.forEach(p=>{p.vy+=p.g; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; p.life--; fxc.save(); fxc.translate(p.x,p.y); fxc.rotate(p.r); fxc.fillStyle=p.c; fxc.globalAlpha=Math.min(1,p.life/30); fxc.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66); fxc.restore()});
  if(parts.length){raf=requestAnimationFrame(loopFx)} else {raf=null; fxc.clearRect(0,0,innerWidth,innerHeight)} }

/* ---------- chrome ---------- */
function topbar(title,sub,back){return '<header class="top"><button class="iconbtn" data-act="'+(back||'home')+'" aria-label="'+(back==='home'||!back?'Volver al inicio · Back to home':'Volver')+'">←</button><div class="ttl"><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div><button class="iconbtn" data-act="mute" aria-label="'+(S.mute?'Activar sonido · Unmute':'Silenciar · Mute')+'" aria-pressed="'+S.mute+'">'+(S.mute?'🔇':'🔊')+'</button></header>'}
function prog(p){return '<div class="progress" aria-hidden="true"><i style="width:'+Math.round(p*100)+'%"></i></div>'}
function groupChips(sel){const all=[['all','Todos','all 60 verbs','#361E1C']].concat(GK.map(k=>[k,G[k].name,G[k].en+' · '+V.filter(v=>v.g===k).length,G[k].color]));
  return '<div class="chips" role="group" aria-label="Grupo de verbos · Verb group">'+all.map(([k,n,e,c])=>'<button class="chip" data-group="'+k+'" aria-pressed="'+(sel===k)+'"><b><span class="dot" style="background:'+c+'"></span>'+esc(n)+'</b><small>'+esc(e)+'</small></button>').join('')+'</div>'}
const GAMES={
  flash:{n:'Flashcards relámpago',en:'Lightning flashcards',d:'Mira el verbo, recuerda el significado y su grupo. Lo que fallas vuelve pronto.',img:'c4-verbos-04.jpg',time:'3–4 min'},
  listen:{n:'Escucha y elige',en:'Listen and choose',d:'Escucha una frase en español de México y elige el verbo o la forma correcta.',img:'c4-sesion-03.jpg',time:'3–4 min'},
  build:{n:'Arma la frase',en:'Build the sentence',d:'Ordena las palabras de tu vida: el estudio, la sesión, la montaña, el viaje.',img:'c4-sesion-01.jpg',time:'4–5 min'},
  reto:{n:'Reto de 60 segundos',en:'60-second challenge',d:'Conjuga contra el reloj. Cada acierto seguido multiplica tus puntos.',img:'c4-colorado-02.jpg',time:'1–2 min'}
};
function render(html){app.innerHTML=html; window.scrollTo(0,0)}

/* ---------- HUB ---------- */
let screen='hub';
function hub(){ screen='hub'; newToken(); stopAudio();
  const m=V.filter(v=>mastered(v.inf)).length; const seenN=V.filter(v=>seenAnywhere(v.inf)).length;
  const rows=GK.map(k=>{const L=V.filter(v=>v.g===k); const avg=L.reduce((a,v)=>a+mastery(v.inf),0)/L.length; const mm=L.filter(v=>mastered(v.inf)).length;
    return '<div class="mrow"><span><span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:'+G[k].color+'"></span>'+esc(G[k].name)+'</span><span class="bar"><i style="width:'+Math.round(avg*100)+'%"></i></span><span style="text-align:right;color:var(--mute)">'+mm+'/'+L.length+'</span></div>'}).join('');
  const cards=Object.keys(GAMES).map((k,i)=>{const g=GAMES[k]; const best=S.games[k]&&S.games[k].best; return '<button class="game" data-game="'+k+'"><span class="ph" style="background-image:url('+IMG+g.img+')"><span class="n">'+(i+1)+'</span></span><span class="tx"><h3 lang="es">'+g.n+'</h3><span class="sub">'+g.en+'</span><p>'+g.d+'</p><span class="meta">'+g.time+(best?' · mejor: '+best+(k==='reto'?' pts':''):'')+'</span></span></button>'}).join('');
  render('<section class="hero" style="background-image:url('+IMG+'c4-portada-01.jpg)"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div class="kicker">High West · Español de México</div><button class="iconbtn" data-act="mute" aria-label="'+(S.mute?'Activar sonido':'Silenciar')+'">'+(S.mute?'🔇':'🔊')+'</button></div><h1 class="display">Verbos<br><span>en juego.</span></h1><p>Hola, Shannon. Cuatro juegos cortos para practicar tus 60 verbos entre sesiones.<br><span style="font-style:italic;color:#dccbc2">Four short games to practice your 60 verbs between shoots.</span></p></section>'+
  '<div class="stats"><div class="stat"><b>'+S.points+'</b><span>puntos · points</span></div><div class="stat"><b>🔥 '+curStreak()+'</b><span>días seguidos · day streak</span></div><div class="stat"><b>'+seenN+'/60</b><span>verbos vistos · verbs seen</span></div></div>'+
  '<div class="sec"><h2>Elige un grupo <em>Pick a group</em></h2>'+groupChips(S.group)+'<div class="vlist"><p class="vlh">Vas a estudiar <b>'+pool(S.group).length+' verbos</b> · '+esc(gname(S.group))+'</p><div class="vtags">'+pool(S.group).map(v=>'<span class="vtag" style="--gc:'+G[v.g].color+'"><b lang="es">'+esc(v.inf)+'</b> <small>'+esc(v.en)+'</small></span>').join('')+'</div></div></div>'+
  '<div class="sec"><h2>Juegos <em>Games</em></h2><div class="games">'+cards+'</div></div>'+
  '<div class="sec"><h2>Tu progreso <em>Your progress</em></h2><div class="mastery">'+rows+'</div></div>'+
  '<div class="sec"><h2>Verbos por juego <em>Verbs per game</em></h2><div class="mastery">'+Object.keys(GAMES).map(k=>'<div class="mrow"><span>'+GAMES[k].n+'</span><span class="bar"><i style="width:'+Math.round(V.filter(v=>covCount(k,v.inf)>0).length/60*100)+'%"></i></span><span style="text-align:right;color:var(--mute)">'+V.filter(v=>covCount(k,v.inf)>0).length+'/60</span></div>').join('')+'</div></div>'+
  '<p class="foot">Tu progreso se guarda en este teléfono. · Your progress is saved on this phone.</p>');
}

/* ---------- START screens ---------- */
function startScreen(k){ screen='start'; const g=GAMES[k]; const st=S.games[k]||{};
  const rules={flash:'12 tarjetas. Toca para voltear, desliza a la derecha si <b>la sabes</b> y a la izquierda si <b>necesitas repaso</b>. Con «Todos», también reconoces el grupo.<br><em>Tap to flip, swipe right if you know it. Missed cards come back.</em>',
   listen:'12 frases. Toca ▶ para escuchar (🐢 = más lento). Primero eliges el verbo; luego, la forma exacta.<br><em>Tap play to listen. Pick the verb, then the exact form.</em>',
   build:'8 frases de tu vida. Toca o arrastra las palabras en orden. ¡Cuidado con las formas trampa!<br><em>Tap or drag the words into order. Watch out for the trap forms!</em>',
   reto:'60 segundos. Elige la forma correcta entre 4. Combos de 3, 6 y 10 aciertos suben el multiplicador ×2, ×3 y ×4.<br><em>Pick the correct form. Streaks raise your multiplier.</em>'}[k];
  render(topbar(g.n,g.en,'home')+'<div class="stage"><div class="start" style="background-image:url('+IMG+g.img+')"><div class="kicker" style="font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#f0d9cc">'+g.time+'</div><h2>'+g.n+'</h2><p>'+g.d+'<em>'+g.en+'</em></p></div><div><div class="prompt" style="text-align:left;margin-bottom:6px">Grupo · Group</div>'+groupChips(S.group)+'</div><div class="rules">'+rules+'</div>'+(st.best?'<p class="prompt">Tu mejor marca · Your best: <b>'+st.best+'</b>'+(st.last?' · última: '+st.last:'')+'</p>':'')+'<div class="grow"></div><button class="big main" data-act="play" data-game="'+k+'">▶ Empezar · Start</button></div>');
}

/* ---------- RESULTS ---------- */
function result(k,r){ screen='result';
  touchDay(); S.points+=r.points; S.sessions++;
  const st=S.games[k]=S.games[k]||{}; const metric=r.metric; const isBest=metric>(st.best||0); st.best=Math.max(st.best||0,metric); st.last=metric; save();
  const stars=r.acc>=0.9?3:r.acc>=0.7?2:r.acc>=0.4?1:0;
  sfx('win'); if(stars>=2) confetti(120);
  const rev=r.review&&r.review.length?'<div class="review"><h3>Para repasar · To review</h3>'+r.review.slice(0,6).map(x=>'<div class="rv"><span><b lang="es">'+esc(x.a)+'</b> <span class="en">'+esc(x.b||'')+'</span></span>'+(x.audio?'<button data-audio="'+x.audio+'" aria-label="Escuchar '+esc(x.a)+'">🔊</button>':'')+'</div>').join('')+'</div>':'<p class="prompt" style="margin-top:10px">¡Sin errores para repasar! · Nothing to review!</p>';
  render(topbar(GAMES[k].n,'Resultado · Results','home')+'<div class="stage"><div class="result"><div class="polaroid-res"><div class="ph" style="background-image:url('+IMG+pick(['c4-sesion-07.jpg','c4-colorado-02.jpg','c4-portada-01.jpg','mercado-oaxaca.jpg'])+')"></div><div class="c">'+(stars===3?'¡Perfecto, Shannon!':stars===2?'¡Muy bien, Shannon!':stars===1?'¡Buen trabajo!':'¡Sigue practicando!')+'</div></div><div class="stars" aria-label="'+stars+' de 3 estrellas">'+'★'.repeat(stars)+'<span style="color:#d9ccbe">'+'★'.repeat(3-stars)+'</span></div>'+(isBest&&metric>0?'<div class="pts">★ Nueva mejor marca · New best</div>':'')+'</div>'+
  '<div class="rgrid"><div class="stat"><b>'+r.main+'</b><span>'+esc(r.mainLabel)+'</span></div><div class="stat"><b>+'+r.points+'</b><span>puntos · points</span></div><div class="stat"><b>🔥 '+curStreak()+'</b><span>racha · streak</span></div></div>'+rev+
  '<div class="grow"></div><div class="rowbtns"><button class="big light" data-act="home">Inicio · Home</button><button class="big main" data-act="play" data-game="'+k+'">Otra vez · Again</button></div></div>');
  announce('Resultado: '+r.main+' '+r.mainLabel+', '+r.points+' puntos');
}


/* ---------- 1. FLASHCARDS ---------- */
const F={};
function flashStart(){ const t=newToken(); const P0=pool(S.group); const n=Math.min(12,P0.length);
  const cards=coverPick('flash',P0,n).map(v=>({v,tries:0,flipped:false,groupDone:false}));
  Object.assign(F,{t,queue:cards,total:n,done:0,first:0,points:0,review:[],busy:false,mixed:S.group==='all',pic:rnd(PICS.length)});
  flashShow(); }
function flashShow(){ const c=F.queue[0]; screen='flash';
  if(!c){ const acc=F.first/F.total; return result('flash',{points:F.points,acc,metric:F.first,main:F.first+'/'+F.total,mainLabel:'a la primera · first try',review:F.review}); }
  const v=c.v; const again=c.tries>0; if(!c.shown){c.shown=true; markSeen('flash',v.inf)}
  const body = !c.flipped ? '<div class="hint">Toca la foto para voltear · Tap to flip</div>' :
    '<div><div class="mean" lang="en">'+esc(v.en)+'</div><div class="forms" lang="es">'+P.map((p,i)=>v.inf==='hay'?(i===0?'<span>—</span><b>hay</b>':''):'<span>'+esc(p)+'</span><b class="'+(v.kind!=='regular'&&(i!==3||v.g==='ser')?'chg':'')+'">'+esc(v.f[i])+'</b>').join('')+'</div></div>';
  let actions;
  if(!c.flipped) actions='<button class="big main" data-act="flip">Voltear · Flip</button>';
  else if(F.mixed && !c.groupDone) actions='<div class="prompt">¿De qué grupo es? · Which group?</div><div class="groupq">'+shuffle(GK).map(k=>'<button class="big light" style="--gc:'+G[k].color+'" data-gq="'+k+'"><span><b>'+esc(G[k].name)+'</b> <small>'+esc(G[k].en)+'</small></span></button>').join('')+'</div>';
  else actions='<div class="fbtns"><button class="big no" data-act="fc-no">↺ Repasar<small>Need review · swipe left</small></button><button class="big yes" data-act="fc-yes">✓ La sé<small>I know it · swipe right</small></button></div>';
  render(topbar('Flashcards relámpago',F.done+' / '+F.total+' · '+gname(S.group),'home')+prog(F.done/F.total)+'<div class="stage"><div class="deck" id="deck">'+(F.queue[2]?'<div class="polaroid behind2"></div>':'')+(F.queue[1]?'<div class="polaroid behind"></div>':'')+
   '<div class="polaroid" id="card"><div class="pic" style="background-image:url('+IMG+PICS[(F.pic+F.done+c.tries)%PICS.length]+')"><span class="stamp yes">La sé</span><span class="stamp no">Repaso</span>'+(again?'<span class="tag" style="position:absolute;top:10px;background:rgba(255,253,248,.92);color:var(--bur)">Repaso · Review</span>':'')+(c.flipped?'<div style="display:flex;flex-direction:column;align-items:center;width:100%;padding:10px"><div class="verb" lang="es" style="font-size:46px">'+esc(v.inf)+'</div>'+body+'</div>':'<div class="verb" lang="es">'+esc(v.inf)+'</div>')+'</div><div class="cap">'+(c.flipped?'<span class="tag" style="background:'+G[v.g].color+'">'+(c.groupDone||!F.mixed?esc(G[v.g].name):'¿grupo?')+'</span>':'<button class="speak small" data-audio="'+v.inf_audio+'" aria-label="Escuchar '+esc(v.inf)+'">🔊 Escuchar</button>')+'</div></div></div>'+
   '<div class="grow" style="justify-content:flex-end;gap:8px;display:flex;flex-direction:column">'+actions+'</div></div>');
  bindSwipe();
  if(!c.flipped) play(v.inf_audio);
}
function bindSwipe(){ const card=document.getElementById('card'); if(!card) return; let x0=null,y0=null,dx=0,moved=false;
  card.addEventListener('pointerdown',e=>{ if(e.target.closest('button')) return; x0=e.clientX; y0=e.clientY; dx=0; moved=false; card.style.transition='none'; try{card.setPointerCapture(e.pointerId)}catch(_){} });
  card.addEventListener('pointermove',e=>{ if(x0===null) return; dx=e.clientX-x0; const dy=e.clientY-y0; if(Math.abs(dx)>6||Math.abs(dy)>6) moved=true; const c=F.queue[0]; if(!c||!c.flipped||(F.mixed&&!c.groupDone)) return; card.style.transform='translateX('+dx+'px) rotate('+(dx/18)+'deg)'; card.querySelector('.stamp.yes').style.opacity=Math.max(0,Math.min(1,dx/90)); card.querySelector('.stamp.no').style.opacity=Math.max(0,Math.min(1,-dx/90)); });
  const end=e=>{ if(x0===null) return; x0=null; card.style.transition=''; const c=F.queue[0]; if(!c) return;
    if(!moved){ if(!c.flipped) flashFlip(); return }
    if(c.flipped && !(F.mixed&&!c.groupDone)){ if(dx>80) return flashAnswer(true,1); if(dx<-80) return flashAnswer(false,-1); }
    card.style.transform=''; card.querySelectorAll('.stamp').forEach(s=>s.style.opacity=0); };
  card.addEventListener('pointerup',end); card.addEventListener('pointercancel',()=>{x0=null; card.style.transform=''});
}
function flashFlip(){ const c=F.queue[0]; if(!c||c.flipped||F.busy) return; c.flipped=true; sfx('flip'); flashShow(); }
function flashGroup(k,btn){ const c=F.queue[0]; if(!c||F.busy||c.groupDone) return; F.busy=true; const ok=k===c.v.g; btn.classList.add(ok?'ok':'bad');
  if(!ok){ const right=app.querySelector('[data-gq="'+c.v.g+'"]'); if(right) right.classList.add('ok'); }
  c.groupOk=ok; sfx(ok?'ok':'bad'); announce(ok?'¡Correcto! Grupo '+G[k].name:'El grupo es '+G[c.v.g].name);
  const t=F.t; setTimeout(()=>{ if(t!==TOKEN) return; F.busy=false; c.groupDone=true; flashShow(); }, ok?550:1300);
}
function flashAnswer(know,dir){ const c=F.queue[0]; if(!c||F.busy||!c.flipped) return; F.busy=true; const card=document.getElementById('card'); const v=c.v;
  const ok=know && (!F.mixed || c.groupOk!==false);
  if(c.tries===0){ if(ok) F.first++; record(v.inf,ok); if(!ok && !F.review.some(x=>x.inf===v.inf)) F.review.push({inf:v.inf,a:v.inf,b:v.en,audio:v.inf_audio}); }
  if(know){ F.points+= c.tries===0?(ok?10:4):3; sfx('ok'); } else { sfx('bad'); }
  if(card){ card.querySelector('.stamp.'+(know?'yes':'no')).style.opacity=1; card.style.transform='translateX('+(dir||1)*520+'px) rotate('+((dir||1)*24)+'deg)'; card.style.opacity=0; }
  announce((know?'La sé: ':'Repasar: ')+v.inf+', '+v.en);
  const t=F.t; setTimeout(()=>{ if(t!==TOKEN) return; F.busy=false; F.queue.shift();
    if(know){ F.done++; } else { c.tries++; c.flipped=false; c.groupDone=false; c.groupOk=undefined; const pos=Math.min(3,F.queue.length); F.queue.splice(pos,0,c); }
    flashShow(); }, 280);
}

/* ---------- shared option helpers ---------- */
function formDistractors(v,p,n){ n=n||3; const correct=v.f[p]; const set=[]; const add=x=>{ if(x && x!==correct && !set.includes(x)) set.push(x) };
  shuffle(v.f).forEach(add);
  if(v.g==='vocal'||v.kind.includes('→')||v.g==='yo'||v.g==='ser'){ add(regForm(v.inf,p)); }
  else { const s=v.inf.slice(0,-2); const e=v.inf.slice(-2); const wrongEnd={ar:['o','es','e','imos','en'],er:['o','as','a','amos','an'],ir:['o','as','a','amos','an']}[e]; add(s+wrongEnd[p]); }
  shuffle(V).forEach(o=>{ if(set.length<n+3 && o!==v && o.inf!=='hay' && o.f[p]!=='hay') add(o.f[p]) });
  return shuffle(set).slice(0,n);
}
function regForm(inf,p){ if(inf==='ir') return ['io','íes','íe','imos','íen'][p]; if(inf==='hay') return ['ha','es','está','han'][rnd(4)]; const s=inf.slice(0,-2),e=inf.slice(-2); return s+({ar:['o','as','a','amos','an'],er:['o','es','e','emos','en'],ir:['o','es','e','imos','en']}[e])[p]; }
function pronLabel(v,p){ return v.inf==='hay'?'(impersonal)':P[p]; }
function ruleText(v){ if(v.inf==='hay') return '«Hay» nunca cambia: there is / there are.'; if(v.kind.includes('→')) return 'La vocal baila ('+v.kind+') en yo, tú, él/ella/usted y ellos, pero no en nosotros.'; if(v.g==='yo') return 'Rebelde en yo: la forma de «yo» es '+v.f[0]+'.'+((v.inf==='tener'||v.inf==='decir')?' Las otras formas también cambian la vocal.':''); if(v.g==='ser') return 'Ser y estar son irregulares: hay que memorizarlos.'; return 'Regla de oro: quita -'+v.inf.slice(-2)+' y agrega la terminación de cada persona.'; }

/* ---------- 2. ESCUCHA Y ELIGE ---------- */
const L={};
function listenStart(){ const t=newToken(); const P0=pool(S.group).map(v=>v.inf); let items=D.L.filter(x=>P0.includes(x.v));
  {const verbs=coverPick('listen',[...new Set(items.map(x=>x.v))].map(i=>BY[i]),Math.min(12,items.length)).map(v=>v.inf); items=verbs.map(i=>pick(items.filter(x=>x.v===i))); items=shuffle(items);}
  Object.assign(L,{t,items,i:0,points:0,ok:0,review:[],busy:false,tries:0,phase:0,verbMissed:false,itemOk:true});
  listenShow(true); }
function listenShow(autoplay){ screen='listen'; const it=L.items[L.i];
  if(!it){ return result('listen',{points:L.points,acc:L.ok/L.items.length,metric:L.ok,main:L.ok+'/'+L.items.length,mainLabel:'correctas · correct',review:L.review}); }
  const v=BY[it.v]; markSeen('listen',it.v); L.phase=0; L.tries=0; L.busy=false; L.verbMissed=false; L.itemOk=true;
  render(topbar('Escucha y elige',(L.i+1)+' / '+L.items.length+' · '+gname(S.group),'home')+prog(L.i/L.items.length)+'<div class="stage">'+
   '<div class="listenbox" style="background-image:url('+IMG+PICS[(L.i+3)%PICS.length]+')"><div class="waves" id="waves"><i></i><i></i><i></i><i></i><i></i><i></i></div><button class="playbig" data-act="lplay" aria-label="Escuchar la frase · Play">▶</button><div style="display:flex;gap:8px;justify-content:center"><button class="speak small ghost" style="background:rgba(255,253,248,.92)" data-act="lslow">🐢 Lento</button></div><div class="transcript" id="transcript" lang="es" style="margin-top:10px;visibility:hidden">·</div></div>'+
   '<div class="prompt" id="lq"><b>¿Qué verbo escuchas?</b> · Which verb do you hear?</div><div class="opts two" id="opts"></div><div class="grow"></div><div class="fb" id="fb"></div><button class="big main" id="next" data-act="lnext" style="display:none">Siguiente · Next →</button></div>');
  listenOptions();
  if(autoplay) listenPlay('n');
}
function listenPlay(sp){ const it=L.items[L.i]; if(!it) return; const w=document.getElementById('waves'); const b=app.querySelector('.playbig'); if(w) w.classList.add('on'); if(b) b.classList.add('playing'); const t=L.t;
  play(it.a,sp).then(()=>{ if(t!==TOKEN) return; if(w) w.classList.remove('on'); if(b) b.classList.remove('playing'); }); }
function listenOptions(){ const it=L.items[L.i], v=BY[it.v]; const box=document.getElementById('opts');
  let opts;
  if(L.phase===0){ const others=shuffle(V.filter(o=>o!==v)); const same=others.filter(o=>o.g===v.g), diff=others.filter(o=>o.g!==v.g); const ds=[]; if(same.length) ds.push(same.pop()); while(ds.length<3){ const src=(Math.random()<.5&&diff.length)?diff:(same.length?same:diff); const o=src.pop(); if(o&&!ds.includes(o)) ds.push(o) }
    opts=shuffle([v].concat(ds)).map(o=>'<button class="opt" data-lv="'+o.inf+'" lang="es" style="flex-direction:column;gap:0">'+esc(o.inf)+'<small lang="en">'+esc(o.en)+'</small></button>');
  } else { const ds=formDistractors(v,it.p,3); opts=shuffle([v.f[it.p]].concat(ds)).map(f=>'<button class="opt" data-lf="'+esc(f)+'" lang="es">'+esc(f)+'</button>');
    document.getElementById('lq').innerHTML='<b>¿Qué forma escuchas?</b> · Which form do you hear?'; }
  box.innerHTML=opts.join('');
}
function listenAnswer(btn){ if(L.busy) return; const it=L.items[L.i], v=BY[it.v];
  const val=L.phase===0?btn.dataset.lv:btn.dataset.lf; const correct=L.phase===0?it.v:v.f[it.p]; const ok=val===correct;
  const miss=()=>{ L.itemOk=false; if(!L.review.some(x=>x.a===it.s)) L.review.push({a:it.s,b:it.en,audio:it.a}); };
  if(ok){ btn.classList.add('ok'); sfx('ok');
    if(L.phase===0){ L.busy=true; const t=L.t; L.points+= L.tries===0?5:2; if(L.tries>0) miss(); announce('¡Correcto! '+v.inf);
      setTimeout(()=>{ if(t!==TOKEN) return; L.busy=false; L.phase=1; L.tries=0; const fb=document.getElementById('fb'); if(fb) fb.className='fb'; listenOptions(); listenPlay('n'); },650); return; }
    L.busy=true; const first=L.tries===0; L.points+= first?10:4; if(!first) miss(); if(L.itemOk) L.ok++; record(v.inf, L.itemOk);
    showTranscript(it,v); feedback(true, L.itemOk?'¡Perfecto!':'¡Bien!', '+'+(first?10:4)); nextBtn(); announce('¡Correcto! '+it.s);
  } else { btn.classList.add('bad'); btn.classList.add('shake'); btn.disabled=true; sfx('bad'); L.tries++; miss();
    if(L.tries>=2){ L.busy=true; app.querySelectorAll('#opts .opt').forEach(b=>{ const val2=L.phase===0?b.dataset.lv:b.dataset.lf; if(val2===correct) b.classList.add('ok'); else b.classList.add('dim'); });
      record(v.inf,false); showTranscript(it,v); feedback(false,'La respuesta es: '+(L.phase===0?v.inf+' · '+v.en:correct), it.en); nextBtn(); announce('La respuesta es '+correct+'. '+it.s);
    } else { feedback(false,'Casi. Escucha otra vez.','Almost. Listen again.'); listenPlay('s'); announce('Casi. Escucha otra vez.'); }
  }
}
function showTranscript(it,v){ const tr=document.getElementById('transcript'); if(!tr) return; const f=v.f[it.p]; const re=new RegExp('(^|[^a-záéíóúñü])('+f.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')+')(?![a-záéíóúñü])','i'); tr.innerHTML=esc(it.s).replace(re,(m,a,b)=>a+'<span class="hl">'+b+'</span>'); tr.style.visibility='visible'; }
function feedback(ok,h,e){ const fb=document.getElementById('fb'); if(!fb) return; fb.className='fb show '+(ok?'ok':'bad'); fb.innerHTML='<div class="h"><span>'+esc(h)+'</span>'+(e&&e[0]==='+'?'<span class="pts">'+esc(e)+'</span>':'')+'</div>'+(e&&e[0]!=='+'?'<div class="e" lang="en">'+esc(e)+'</div>':''); }
function nextBtn(){ const n=document.getElementById('next'); if(n){ n.style.display=''; } }
function listenNext(){ if(screen!=='listen'||!L.busy) return; stopAudio(); L.i++; listenShow(true); }


/* ---------- 3. ARMA LA FRASE ---------- */
const B={};
const norm=s=>s.toLowerCase();
function buildStart(){ const t=newToken(); const P0=pool(S.group).map(v=>v.inf); let items=D.B.filter(x=>P0.includes(x.v));
  if(items.length<4) items=items.concat(shuffle(D.B.filter(x=>!P0.includes(x.v))).slice(0,4-items.length));
  {const verbs=coverPick('build',[...new Set(items.map(x=>x.v))].map(i=>BY[i]),Math.min(8,items.length)).map(v=>v.inf); items=shuffle(verbs.map(i=>pick(items.filter(x=>x.v===i))));}
  Object.assign(B,{t,items,i:0,points:0,ok:0,review:[],busy:false});
  buildShow(); }
function buildShow(){ screen='build'; const it=B.items[B.i];
  if(!it){ return result('build',{points:B.points,acc:B.ok/B.items.length,metric:B.ok,main:B.ok+'/'+B.items.length,mainLabel:'a la primera · first try',review:B.review}); }
  const v=BY[it.v]; markSeen('build',it.v); B.busy=false; B.tries=0; B.placed=[];
  const tiles=shuffle(it.w.map((w,i)=>({w,id:'w'+i})).concat(it.dis.map((w,i)=>({w,id:'d'+i}))));
  B.tiles=tiles;
  render(topbar('Arma la frase',(B.i+1)+' / '+B.items.length+' · '+gname(S.group),'home')+prog(B.i/B.items.length)+'<div class="stage">'+
   '<div class="en-card"><div class="k">Arma la frase · Build the sentence</div><div class="t" lang="en">'+esc(it.en)+'</div><div class="v">Verbo · verb: <b lang="es">'+esc(v.inf)+'</b> <span class="en" lang="en">'+esc(v.en)+'</span></div></div>'+
   '<div class="answer" id="answer" aria-label="Tu frase · Your sentence"></div>'+
   '<div class="bank" id="bank">'+tiles.map(t=>'<button class="tile" data-tile="'+t.id+'" lang="es">'+esc(t.w)+'</button>').join('')+'</div>'+
   '<div class="prompt">Toca o arrastra las palabras · Tap or drag the words</div>'+
   '<div class="grow"></div><div class="fb" id="fb"></div>'+
   '<div class="rowbtns" id="bctl"><button class="big light" data-act="bclear">↺ Borrar</button><button class="big main" data-act="bcheck">Comprobar · Check</button></div><button class="big main" id="next" data-act="bnext" style="display:none">Siguiente · Next →</button></div>');
  bindTiles();
}
function tileById(id){ return B.tiles.find(t=>t.id===id) }
function drawPlaced(){ const a=document.getElementById('answer'); if(!a) return; a.innerHTML=B.placed.map(id=>'<button class="tile" data-placed="'+id+'" lang="es">'+esc(tileById(id).w)+'</button>').join('');
  app.querySelectorAll('#bank .tile').forEach(b=>b.classList.toggle('used',B.placed.includes(b.dataset.tile))); }
function placeTile(id){ if(B.busy||B.placed.includes(id)) return; B.placed.push(id); sfx('tap'); drawPlaced(); }
function unplace(id){ if(B.busy) return; B.placed=B.placed.filter(x=>x!==id); sfx('tap'); drawPlaced(); }
function bindTiles(){ const bank=document.getElementById('bank'); if(!bank) return; let st=null;
  bank.addEventListener('pointerdown',e=>{ const b=e.target.closest('.tile'); if(!b||b.classList.contains('used')||B.busy) return; st={b,id:b.dataset.tile,x:e.clientX,y:e.clientY,moved:false,clone:null}; });
  bank.addEventListener('pointermove',e=>{ if(!st) return; const dx=e.clientX-st.x, dy=e.clientY-st.y; if(!st.moved && Math.hypot(dx,dy)>8){ st.moved=true; const c=st.b.cloneNode(true); c.classList.add('drag'); document.body.appendChild(c); st.clone=c; try{st.b.setPointerCapture(e.pointerId)}catch(_){} }
    if(st.clone){ st.clone.style.left=(e.clientX-st.clone.offsetWidth/2)+'px'; st.clone.style.top=(e.clientY-st.clone.offsetHeight/2)+'px'; } });
  const up=e=>{ if(!st) return; const s=st; st=null; if(s.clone){ s.clone.remove(); const a=document.getElementById('answer').getBoundingClientRect(); if(e.clientY<a.bottom+30) placeTile(s.id); } else placeTile(s.id); };
  bank.addEventListener('pointerup',up); bank.addEventListener('pointercancel',()=>{ if(st&&st.clone) st.clone.remove(); st=null; });
  document.getElementById('answer').addEventListener('click',e=>{ const b=e.target.closest('[data-placed]'); if(b) unplace(b.dataset.placed); });
}
function buildCheck(){ if(B.busy||screen!=='build') return; const it=B.items[B.i], v=BY[it.v]; const a=document.getElementById('answer');
  if(!B.placed.length){ feedback(false,'Toca las palabras para armar la frase.','Tap the words to build the sentence.'); return }
  const got=B.placed.map(id=>tileById(id).w); const want=it.w;
  const ok=got.length===want.length && got.every((w,i)=>norm(w)===norm(want[i]));
  const sentence=want.join(' ')+'.';
  if(ok){ B.busy=true; const first=B.tries===0; if(first) B.ok++; record(v.inf,first); B.points+=first?15:5; a.classList.add('ok'); sfx('ok'); play(it.a);
    feedback(true, first?'¡Perfecto!':'¡Bien!', '+'+(first?15:5)); announce('¡Correcto! '+sentence);
    document.getElementById('bctl').style.display='none'; nextBtn();
  } else { B.tries++; sfx('bad'); a.classList.add('bad','shake'); setTimeout(()=>a.classList.remove('shake'),400);
    if(B.tries>=2){ B.busy=true; record(v.inf,false); if(!B.review.some(x=>x.a===sentence)) B.review.push({a:sentence,b:it.en,audio:it.a});
      B.placed=want.map((w,i)=>'w'+i); drawPlaced(); a.classList.remove('bad'); a.classList.add('ok'); play(it.a);
      feedback(false,'La frase es: '+sentence, it.en+' · '+ruleText(v)); announce('La frase es: '+sentence);
      document.getElementById('bctl').style.display='none'; nextBtn();
    } else { if(!B.review.some(x=>x.a===sentence)) B.review.push({a:sentence,b:it.en,audio:it.a}); record(v.inf,false);
      const verbWrong = B.placed.some(id=>id[0]==='d');
      feedback(false, verbWrong?'Esa forma del verbo no va aquí. Revisa el orden.':'Casi. Revisa el orden y la forma del verbo.', 'Try again · '+pronLabel(v,it.p)+' + '+v.inf); announce('Casi. Intenta otra vez.');
      setTimeout(()=>{ if(screen==='build') a.classList.remove('bad') },700); }
  }
}
function buildNext(){ if(screen!=='build'||!B.busy) return; stopAudio(); B.i++; buildShow(); }

/* ---------- 4. RETO 60 s ---------- */
const R={};
function retoStart(){ const t=newToken(); Object.assign(R,{t,score:0,combo:0,bestCombo:0,n:0,ok:0,left:60,busy:false,review:[],last:null,timer:null,over:false});
  retoShow(); R.timer=setInterval(()=>{ if(t!==TOKEN){ clearInterval(R.timer); return } R.left--; retoClock(); if(R.left<=5&&R.left>0) sfx('tick'); if(R.left<=0) retoEnd(); },1000);
}
function mult(){ return R.combo>=10?4:R.combo>=6?3:R.combo>=3?2:1 }
function retoClock(){ const b=document.getElementById('clock'); if(!b) return; b.textContent=Math.max(0,R.left); const c=document.getElementById('ringp'); if(c) c.style.strokeDashoffset=String(214*(1-Math.max(0,R.left)/60)); document.getElementById('ring').classList.toggle('low',R.left<=10); }
function retoNext(){ const P0=pool(S.group); let v; do{ const mn=Math.min(...P0.map(x=>covCount('reto',x.inf))); const cand=P0.filter(x=>covCount('reto',x.inf)===mn); v=weightedPick(cand,1)[0] } while(P0.length>1 && R.last===v.inf); R.last=v.inf;
  let p=rnd(5); if(v.inf==='hay') p=0; R.q={v,p}; markSeen('reto',v.inf); }
function retoShow(){ screen='reto'; retoNext(); const q=R.q, v=q.v;
  const opts=shuffle([v.f[q.p]].concat(formDistractors(v,q.p,3)));
  render(topbar('Reto de 60 segundos',gname(S.group),'home')+'<div class="stage"><div class="retohead"><div class="ring" id="ring"><svg width="76" height="76" viewBox="0 0 76 76"><circle cx="38" cy="38" r="34" fill="none" stroke="#e6dbd0" stroke-width="7"/><circle id="ringp" cx="38" cy="38" r="34" fill="none" stroke="#733635" stroke-width="7" stroke-linecap="round" stroke-dasharray="214" stroke-dashoffset="0"/></svg><b id="clock">60</b></div><div style="text-align:center"><span class="scorebig" id="rscore">'+R.score+'</span><div style="font-size:12px;color:var(--mute)">puntos · points</div></div><div class="combo"><b id="rmult">×'+mult()+'</b><span id="rcombo">combo '+R.combo+'</span></div></div>'+
   '<div class="grow"><div class="conj" id="conj" style="position:relative"><div class="inf" lang="es">'+esc(v.inf)+'</div><div class="mean" lang="en">'+esc(v.en)+'</div><div class="pro" lang="es">'+esc(pronLabel(v,q.p))+'</div></div></div>'+
   '<div class="opts two" id="opts">'+opts.map(f=>'<button class="opt" data-rf="'+esc(f)+'" lang="es">'+esc(f)+'</button>').join('')+'</div><div class="fb" id="fb" style="min-height:0"></div></div>');
  retoClock();
}
function retoRedraw(){ const q=R.q, v=q.v; const opts=shuffle([v.f[q.p]].concat(formDistractors(v,q.p,3)));
  const c=document.getElementById('conj'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  c.innerHTML='<div class="inf" lang="es">'+esc(v.inf)+'</div><div class="mean" lang="en">'+esc(v.en)+'</div><div class="pro" lang="es">'+esc(pronLabel(v,q.p))+'</div>';
  document.getElementById('opts').innerHTML=opts.map(f=>'<button class="opt" data-rf="'+esc(f)+'" lang="es">'+esc(f)+'</button>').join('');
}
function retoAnswer(btn){ if(R.busy||R.over||screen!=='reto') return; R.busy=true; const q=R.q, v=q.v; const correct=v.f[q.p]; const ok=btn.dataset.rf===correct; R.n++;
  const t=R.t; const fb=document.getElementById('fb');
  if(ok){ btn.classList.add('ok'); R.combo++; R.bestCombo=Math.max(R.bestCombo,R.combo); const m=mult(); const pts=10*m; R.score+=pts; R.ok++; record(v.inf,true);
    sfx(m>1&&(R.combo===3||R.combo===6||R.combo===10)?'combo':'ok');
    const fl=document.createElement('span'); fl.className='float'; fl.textContent='+'+pts; fl.style.right='18px'; fl.style.top='8px'; document.getElementById('conj').appendChild(fl);
    fb.className='fb'; announce('¡Correcto! '+pronLabel(v,q.p)+' '+correct);
  } else { btn.classList.add('bad'); R.combo=0; record(v.inf,false); sfx('bad'); if(!R.review.some(x=>x.a===pronLabel(v,q.p)+' '+correct)) R.review.push({a:pronLabel(v,q.p)+' '+correct,b:v.inf+' · '+v.en,audio:v.forms_audio[q.p]});
    app.querySelectorAll('#opts .opt').forEach(b=>{ if(b.dataset.rf===correct) b.classList.add('ok') });
    fb.className='fb show bad'; fb.innerHTML='<div class="h"><span lang="es">'+esc(pronLabel(v,q.p))+' → '+esc(correct)+'</span></div><div class="rule">'+esc(ruleText(v))+'</div>';
    announce('Era '+correct);
  }
  document.getElementById('rscore').textContent=R.score; document.getElementById('rmult').textContent='×'+mult(); document.getElementById('rcombo').textContent='combo '+R.combo;
  setTimeout(()=>{ if(t!==TOKEN||R.over) return; R.busy=false; retoNext(); retoRedraw(); if(ok) fb.className='fb'; }, ok?380:1500);
}
function retoEnd(){ if(R.over) return; R.over=true; clearInterval(R.timer); R.busy=true; screen='retoend';
  setTimeout(()=>{ result('reto',{points:R.score,acc:R.n?R.ok/R.n:0,metric:R.score,main:String(R.ok),mainLabel:'correctas de '+R.n+' · correct',review:R.review}); }, 400);
}

/* ---------- events ---------- */
function startGame(k){ stopAudio(); if(k==='flash') flashStart(); else if(k==='listen') listenStart(); else if(k==='build') buildStart(); else if(k==='reto') retoStart(); }
app.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.group){ S.group=b.dataset.group; save(); sfx('tap'); if(screen==='hub') hub(); else if(screen==='start') startScreen(curStart); return }
  if(b.dataset.game && !b.dataset.act){ sfx('tap'); curStart=b.dataset.game; startScreen(curStart); return }
  if(b.dataset.audio){ play(b.dataset.audio); return }
  if(b.dataset.gq){ flashGroup(b.dataset.gq,b); return }
  if(b.dataset.lv||b.dataset.lf){ listenAnswer(b); return }
  if(b.dataset.rf){ retoAnswer(b); return }
  const a=b.dataset.act; if(!a) return;
  if(a==='mute'){ S.mute=!S.mute; save(); if(screen==='hub') hub(); else { b.textContent=S.mute?'🔇':'🔊'; b.setAttribute('aria-pressed',S.mute) } return }
  if(a==='home'){ if(R.timer) clearInterval(R.timer); hub(); return }
  if(a==='play'){ curStart=b.dataset.game; startGame(curStart); return }
  if(a==='flip'){ flashFlip(); return }
  if(a==='fc-yes'){ flashAnswer(true,1); return }
  if(a==='fc-no'){ flashAnswer(false,-1); return }
  if(a==='lplay'){ listenPlay('n'); return }
  if(a==='lslow'){ listenPlay('s'); return }
  if(a==='lnext'){ listenNext(); return }
  if(a==='bclear'){ if(!B.busy){ B.placed=[]; drawPlaced(); } return }
  if(a==='bcheck'){ buildCheck(); return }
  if(a==='bnext'){ buildNext(); return }
});
let curStart=null;
document.addEventListener('keydown',e=>{ if(screen==='flash'){ const c=F.queue[0]; if(!c) return; if(e.key===' '||e.key==='Enter'){ if(!c.flipped && e.target===document.body){ e.preventDefault(); flashFlip(); } } if(c.flipped && !(F.mixed&&!c.groupDone)){ if(e.key==='ArrowRight') flashAnswer(true,1); if(e.key==='ArrowLeft') flashAnswer(false,-1); } } });
window.VG={get S(){return S}, get screen(){return screen}, F,L,B,R, BY, D};
hub();
})();

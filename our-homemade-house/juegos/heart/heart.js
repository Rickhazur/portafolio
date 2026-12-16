const lines={"meet":"Meet Ruby, a red blood cell. Your muscles need oxygen to move. Can you help Ruby deliver it? Your heart is a muscle that pumps blood. Tap the heart and watch what happens.","rooms":"Your heart has four chambers. The two upper rooms receive blood. The two lower rooms pump it out. Tap each room to follow the journey.","valve":"Imagine a door that opens only one way. When the lower chambers squeeze, these doors shut. Which way will blood go? Test the model.","route":"Ready for a delivery? Start in the body. Choose each stop in order. Pick up oxygen at the lungs and bring it back to the muscles.","race":"Imagine running across a playground. Your muscles need more oxygen. Predict what happens to your heartbeat. Then compare two models for five seconds.","prove":"Now you are the scientist. Use the evidence from your experiments to explain how the heart helps your body.","win":"You did it! Now teach someone how the heart and lungs work together. Trace the trip with your finger.","ra":"Right atrium. Blood from your body arrives here after delivering much of its oxygen.","rv":"Right ventricle. This lower chamber pumps blood to your lungs. There, blood picks up oxygen and releases carbon dioxide.","la":"Left atrium. Blood full of oxygen comes back from your lungs to this chamber.","lv":"Left ventricle. Its thick muscle squeezes to send blood through the aorta to your body."}
const $=s=>document.querySelector(s)
const panel=$('#actions'),feedback=$('#feedback'),next=$('#next'),heart=$('#heart'),demo=$('#demo'),pump=$('#pump'),gates=$('#gates')
const player=new Audio(),sound=$('#sound'),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
let current=0,voice='meet',narrate=false,timer,reset,mark,loop,selectRoom
const finished=new Set()
const titles=['Beat','Rooms','Valves','Route','Race','Prove']
const steps=[()=>bodyLesson(),rooms,valve,()=>bodyLesson(true),race,prove]
function play(){
 player.src='audio/'+voice+'.mp3'
 player.play().catch(e=>{if(e.name!=='AbortError')sound.textContent='Retry audio'})
}
function cue(id){player.pause();voice=id;sound.textContent='▶ Listen';if(narrate)play()}
sound.onclick=()=>{narrate=player.paused;if(narrate)play();else{player.pause();sound.textContent='▶ Listen'}}
player.onplaying=()=>sound.textContent='Ⅱ Pause'
player.onended=()=>sound.textContent='▶ Replay'
function btn(label,fn,parent=panel){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>fn(b);parent.append(b);return b
}
function ready(label='Continue →',fn=()=>go(current+1)){
 next.hidden=false;next.textContent=label;next.onclick=fn
}
function done(){
 finished.add(current)
 ready()
}
const open='M128 221L132 248M174 221L170 248M249 219L252 246M291 219L288 246'
const shut='M128 221L151 222M174 221L151 222M249 219L270 220M291 219L270 220'
function beat(squeeze){
 pump.classList.toggle('squeeze',squeeze)
 gates.firstElementChild.setAttribute('d',squeeze?shut:open)
 heart.querySelectorAll('.cell').forEach(c=>c.remove())
 if(quiet||current>2||current===1)return
 const paths=squeeze?['M185 265 Q212 205 219 151 Q262 112 337 96','M289 292 Q318 246 280 214 Q221 155 229 80 L246 22']:['M130 68L140 165 151 221 157 276','M374 143L281 165 270 220 272 285']
 for(const path of paths){
  const ns='http://www.w3.org/2000/svg'
  const dot=document.createElementNS(ns,'circle'),motion=document.createElementNS(ns,'animateMotion')
  dot.setAttribute('class','cell');dot.setAttribute('r','8');dot.setAttribute('fill','#e51a46');dot.setAttribute('stroke','#fff7cd');dot.setAttribute('stroke-width','3');dot.style.pointerEvents='none'
  motion.setAttribute('path',path);motion.setAttribute('dur',squeeze?'0.31s':'0.65s');motion.setAttribute('begin','indefinite')
  dot.append(motion);heart.append(dot);motion.onend=()=>dot.remove();motion.beginElement()
 }
}
function pulse(){
 beat(true);clearTimeout(reset);reset=setTimeout(()=>beat(false),320)
}
function go(n){
 clearTimeout(timer);clearTimeout(reset);clearInterval(loop);cancelAnimationFrame(mark)
 heart.style.cursor="";current=n;selectRoom=null;beat(false)
 heart.classList.remove('live')
 heart.querySelectorAll('.active').forEach(x=>x.classList.remove('active'))
 panel.replaceChildren();panel.className='';feedback.textContent='';next.hidden=true
 $('#back').hidden=!n;$('#back').onclick=()=>go(n-1)
 $('#ruby').hidden=n!==0;heart.toggleAttribute('hidden',n===3||n===4)
 demo.hidden=n!==3&&n!==4;demo.replaceChildren()
 $('#label').textContent='MISSION '+(n+1)+' OF 6   /   GRADE 4'
 $('nav').replaceChildren()
 titles.forEach((t,i)=>{const b=btn(t,()=>go(i),$('nav'));b.className=n===i?'now':finished.has(i)?'done':'';if(n===i)b.setAttribute('aria-current','step')})
 steps[n]();window.scrollTo(0,0)
}
function ask(title,q,caption,id){
 $('h1').textContent=title;$('#question').textContent=q;$('#caption').textContent=caption;cue(id)
}
function meet(){
 ask('Can you power a heartbeat?',lines.meet,'Tap the heart to pump','meet')
 let count=0
 const tap=btn('♥  Pump blood · 0 / 3',b=>{
  if(!loop&&pump.classList.contains('squeeze'))return
  clearInterval(loop);loop=null;panel.lastChild.textContent="Watch it beat";pulse();count++
  b.textContent='♥  Pump blood · '+Math.min(3,count)+' / 3'
  feedback.textContent=['','Squeeze! The lower chambers push blood out.','Relax! The chambers fill with blood again.','Your heart repeats this cycle automatically, even while you sleep.'][Math.min(count,3)]
  if(count>=3)done()
 })
 tap.className='main'
 heart.style.cursor='pointer'
 heart.onclick=()=>{if(!current)tap.click()}
 feedback.textContent='Give Ruby three beats. Watch the heart squeeze and relax.'
 if(!quiet)loop=setInterval(pulse,1150)
 btn('Pause animation',b=>{
  if(loop){clearInterval(loop);loop=null;b.textContent='Watch it beat'}
  else{loop=setInterval(pulse,1150);b.textContent='Pause animation'}
 }).textContent=quiet?'Watch it beat':'Pause animation'
}
const parts=['Right atrium','Right ventricle','Left atrium','Left ventricle']
function rooms(){
 ask('Four rooms, two pumps',lines.rooms,'Front view · your right is on the left here','rooms')
 const seen=new Set()
 panel.className='grid';heart.classList.add('live')
 selectRoom=i=>{
  seen.add(i);const key=['ra','rv','la','lv'][i]
  cue(key);feedback.textContent=lines[key]
  heart.querySelectorAll('.room').forEach((x,j)=>x.classList.toggle('active',i===j))
  ;[...panel.children].forEach((b,j)=>b.className=i===j?'pick':seen.has(j)?'yes':'')
  $('#caption').textContent=parts[i]+' · '+seen.size+' / 4'
  if(seen.size===4)done()
 }
 parts.forEach((p,i)=>btn((i+1)+' · '+p,()=>selectRoom(i)))
 feedback.textContent='Blue means less oxygen. Blood is always red. Follow 1 → 2 → lungs → 3 → 4 → body.'
}
heart.querySelectorAll('.room').forEach((el,i)=>el.onclick=()=>selectRoom?.(i))
function valve(){
 ask('One-way doors',lines.valve,'Gold lines = two of your four valves','valve')
 feedback.textContent='Predict the direction. Then tap the pump button.'
 btn('Back to the upper chambers',()=>feedback.textContent='The gold doors close when the lower chambers squeeze. Try the other direction.')
 btn('Out toward the lungs and body',()=>{
  panel.replaceChildren()
  const squeeze=btn('Squeeze the lower chambers',b=>{
   const close=!pump.classList.contains('squeeze')
   beat(close);b.textContent=close?'Relax and refill':'Squeeze again'
   $('#caption').textContent=close?'Doors closed · blood flows out':'Doors open · blood flows down'
   feedback.textContent=close?'The gold doors block the way back. Two exit valves open so blood can leave. Now relax.':'Blood enters the lower chambers. The exit valves close to keep blood from flowing back.'
   if(!close)done()
  })
  squeeze.className='main';feedback.textContent='Test your prediction. Watch the gold doors change position.'
 })
}
function route(practiceOnly=false){
 const narration=["Ruby is a red blood cell. She just gave oxygen to your leg muscles to help you run. Now she needs more. Follow the arrows with Ruby!","Blood travels from your muscles back to the right side of your heart. It enters the right atrium and fills the right ventricle. Squeeze! The heart sends Ruby to the lungs.","Take a breath. Oxygen from the air moves into your blood. Ruby picks it up here in the lungs. Carbon dioxide moves out of the blood, ready for you to breathe out.","Ruby carries oxygen from your lungs back to the left side of your heart. Blood enters the left atrium and fills the left ventricle. This strong pump sends blood to your body.","Ruby delivers oxygen to your muscles. They use it to release energy so you can move. Then the blood returns to the right side of the heart. The trip starts again!","Your turn! Start at the muscles. Choose where Ruby travels next. Remember, the heart pumps the blood, and the lungs supply oxygen."]
 const titles=['Ruby needs a refill','First, the right side','A breath of oxygen','Back to the heart','Delivery complete!']
 const captions=['Muscles used oxygen','Right side → lungs','Oxygen picked up!','Left side → body','Oxygen delivered!']
 const tips=['Blood moves in a loop. Ruby stays in the blood the whole time.','The top room receives blood. The bottom room squeezes it out toward the lungs.','The little O₂ bubble stands for oxygen. Watch Ruby carry it back to the heart.','One heart, two pumps. The right side sends blood to the lungs. The left side sends it to the body.','Trace it with your finger. Body → right heart → lungs → left heart → body.']
 const labels=['Leg muscles','Right heart','Lungs','Left heart']
 const paths=['M210 342C40 342 39 190 168 190L168 241','M168 241C36 241 43 70 210 70','M210 70C378 70 384 190 252 190L252 241','M252 241C381 241 376 342 210 342']
 demo.innerHTML=`<svg viewBox="0 0 420 414" role="img" aria-label="Blood flows from leg muscles to the right heart, through the lungs, back to the left heart and out to the muscles." style="display:block;width:100%;height:clamp(330px,56vh,460px)">
 <rect x="3" y="3" width="414" height="408" rx="36" fill="#fffaf0" fill-opacity=".94"/>
 <g fill="none" stroke-width="13" stroke-linecap="round">${paths.map((p,i)=>'<path id="road'+i+'" d="'+p+'" stroke="'+(i<2?'#5961ae':'#ea4361')+'"/>').join('')}</g>
 <g stroke="white" stroke-width="3.5" fill="none" stroke-linejoin="round">
 <path d="M80 299l-1-10 10 2M91 115l4-11 10 2M315 106l10-2 4 11M331 291l10-2-1 10"/>
 </g>
 <g fill="#ff9da2" stroke="#b6475e" stroke-width="3"><path d="M201 48C173 23 136 111 169 104L200 94Z"/><path d="M219 48C247 23 284 111 251 104L220 94Z"/></g>
 <path d="M210 36V62L185 82M210 62L235 82" fill="none" stroke="#8d3752" stroke-width="7" stroke-linecap="round"/>
 <path d="M210 174C153 126 74 206 210 279Z" fill="#646bc0"/><path d="M210 174C267 126 346 206 210 279Z" fill="#e13455"/>
 <path d="M210 172V278M134 212H286" stroke="white" stroke-width="5"/>
 <path d="M151 340Q210 303 269 340Q210 377 151 340" fill="#e95366" stroke="#9e2c49" stroke-width="3"/>
 <path d="M167 340H253M181 334H239M181 346H239" stroke="#ffb492" stroke-width="3"/>
 <g font-family="system-ui" font-weight="800" font-size="19" fill="#39254d" text-anchor="middle">
 <text x="210" y="27">Lungs</text><text x="147" y="146">Right</text><text x="273" y="146">Left</text>
 <text x="210" y="300">One heart</text><text x="210" y="390">Leg muscles</text>
 </g>
 <g id="traveler"><image href="ruby.svg" x="-30" y="-26" width="60" height="52"/>
 <g id="oxygen"><circle cx="26" cy="-15" r="17" fill="#a1f7e8" stroke="#226565" stroke-width="2"/><text x="26" y="-10" text-anchor="middle" font-size="15" font-weight="bold" fill="#123e47">O₂</text></g></g></svg>`
 demo.firstElementChild.classList.add('journey')
 const ruby=$('#traveler'),oxygen=$('#oxygen')
 let moving=false
 function place(n,animate,after=()=>{}){
  cancelAnimationFrame(mark)
  const line=$('#road'+Math.max(0,n-1)),start=performance.now()
  const duration=animate&&!quiet?1350:0
  moving=!!duration
  function tick(now){
   const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
   const pos=line.getPointAtLength((n?t:0)*line.getTotalLength())
   ruby.setAttribute('transform','translate('+pos.x+' '+pos.y+')')
   oxygen.style.display=(n===2&&t===1||n===3||n===4&&t<1)?'':'none'
   if(t<1)mark=requestAnimationFrame(tick)
   else{moving=false;after()}
  }
  tick(start)
 }
 function teach(i,animate=true){
  panel.replaceChildren();panel.className='';next.hidden=true
  $('#label').textContent='RUBY’S JOURNEY  /  '+(i+1)+' OF 5'
  ask(titles[i],narration[i],captions[i],'trip'+i)
  feedback.textContent=tips[i]
  $('#back').onclick=()=>i?teach(i-1,false):go(2)
  place(i,animate,()=>{
   if(i)btn('↻ Watch this step again',()=>teach(i))
   ready(['Follow Ruby →','To the lungs →','Follow the oxygen →','To the muscles →','My turn →'][i],()=>i===4?practice():teach(i+1))
  })
 }
 function practice(){
  panel.replaceChildren();panel.className='grid';next.hidden=true
  $('#label').textContent='YOUR TURN  /  TRACE THE LOOP'
  ask('Where to next?',narration[5],'Start at the muscles','trip5')
  $('#back').onclick=()=>bodyLesson(true,8)
  place(0,false)
  let k=0
  const hints=['Which side receives blood from the body?','Where does oxygen from the air enter the blood?','Which side pumps oxygen-rich blood out to the body?','Which part needs oxygen to help you run?']
  feedback.textContent=hints[0]
  for(const i of [3,1,0,2])btn(labels[i],b=>{
   if(moving||k>=4)return
   if(i!==(k+1)%4){feedback.textContent='Try again. '+hints[k];return}
   b.className='yes';b.disabled=true
   $('#caption').textContent='Traveling to '+labels[i].toLowerCase()+'…'
   place(++k,true,()=>{
    $('#caption').textContent=captions[k]
    feedback.textContent=k===4?tips[4]:hints[k]
    if(k===4){done();btn('Play again',practice)}
   })
  })
 }
 if(practiceOnly)practice()
 else teach(0)
}

function race(){
 ask('A race against time',lines.race,'Model only · not a health test','race')
 demo.innerHTML='<div class="pulse">♥</div><div class="meter">Resting · ?</div><div class="meter">Running · ?</div>'
 for(const prediction of ['It slows down','It speeds up','It stays the same'])btn(prediction,()=>{
  feedback.textContent='You predicted “'+prediction+'.” Count the beats for five seconds in each model.'
  panel.replaceChildren()
  let completed=0
  for(const [i,label] of ['Resting','Running'].entries())btn('Test '+label.toLowerCase(),b=>{
   const start=performance.now(),limit=i?10:5
   let prev=0
   for(const x of panel.children)x.disabled=true
   function frame(now){
    const elapsed=Math.min(5000,now-start),count=Math.min(limit,1+Math.floor(elapsed*limit/5000))
    $('#caption').textContent=((5000-elapsed)/1000).toFixed(1)+' seconds left'
    if(count!==prev){
     if(!quiet)demo.firstChild.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],290)
     demo.children[i+1].textContent=label+' · '+count+' beats';prev=count
    }
    if(elapsed<5000){mark=requestAnimationFrame(frame);return}
    b.className='yes';completed++
    for(const x of panel.children)x.disabled=x.className==='yes'
    $('#caption').textContent='5 seconds per test'
    if(completed===2){
     feedback.textContent='Which model pumped more times in the same five seconds?'
     panel.replaceChildren()
     btn('Resting',()=>feedback.textContent='Compare 5 beats and 10 beats. Which is greater?')
     btn('Running',()=>{feedback.textContent='Twice as many beats! If each beat pushes the same amount, more blood reaches working muscles each second.';done()})
    }
   }
   mark=requestAnimationFrame(frame)
  })
 })
}
function prove(){
 ask('Teach Ruby',lines.prove,'Trace the journey with your finger','prove')
 const missing=steps.findIndex((_,i)=>i<5&&!finished.has(i))
 if(missing>=0){feedback.textContent='Collect the missing evidence from '+titles[missing]+'.';ready('Go to '+titles[missing],()=>go(missing));return}
 const questions=[
 ['What does the heart do?','It adds oxygen to the air.','It pumps blood through the body and lungs.','Think about what happened when the muscle squeezed.'],
 ['What prevents blood from going backward?','Valves close behind the blood.','Blood changes color.','Remember the gold doors.'],
 ['Why does a running muscle need faster delivery?','So it can make extra bones.','It needs more oxygen to keep working.','Think about what Ruby carries from your lungs.']]
 function challenge(i){
  panel.replaceChildren();feedback.textContent='';const [q,a,b,h]=questions[i]
  $('#question').textContent=q
  ;[a,b].forEach((t,n)=>btn(t,()=>{
   if(n!==[1,0,1][i]){feedback.textContent=h;return}
   if(i<2)return challenge(i+1)
   finished.add(5);panel.replaceChildren();$('#ruby').hidden=false
   ask('Heart Hero!',lines.win,'★ 6 missions complete','win')
   feedback.textContent='Explain it in your own words. “My heart helps me run because … In the experiment I saw …”'
   btn('Show a sample answer',()=>feedback.textContent='My heart pumps blood carrying oxygen from my lungs to my muscles. The running model beat 10 times in five seconds, compared with 5 at rest.')
   ready('Play again',()=>{finished.clear();go(0)})
  }))
 }
 challenge(0)
}
go(0)

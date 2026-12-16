const lines={"meet":"Meet Ruby, a red blood cell. Your muscles need oxygen to move. Can you help Ruby deliver it? Your heart is a muscle that pumps blood. Tap the heart and watch what happens.","rooms":"Your heart has four chambers. The two upper rooms receive blood. The two lower rooms pump it out. Tap each room to follow the journey.","valve":"Imagine a door that opens only one way. When the lower chambers squeeze, these doors shut. Which way will blood go? Test the model.","route":"Ready for a delivery? Start in the body. Choose each stop in order. Pick up oxygen at the lungs and bring it back to the muscles.","race":"Imagine running across a playground. Your muscles need more oxygen. Predict what happens to your heartbeat. Then compare two models for five seconds.","prove":"Now you are the scientist. Use the evidence from your experiments to explain how the heart helps your body.","win":"You did it! Now teach someone how the heart and lungs work together. Trace the trip with your finger.","ra":"Right atrium. Blood from your body arrives here after delivering much of its oxygen.","rv":"Right ventricle. This lower chamber pumps blood to your lungs. There, blood picks up oxygen and releases carbon dioxide.","la":"Left atrium. Blood full of oxygen comes back from your lungs to this chamber.","lv":"Left ventricle. Its thick muscle squeezes to send blood through the aorta to your body."}
const $=s=>document.querySelector(s)
const panel=$('#actions'),feedback=$('#feedback'),next=$('#next'),heart=$('#heart'),demo=$('#demo'),pump=$('#pump'),gates=$('#gates')
const player=new Audio(),sound=$('#sound'),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
let current=0,voice='meet',narrate=false,timer,reset,mark,loop,selectRoom
const finished=new Set()
const titles=['Beat','Rooms','Valves','Route','Race','Prove']
const steps=[meet,rooms,valve,route,race,prove]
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
 $('#ruby').hidden=n!==0;heart.hidden=n===3||n===4
 demo.hidden=!heart.hidden;demo.replaceChildren()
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
function route(){
 ask('Deliver oxygen!','Ruby just delivered oxygen to your muscles. Where does she go next? Choose each stop.','Follow the loop · 0 / 4','route')
 const stations=['Right heart','Lungs','Left heart','Body']
 const why=['The right side receives blood from your body. Where can Ruby collect oxygen?','Ruby drops off carbon dioxide and picks up oxygen. Which pump sends her to your muscles?','The left side pumps oxygen-rich blood out through the aorta. Who needs that oxygen?','Delivery complete! Body → right heart → lungs → left heart → body.']
 let k=0
 demo.innerHTML='<div class="stop filled">Body · oxygen delivered</div>'+stations.map((_,i)=>'<div class="stop">↓ Stop '+(i+1)+'</div>').join('')
 panel.className='grid'
 for(const i of [2,3,0,1])btn(stations[i],b=>{
  if(k!==i){feedback.textContent=['Start with the side that receives blood from your body.','Find the place where you breathe in oxygen.','Go to the opposite side of the heart.','The muscles are waiting.'][k];return}
  const slot=demo.children[k+1];slot.className='stop filled';slot.textContent='↓ '+stations[i]+[' · oxygen low',' · oxygen loaded',' · oxygen high',' · oxygen delivered'][i]
  demo.querySelector('img')?.remove()
  const ruby=new Image();ruby.src='ruby.svg';ruby.alt='Ruby';ruby.width=32;ruby.height=27;slot.prepend(ruby)
  if(!quiet)slot.animate([{transform:'translateY(-15px)',opacity:.1},{transform:'none',opacity:1}],360)
  feedback.textContent=why[k++];b.className='yes';b.disabled=true;$('#caption').textContent='Follow the loop · '+k+' / 4'
  if(k===4){done();btn('Rebuild the route',()=>go(3))}
 })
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

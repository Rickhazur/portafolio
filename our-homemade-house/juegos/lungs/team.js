const narration={"team":"How does a breath help you run? Your leg muscles need oxygen from the air and fuel from food. Let's meet the team that brings them together. Tap each part of the body.","breath":"Your brain sends signals to the diaphragm, a muscle under your lungs. When it pulls down, your chest has more space. Air flows in. As it relaxes, the lungs spring back and air flows out. Move the slider to try it.","food":"Your stomach mixes food. Your small intestine finishes breaking it down. Tiny sugars, like glucose, cross into the blood. The liver can store some for later. Put the food journey in order.","run":"Muscle cells use oxygen to release energy from glucose. Your running muscles need more of both. Change the supplies in this model. Can you get enough oxygen and fuel to the legs?","waste":"Working muscles make carbon dioxide. Blood carries it back to the right side of the heart. The heart pumps that blood to the lungs. Carbon dioxide moves into the air sacs and leaves when you breathe out.","finish":"You did it! Now tell someone how air and food help your legs run. Remember to explain the job of your lungs, your heart and your small intestine.","quiz":"Coach Ruby needs your help. Choose the explanation that tells how two parts work together. Use the clues you saw in the body.","brain":"The brain sends signals through nerves. These signals help control your breathing and tell your leg muscles when to move.","lungs":"Your lungs exchange gases. Oxygen enters the blood. Carbon dioxide leaves it. Air travels in tubes that branch like a tree.","heart":"The heart is a double pump. The right side pushes blood to the lungs. The left side sends blood carrying oxygen out to your organs.","gut":"Your stomach mixes food. Your small intestine passes nutrients into your blood. Your liver helps manage that supply.","muscle":"Your muscles pull on bones to move you. They need oxygen and fuel, and they make carbon dioxide.","diaphragm":"The diaphragm is a curved muscle below your lungs. It pulls down to help draw air into your chest."}
const $=s=>document.querySelector(s)
const body=$('#body'),zoom=$('#zoom'),work=$('#work'),next=$('#next'),msg=$('#msg'),legend=$('#legend'),voice=$('#voice'),player=new Audio()
const names=['Team','Breathe','Swap','Pump','Fuel','Run','Exhale','Explain']
const pages=[team,breath,exchange,pump,food,run,waste,quiz]
const complete=new Set()
let step=0,clip='',talk=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0,draw=()=>{},travel=[],animateBreath=false,speed=1
function play(){
 player.src=clip.startsWith('/')?'../heart/audio/'+clip.slice(1)+'.mp3':'audio/'+clip+'.mp3'
 player.play().catch(e=>{if(e.name!=='AbortError')voice.textContent='Retry audio'})
}
function cue(key){player.pause();clip=key;voice.textContent='▶ Listen';if(talk)play()}
voice.onclick=()=>{if(player.paused){talk=true;play()}else{talk=false;player.pause();voice.textContent='▶ Listen'}}
player.onended=()=>voice.textContent='▶ Replay'
player.onplaying=()=>voice.textContent='Ⅱ Pause'
function btn(text,action,parent=work){
 const b=document.createElement('button');b.textContent=text;b.onclick=()=>action(b);parent.append(b);return b
}
function ready(text='Next →',action=()=>go(step+1)){next.hidden=false;next.textContent=text;next.onclick=action}
function done(){complete.add(step);ready()}
function show(title,story,key,tip,caption){
 $('h1').textContent=title;$('#story').textContent=story;msg.textContent=tip;legend.textContent=caption;cue(key)
}
function go(n){
 work.onclick=null;step=n;time=0;draw=()=>{};speed=1;animateBreath=false;clearFlow();inflate(.25)
 zoom.hidden=true;zoom.replaceChildren();body.removeAttribute('hidden')
 $('#labels').replaceChildren();highlight('')
 work.className='';work.replaceChildren();next.hidden=true
 $('#back').hidden=!n;$('#back').onclick=()=>go(n-1)
 $('small').textContent='GRADE 4  /  MISSION '+(n+1)+' OF 8'
 $('nav').replaceChildren()
 names.forEach((s,i)=>{const b=btn(s,()=>go(i),$('nav'));b.className=n===i?'active':complete.has(i)?'passed':'';if(n===i)b.setAttribute('aria-current','step')})
 pages[n]();window.scrollTo(0,0)
}
function highlight(id){body.querySelectorAll('[data-part]').forEach(g=>g.classList.toggle('selected',id===g.id))}
function inflate(t){
 $('#lungs').style.transform='scale('+(1+t*.08)+','+(.88+t*.23)+')'
 $('#diaphragm').setAttribute('d','M182 248Q240 '+(199+t*43)+' 298 248')
}
function clearFlow(){travel=[];$('#motion').replaceChildren()}
function flow(id,color,count,period,reverse=false,start=0,end=1){
 const path=$('#'+id),len=path.getTotalLength()
 for(let i=0;i<count;i++){
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
  dot.setAttribute('r',5);dot.setAttribute('fill',color);dot.setAttribute('stroke','#fff');dot.setAttribute('stroke-width',1.7)
  $('#motion').append(dot)
  travel.push(t=>{
   const f=(t/period+i/count)%1,p=path.getPointAtLength(len*(start+(end-start)*(reverse?1-f:f)))
   dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y)
  })
 }
}
function blood(){flow('return','#4530a1',9,5);flow('supply','#e8224b',9,5)}
function air(out=false){for(const s of ['airway','airway2'])flow(s,out?'#614452':'#048888',3,2,out)}
function frame(now){
 if(!paused)time+=Math.min(60,now-last)*speed/1000
 last=now
 for(const fn of travel)fn(time)
 if(animateBreath)inflate((1-Math.cos(time*1.8))/2)
 $('#heart').style.transform='scale('+(1-.13*Math.max(0,Math.sin(time*5)))+')'
 draw(time);requestAnimationFrame(frame)
}
function pauseText(){$('#pause').textContent=paused?'▶ Play':'Ⅱ Pause'}
$('#pause').onclick=()=>{paused=!paused;pauseText()}
pauseText()
const organs=[
 ['brain','Brain',215,48,74,55],['lungs','Lungs',203,175,75,165],['heart','Heart',258,212,406,202],['diaphragm','Diaphragm',199,239,76,246],['gut','Digestion',271,299,407,311],['muscle','Muscles',203,420,80,430]]
function team(){
 show('How does a breath help you run?','Meet the team inside you. Tap all six labels to see how a breath and a bite of food help your legs move.','team','Hi, I’m Ruby! I carry oxygen in your blood. Who brings it to me?','Purple = less oxygen · Red = more oxygen')
 animateBreath=true;blood()
 const seen=new Set()
 function pick(i){
  const [id,name]=organs[i];seen.add(i);highlight(id)
  msg.textContent=narration[id];cue(id)
  clearFlow();blood()
  if(id==='lungs'||id==='diaphragm')air()
  if(id==='gut')flow('foodway','#ed9314',4,3)
  $('#labels').children[i].querySelector('rect').setAttribute('fill','#ffdb64')
  work.firstChild.textContent=name+' · '+seen.size+' of 6 explored'
  if(seen.size===6)done()
 }
 work.innerHTML='<b>0 of 6 explored</b>'
 $('#labels').innerHTML=organs.map(([id,name,x,y,u,v])=>`<g tabindex="0" role="button" aria-label="${name}"><path d="M${x} ${y}L${u} ${v}" stroke="#194963" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="5" fill="white" stroke="#194963" stroke-width="2"/><rect x="${u-70}" y="${v-23}" width="140" height="46" rx="22" fill="white"/><text x="${u}" y="${v+7}" font-size="21" text-anchor="middle" font-weight="bold" fill="#173747">${name}</text></g>`).join('')
 ;[...$('#labels').children].forEach((g,i)=>{
  g.onclick=()=>pick(i)
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}}
 })
 body.onclick=e=>{const part=e.target.closest('[data-part]');if(step===0&&part)pick(organs.findIndex(o=>o[0]===part.id))}
}
function choice(question,options,right,help,success,after=done){
 work.replaceChildren();work.className=''
 const q=document.createElement('b');q.textContent=question;work.append(q)
 options.forEach((s,i)=>btn(s,b=>{
  if(i!==right){msg.textContent=help;b.disabled=true;return}
  work.querySelectorAll('button').forEach(x=>x.disabled=true);b.className='ok';msg.textContent=success;after()
 }))
}
function breath(){
 show('Pull air in','The brain signals the diaphragm, the yellow muscle below the lungs. Move it down, then let it rise. Watch the air move through the windpipe and its branches.','breath','Slide to the right to breathe in.','Yellow curve = diaphragm')
 inflate(0)
 work.innerHTML='<label for="pull">Relax ← Diaphragm → Pull down</label><input type="range" min="0" max="100" value="0" id="pull"><output>Ready to inhale</output>'
 let full=false,prev=0
 $('#pull').oninput=e=>{
  const n=+e.target.value,out=n<prev;prev=n;inflate(n/100);clearFlow();air(out)
  $('output').textContent=out?'Exhale · air moves out':'Inhale · air moves in'
  if(n>90){full=true;msg.textContent='More space! The lungs expanded. Now move the slider back.'}
  if(full&&n<8){
   clearFlow();msg.textContent='The lungs sprang back and air flowed out.'
   choice('What helped air move in?',['Less space in the chest','More space in the chest'],1,'Think of the moment the yellow muscle moved down.','The diaphragm pulls down. More space lets the lungs expand and draw air in.')
  }
 }
}
function exchange(){
 show('The tiny swap','At the ends of the air tubes are tiny air sacs called alveoli. A blood vessel hugs each sac. Only the gases cross the thin wall.','/air','Send oxygen into the blood. Then send carbon dioxide back to the air sac.','O₂ = oxygen · CO₂ = carbon dioxide')
 body.setAttribute('hidden','');zoom.hidden=false
 zoom.innerHTML=`<svg viewBox="0 0 420 390" role="img" aria-label="Enlarged air sac above a capillary. Gases cross the thin wall.">
 <path d="M181 0V50C-4 72 35 264 210 264S424 72 239 50V0" fill="#fff7de" stroke="#d17060" stroke-width="10"/>
 <path d="M20 259Q210 352 400 259" stroke="#802342" stroke-width="86" fill="none" stroke-linecap="round"/>
 <path d="M20 259Q210 352 400 259" stroke="#fa7b87" stroke-width="76" fill="none" stroke-linecap="round"/>
 <g fill="#173747" font-size="23" font-weight="bold" text-anchor="middle"><text x="210" y="99">Air sac</text><text x="210" y="386">Blood vessel</text></g>
 <image id="rbc" href="../heart/ruby.svg" x="30" y="239" width="70" height="65"/>
 <g id="oxy" transform="translate(140 173)"><circle r="28" fill="#08796f"/><text y="8" text-anchor="middle" fill="white" font-size="23">O₂</text></g>
 <g id="co" transform="translate(275 300)"><circle r="28" fill="#473967"/><text y="8" text-anchor="middle" fill="white" font-size="21">CO₂</text></g></svg>`
 let a=false,b=false,progress=0,back=0
 draw=()=>{progress=Math.min(1,progress+(a?.025:0));back=Math.min(1,back+(b?.025:0))
 $('#oxy').setAttribute('transform','translate(140 '+(173+127*progress)+')')
 $('#co').setAttribute('transform','translate(275 '+(300-127*back)+')')}
 btn('O₂  ↓  Move oxygen',el=>{a=true;if(paused)progress=1;el.disabled=true;msg.textContent='Oxygen crosses into the blood and attaches to red blood cells. What must leave?'})
 btn('CO₂  ↑  Move carbon dioxide',el=>{b=true;if(paused)back=1;el.disabled=true;msg.textContent='Carbon dioxide crosses into the air sac. It leaves when you breathe out.'})
 work.onclick=()=>{if(a&&b){done();work.onclick=null}}
}
function pump(){
 show('Two trips, one heart','Follow the purple dots from the leg to the right heart and on to the lung. After picking up oxygen, blood returns to the left heart and goes out to the body.','/circulate','Blood is always red. Purple in this model means it carries less oxygen.','Trace both halves of the loop')
 blood()
 let seen=new Set()
 for(const [name,id,color,text] of [['1 · Body → heart → lungs','return','#4530a1','Blood enters the right heart. The right side pumps it to the lungs.'],['2 · Lungs → heart → body','supply','#e8224b','The left side receives blood from the lungs and pumps it to working muscles.']]){
  btn(name,b=>{
   seen.add(id);clearFlow();flow(id,color,10,5);b.className='ok';msg.textContent=text
   if(seen.size===2)ready('Test the pump →',()=>{
    clearFlow();blood();next.hidden=true;cue('/loopback')
    choice('Why does blood visit the heart twice on this trip?',['One side pumps to the lungs. The other pumps to the body.','Both sides add oxygen to the blood.'],0,'The lungs add oxygen. Trace the two paths again.','Two pumps work together at the same time. A single cell takes many beats to travel around the loop.')
   })
  })
 }
}
function food(){
 show('Where does fuel come from?','Trace a bite of bread. Chewing starts the journey. The stomach mixes it. The small intestine finishes breaking it down and lets glucose, a sugar, pass into the blood.','food','Choose the stops in order. Start where you chew.','Gold = food, then nutrients')
 const places=['Mouth','Stomach','Small intestine','Blood → liver']
 const hints=['Chewing makes smaller pieces. Food goes down a tube called the esophagus.','The stomach churns food. Where does glucose enter your blood?','Glucose crosses the wall of the small intestine. Where does the blood take it first?','The liver can store glucose or send it into circulation. Follow the gold dots to the leg.']
 let i=0
 for(const j of [2,1,3,0])btn(places[j],b=>{
  if(i!==j){msg.textContent=['Which part chews?','Which organ churns food?','Where do nutrients cross into the blood?','Where can glucose be stored?'][i];return}
  b.disabled=true;b.className='ok';b.textContent=(j+1)+' · '+places[j];msg.textContent=hints[i++]
  clearFlow()
  if(i<4)flow('foodway','#ea8d0e',4,3,false,[0,.62,.87][j],[.62,.87,1][j])
  else{flow('fuel','#f9af00',12,8);done()}
 })
}
function run(){
 show('Can you power a run?','Start with only one change. Watch what happens. Then get all three supplies to level 3. These are pretend levels for the game.','run','Your muscles need oxygen and fuel. The heart delivers both.','Pink = oxygen-rich blood · Gold = fuel')
 work.innerHTML=['Oxygen from lungs','Glucose from digestion','Blood flow from heart'].map((s,i)=>'<label>'+s+' · <output>1</output><input aria-label="'+s+'" type="range" min="1" max="3" value="1"></label>').join('')+'<b id="power"></b>'
 const sliders=[...work.querySelectorAll('input')]
 const runner=document.createElementNS('http://www.w3.org/2000/svg','g')
 runner.innerHTML='<rect x="331" y="345" width="144" height="149" rx="22" fill="#fff9e4"/><path stroke="#ff9953" stroke-width="5" stroke-linecap="round" d="M344 461H461"/><g id="athlete" stroke="#173747" stroke-width="9" stroke-linecap="round" fill="none"><circle cx="410" cy="370" r="11" fill="#ffb86b" stroke-width="3"/><path d="M406 388L396 419" stroke="#1f8478" stroke-width="18"/><path id="feet"/><path id="arms"/></g><text id="pace" x="403" y="484" font-size="18" font-weight="bold" text-anchor="middle" fill="#173747"></text>'
 $('#labels').append(runner)
 let pace=1
 draw=t=>{
  const angle=t*(2+pace),stride=Math.sin(angle)*(9+pace*5)
  $('#athlete').setAttribute('transform','translate(0 '+(-Math.abs(Math.sin(angle))*pace*1.7)+')')
  $('#feet').setAttribute('d',[1,-1].map(d=>'M396 419l'+(5+d*stride)+' 18 '+(-6+d*stride*.36)+' '+(18-Math.max(0,-d*stride*.65))).join(' '))
  $('#arms').setAttribute('d',[1,-1].map(d=>'M405 391l'+(-d*stride*.81)+' 12 13 -5').join(' '))
 }
 function sync(){
  const [o,f,h]=sliders.map(el=>{el.previousElementSibling.textContent=el.value;return +el.value})
  const n=Math.min(o,f,h);speed=.6+h*.36
  pace=n;$('#pace').textContent=['','Walk','Jog','Run'][n]
  clearFlow();flow('supply','#dd1744',o*3,6);flow('fuel','#e79808',f*3,8);flow('return','#483992',h*3,6)
  $('#power').textContent=['','Walking · ● ○ ○','Jogging · ● ● ○','Running · ● ● ●'][n]
  $('#muscle').style.fill=['','#cf6886','#e44b58','#ffad2a'][n]
  msg.textContent=n===3?'The team did it! Try turning down just one supply. What changes?':o===n?'Check the oxygen supply from the lungs.':f===n?'Oxygen is arriving. Is enough glucose available?':'Fuel and oxygen are available. Check how fast the heart delivers them.'
  next.hidden=n!==3
  if(n===3)ready('Explain the result →',()=>{
   next.hidden=true
   choice('Why did raising oxygen alone fail?',['Oxygen turns directly into food.','Muscles also need fuel and moving blood.'],1,'Which two other controls helped?','Muscles use oxygen to release energy from glucose. Blood delivers both.')
  })
 }
 sliders.forEach(s=>s.oninput=sync);sync()
}
function waste(){
 show('The trip back','Muscle cells make carbon dioxide as they release energy. Help this waste gas travel all the way out.','waste','Start at the working leg. Look for the pump that sends blood to the lungs.','Purple dots trace the return trip')
 let k=0
 const stops=['Leg muscle','Right heart','Lung air sacs','Outside air']
 for(const i of [1,3,0,2])btn(stops[i],b=>{
  if(k!==i){msg.textContent=['Where did the muscles make the gas?','Which pump receives blood from the leg?','Where can the gas leave the blood?','Now breathe out.'][k];return}
  b.className='ok';b.disabled=true;k++;clearFlow()
  if(i===0)flow('return','#59408b',6,4,false,0,.69)
  if(i===1)flow('return','#59408b',4,3,false,.69,1)
  if(i===2)highlight('lungs')
  if(i===3){air(true);animateBreath=true;done()}
  msg.textContent=['Blood picks up carbon dioxide from muscle cells.','The right heart pumps blood toward the lungs.','Carbon dioxide crosses into the air sacs. What happens when you exhale?','Out through the windpipe, then the nose or mouth. Blood stays in your vessels.'][i]
 })
}
function quiz(){
 show('Can you coach Ruby?','Use your experiments to explain how the parts work together.','quiz','Choose an explanation.','Follow both deliveries')
 blood();animateBreath=true
 const missing=pages.findIndex((_,i)=>i<7&&!complete.has(i))
 if(missing>=0){msg.textContent='Finish the '+names[missing]+' activity to collect more evidence.';ready('Go to '+names[missing],()=>go(missing));return}
 const qs=[
 ['How can the brain help air enter the lungs?',['It signals the diaphragm to pull down.','It sends air through a nerve.'],0,'Nerves carry messages. Which muscle moves?','The diaphragm makes more space for the lungs.'],
 ['Oxygen is in the lungs. How does it reach a toe?',['Air tubes go directly into toes.','Oxygen crosses into blood, which the heart pumps.'],1,'Look at the blood vessels going down the leg.','Air tubes end in the lungs. Blood makes the delivery.'],
 ['Which team helps supply glucose to a leg?',['Small intestine, liver, heart and blood vessels','Windpipe and lungs alone'],0,'Remember the bite of bread.','Nutrients enter blood through the small intestine.'],
 ['Where does carbon dioxide go after leaving the blood in the lungs?',['Into the stomach','Into the air sacs and out when you exhale'],1,'Follow the waste gas, not the blood.','You traced the whole trip!']]
 function task(i){
  next.hidden=true
  choice(...qs[i],()=>ready(i===3?'Earn my badge →':'Next clue →',()=>i<3?task(i+1):win()))
 }
 task(0)
}
function win(){
 complete.add(7);work.replaceChildren()
 show('★ Body Team Coach','Teach someone how breathing helps you run. Trace the path with your finger and explain what food adds.','finish','Try saying “My lungs … My heart … My small intestine … Together they help my muscles …”','8 missions complete')
 btn('Compare my explanation',()=>msg.textContent='My lungs pass oxygen into blood. My small intestine supplies nutrients. My heart pumps blood that delivers both to my muscles. Blood brings carbon dioxide back to my lungs.')
 btn('Visit Ruby’s Heart Lab',()=>location.href='../heart/index.html')
 ready('Play again',()=>{complete.clear();go(0)})
}
if(!document.currentScript.hasAttribute('data-guided'))go(location.hash==='#swap'?2:0)
requestAnimationFrame(frame)

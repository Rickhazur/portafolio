const pulseWords={"start":"Put a hand over your chest. Your heart sits between your lungs. It has two pumps, working side by side. Let's slow down one heartbeat.","fill":"First, the heart relaxes. Blood flows into both top rooms and down through open doors called valves. The bottom rooms fill.","top":"Next, both top rooms squeeze together. They push the last bit of blood into the bottom rooms.","push":"Now both bottom rooms squeeze together. The right side pumps blood to the lungs. The left side pumps blood to the body. Then the heart relaxes again.","sound":"Lub, dub! The first sound comes from valves closing as the bottom rooms start to squeeze. The second comes from the exit valves closing as those rooms relax.","body":"Follow one red blood cell. Ruby just delivered oxygen to a leg muscle. Now she travels up a vein toward the heart.","viens":"Ruby enters the right atrium. That's the top room on the blue side. The big vein that brought her from the lower body is called the inferior vena cava.","right":"The heart relaxes. Ruby passes through a one-way door, the tricuspid valve, into the right ventricle.","out":"Squeeze! The right ventricle pushes Ruby through the pulmonary valve into a pulmonary artery. She's on her way to a lung.","lung":"In tiny blood vessels in the lung, Ruby picks up oxygen from the air you breathed in. Carbon dioxide leaves the blood so you can breathe it out.","returns":"Ruby rides back in a pulmonary vein. This time she enters the left atrium, the upper room on the red side.","left":"During another filling phase, Ruby goes through the mitral valve into the left ventricle.","aorta":"Squeeze! The left ventricle pumps Ruby through the aortic valve into the aorta. This big artery branches into smaller arteries that go to your body.","deliver":"Oxygen leaves the blood in tiny vessels near the leg muscle. The muscle uses oxygen to help release energy. Ruby can make the trip again. It takes many heartbeats!"}
const beatFrames=[
 ['start','Where is your heart?','The child faces you. Their right side is on your left. The big picture is a close-up of the same heart.','Find the heart'],
 ['fill','1 · Relax and fill','Both sides fill together. Blue shows less oxygen. Real blood is always red.','Doors open ↓'],
 ['top','2 · Top rooms squeeze','The upper rooms are called atria. They finish filling the lower rooms, called ventricles.','Top → bottom'],
 ['push','3 · Bottom rooms squeeze','Both pumps work at once. Watch the blue path to the lungs and the red path to the leg.','Two exits at once'],
 ['sound','Lub-dub!','The heart fills again. One beat moves many blood cells. One cell needs many beats to travel all the way around.','One heartbeat']]
const tripFrames=[
 ['body','Start in the leg','Veins carry blood toward the heart. The blue path shows blood with less oxygen.','Leg muscle'],
 ['viens','Enter room 1','Right atrium • Blood arrives from the body.','Body → right atrium'],
 ['right','Down to room 2','Right ventricle • The door opens to let blood in.','Fill ↓'],
 ['out','Off to a lung','The door behind Ruby closes. Blood leaves through the pulmonary valve.','Pump → lung'],
 ['lung','Pick up oxygen','The O₂ bubble means Ruby is carrying oxygen. She stays inside a tiny blood vessel.','Lung capillaries'],
 ['returns','Enter room 3','Left atrium • Ruby is back at the heart, now carrying more oxygen.','Lung → left atrium'],
 ['left','Down to room 4','Left ventricle • The door opens. Ruby enters the strongest pumping room.','Fill ↓'],
 ['aorta','Out to the body','The aorta is the main road out to the body. Ruby takes a branch toward the leg.','Pump → body'],
 ['deliver','Back at the leg','Capillaries are tiny vessels where oxygen moves to the muscles. Trace the whole loop again.','Leg muscle']]
let beatSound
function thump(){
 if(!window.AudioContext)return
 beatSound??=new AudioContext()
 beatSound.resume()
 for(const [delay,freq] of [[0,82],[.38,105]]){
  const o=beatSound.createOscillator(),g=beatSound.createGain(),t=beatSound.currentTime+delay
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(45,t+.14)
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.35,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.16)
  o.connect(g).connect(beatSound.destination);o.start(t);o.stop(t+.17)
 }
}
function anatomy(){
 heart.setAttribute('hidden','');demo.hidden=false;$('#ruby').hidden=true
 demo.innerHTML=`<svg class="bodyMap" viewBox="0 0 470 430" role="img" aria-label="Front of a child. The heart lies between the lungs. A magnified heart shows four numbered chambers.">
 <rect width="470" height="430" rx="30" fill="#fffbef"/>
 <g stroke="#713d50" stroke-width="2.5" stroke-linejoin="round">
 <path fill="#cb8058" d="M120 79H159V98Q192 102 209 119L248 212Q254 231 238 236Q225 237 220 218L189 159 192 247 186 390 202 396Q209 409 191 410H159L141 271 121 410H81Q66 402 94 388L87 250 90 158 57 219Q49 240 34 232Q27 227 34 211L70 125Q76 107 120 98Z"/>
 <path fill="#6f60a9" d="M87 225H192L198 300 149 305 140 269 132 305 82 300Z"/>
 <path fill="#72dbce" d="M113 97Q139 119 166 97Q208 101 220 143L188 161 184 149 193 233H85L93 150 85 160 56 144Q72 103 113 97Z"/>
 <circle cx="139" cy="55" r="42" fill="#dc946c"/>
 <path fill="#39243b" d="M98 64Q78 27 105 22Q110 2 132 12Q153-3 171 17Q198 27 180 61L166 37Q145 50 114 38Z"/>
 <path d="M127 73Q139 84 151 73" fill="none" stroke-linecap="round"/>
 <path fill="#ff9395" d="M132 126Q104 116 99 175Q101 202 131 179Z M147 126Q177 115 181 176Q181 198 148 179Z"/>
 <path d="M139 107V132L115 152M139 132L165 152" fill="none" stroke="#fff4d3" stroke-width="7"/>
 <path fill="#cf354e" d="M95 316Q107 289 123 315L114 366Q97 378 95 316Z"/>
 </g>
 <g fill="#352440"><circle cx="122" cy="59" r="4"/><circle cx="156" cy="59" r="4"/></g>
 <g stroke="#935270" stroke-width="2" stroke-dasharray="5 5"><path d="M170 152L276 93M170 190L278 279"/></g>
 <g stroke-width="7" fill="none" stroke-linecap="round">
 <path id="vein" d="M103 342C86 240 119 260 139 158" stroke="#4943a7"/>
 <path id="pulm" d="M139 181Q91 195 110 151" stroke="#4943a7"/>
 <path id="return" d="M110 151Q126 124 160 158" stroke="#dc1746"/>
 <path id="artery" d="M160 181C185 132 193 209 166 236S119 282 115 342" stroke="#dc1746"/>
 </g>
 <g id="little"><path fill="#544bc2" d="M150 150C123 122 106 177 150 197Z"/><path fill="#df1746" d="M150 150C179 122 196 177 150 197Z"/><path d="M150 150V197M123 169H177" stroke="white" stroke-width="3"/></g>
 <g fill="#302343" font-size="17" font-weight="bold" text-anchor="middle">
 <text x="361" y="35">Heart close-up</text><text x="315" y="77">Right</text><text x="405" y="77">Left</text>
 <text x="310" y="310">To lungs</text><text x="406" y="310">To body</text>
 <text x="340" y="365" fill="#4943a7">Blue · less oxygen</text><text x="340" y="393" fill="#bb123c">Red · more oxygen</text>
 </g>
 <g id="zoom" stroke="#fff" stroke-width="4">
 <rect x="271" y="88" width="89" height="86" rx="24" fill="#6962cc"/>
 <path d="M271 177H360V274Q271 263 271 177" fill="#4542a0"/>
 <rect x="360" y="88" width="89" height="86" rx="24" fill="#f24868"/>
 <path d="M360 177H449Q449 263 360 274Z" fill="#be1643"/>
 </g>
 <g text-anchor="middle" font-size="23" font-weight="bold" fill="white"><text x="315" y="123">1</text><text x="320" y="214">2</text><text x="405" y="123">3</text><text x="400" y="214">4</text></g>
 <path id="doors" stroke="#ffca35" stroke-linecap="round" stroke-width="8" fill="none"/>
 <g id="moving"></g></svg>`
}
function viewPhase(state,selected){
 const shut=state==='push'
 $('#doors').setAttribute('d',shut?'M291 175H340M380 175H429':'M291 175L295 194M340 175L336 194M380 175L384 194M429 175L425 194')
 ;[...$('#zoom').children].forEach((el,i)=>{
  const active=selected===i||(state==='top'&&i%2===0)||(shut&&i%2===1)
  el.setAttribute('stroke',active?'#ffc627':'white')
  if(i===selected){el.setAttribute('stroke-width','8');el.style.filter='brightness(1.25)'}
  if(active&&!quiet)el.animate([{transform:'scale(1)'},{transform:'scale(.84)'},{transform:'scale(1)'}],{duration:950,iterations:2})
 })
 if(!quiet)$('#little').animate([{transform:'scale(1)'},{transform:'scale(.86)'},{transform:'scale(1)'}],{duration:900,iterations:2})
}

function follow(paths,cell=false,oxygen=false){
 cancelAnimationFrame(mark)
 const moving=$('#moving')
 moving.innerHTML=paths.map(p=>`<g><path d="${p[0]==='#'?$(p).getAttribute('d'):p}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 5"/><g>${cell?'<image href="ruby.svg" width="43" height="37" x="-21" y="-18"/>':'<circle r="8" fill="#ee2344" stroke="white" stroke-width="3"/>'}${oxygen?'<circle cx="18" cy="-13" r="13" fill="#b3f8fb" stroke="#167466"/><text x="18" y="-9" text-anchor="middle" font-size="13" font-weight="bold">O₂</text>':''}</g></g>`).join('')
 const start=performance.now()
 function frame(now){
  const t=quiet?1:Math.min(1,(now-start)/2000)
  for(const g of moving.children){
   const path=g.firstElementChild,p=path.getPointAtLength(t*path.getTotalLength())
   g.lastElementChild.setAttribute('transform','translate('+p.x+' '+p.y+') scale('+(cell&&p.y<210?.67:1)+')')
  }
  if(t<1)mark=requestAnimationFrame(frame)
 }
 frame(start)
}
function circulation(){
 const root=$('#moving')
 const paths=['M115 342H103'+$('#vein').getAttribute('d')+'L139 181'+$('#pulm').getAttribute('d'),$('#return').getAttribute('d')+'L160 181'+$('#artery').getAttribute('d'),'M304 82V231L300 280','M389 82V231L400 280']
 const dots=[]
 paths.forEach((d,i)=>{
  const ns='http://www.w3.org/2000/svg',p=document.createElementNS(ns,'path')
  p.setAttribute('d',d);p.setAttribute('fill','none');root.append(p)
  const length=p.getTotalLength(),n=i<2?11:4
  for(let j=0;j<n;j++){
   const dot=document.createElementNS(ns,'circle')
   dot.setAttribute('fill',i%2?'#ec154c':'#4333ae');dot.setAttribute('stroke','white');dot.setAttribute('stroke-width','2');dot.setAttribute('r',i<2?4.8:6)
   root.append(dot)
   dots.push(t=>{const a=p.getPointAtLength(length*((j/n+t/(i<2?6:3))%1));dot.setAttribute('cx',a.x);dot.setAttribute('cy',a.y)})
  }
 })
 let stopped=quiet,t=0,last=performance.now()
 const pause=btn(stopped?'▶ Play blood flow':'Ⅱ Pause blood flow',b=>{stopped=!stopped;b.textContent=stopped?'▶ Play blood flow':'Ⅱ Pause blood flow'})
 function update(now){
  if(!root.isConnected)return
  if(!stopped)t+=Math.min(60,now-last)/1000
  last=now;dots.forEach(fn=>fn(t))
  $('#little').style.transform='scale('+(1-.14*Math.max(0,Math.sin(t*5)))+')'
  mark=requestAnimationFrame(update)
 }
 update(last)
}
function bodyLesson(trip=false,i=0){
 anatomy()
 const sequence=trip?tripFrames:beatFrames
 const [key,title,tip,caption]=sequence[i]
 panel.replaceChildren();panel.className='';next.hidden=true
 $('#label').textContent=(trip?'RUBY’S TRIP':'ONE HEARTBEAT')+'  /  '+(i+1)+' OF '+sequence.length
 ask(title,pulseWords[key],caption,'pulse'+key)
 feedback.textContent=tip
 const state=['out','aorta'].includes(key)?'push':key
 viewPhase(state,trip?[null,0,1,1,null,2,3,3,null][i]:null)
 const paths=trip?[
 ['M103 342v1'],['#vein'],['M139 158V181'],['#pulm'],['M110 151v1'],['#return'],['M160 158V181'],['#artery'],['M115 342L103 342']
 ]:[
 [],['M315 134V185','M405 134V185','#vein','#return'],['M315 135V229','M405 135V229'],['M320 231L310 282','M400 231L410 282','#pulm','#artery'],[]
 ]
 const closeUp=[null,'M317 85V145','M317 145V232','M317 232L304 283',null,'M404 85V145','M404 145V232','M404 232L412 283',null]
 if(trip&&closeUp[i])paths[i].push(closeUp[i])
 if(!trip&&!i){
  cancelAnimationFrame(mark)
  $('#little').getAnimations().forEach(a=>a.cancel())
  ask('Follow the blood','The heart pumps blood to the lungs to pick up oxygen. Blood returns to the heart, which sends it to your muscles. Follow the moving dots back to the heart.','Purple = less oxygen · Red = more','circulate')
  feedback.textContent='Real blood is always red. The lungs add oxygen and remove carbon dioxide. The close-up shows the same heart.'
  circulation()
  btn('Explore the air sacs ↗',()=>location.href='../lungs/index.html#swap')
 }else follow(paths[i],trip,trip&&i>=4&&i<=7)
 $('#back').hidden=!trip&&!i
 $('#back').onclick=()=>i?bodyLesson(trip,i-1):go(2)
 if(i)btn('↻ Replay this step',()=>bodyLesson(trip,i))
 if(key==='sound')btn('♫ Hear a model heartbeat',thump)
 if(i<sequence.length-1)ready(trip?'Follow Ruby →':'Next phase →',()=>bodyLesson(trip,i+1))
 else if(trip)ready('Try the route myself →',()=>route(true))
 else{
  btn('Which side pumps first?',()=>{
   panel.replaceChildren()
   feedback.textContent='When the lower chambers squeeze, which side goes first?'
   for(const a of ['Right side','Left side','Both squeeze together'])btn(a,()=>{
    if(a!=='Both squeeze together'){feedback.textContent='Watch both lower rooms in step 4. They squeeze at the same time.';return}
    feedback.textContent='Yes! One pump sends blood to the lungs while the other sends blood to the body.'
    finished.add(0);ready('Explore the four rooms →',()=>go(1))
    btn('Follow one blood cell',()=>go(3))
   })
  }).textContent='Check my idea →'
 }
}


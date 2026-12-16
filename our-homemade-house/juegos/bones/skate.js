const $=s=>document.querySelector(s)
const speech={"hello":"Can you help Meechee build a skater? Tap a glowing dot. Discover how eight body parts work together.","skull":"Skull. Feel your forehead. Hard, curved bones surround your brain and help protect it from bumps.","ribs":"Rib cage. Take a slow breath. These curved bones protect your heart and lungs while your chest expands.","spine":"Spine. Small bones stacked together support your back. They protect the spinal cord and let you bend.","pelvis":"Pelvis. This strong ring connects your spine to your legs. It passes your weight to your thighs.","arm":"Humerus. This upper arm bone connects your shoulder to your elbow. Muscles pull on bones to move your arm.","elbow":"Elbow. This joint bends like a hinge. A muscle pulls your forearm toward your shoulder.","leg":"Femur. Your thigh bone connects your hip to your knee. It carries your weight when you stand.","knee":"Knee. This joint lets your leg bend and straighten. Watch how bending the knees lowers the skater.","build":"Time to build! Read the clue. Pick a part and drag it to its spot, or tap the part and then its spot.","move":"Can your skater duck under the bar? Bend the knees and watch the hips move down. Then try it with stiff knees.","test":"Use your evidence. Choose a claim, then pick the observation that supports it.","badge":"You earned the Bone Engineer badge! Show someone how a joint works. What did you see that proves it?"}
const ids=['skull','ribs','spine','pelvis','arm','elbow','leg','knee']
const titles=['Skull','Rib cage','Spine','Pelvis','Humerus','Elbow','Femur','Knee']
const clues=['I surround the brain like a hard helmet.','I curve around the heart and lungs.','My stacked bones protect the spinal cord.','I form a ring between the backbone and the legs.','I reach from the shoulder to the elbow.','I am the hinge in your arm.','I am the long bone in your thigh.','I bend between the thigh and the shin.']
const spots=[[220,74,311,54],[250,180,349,157],[220,224,92,215],[246,265,342,263],[151,165,86,132],[130,206,57,267],[266,323,360,337],[165,365,79,367]]
const tray=$('#tray'),msg=$('#msg'),go=$('#go'),voice=$('#voice'),model=$('#model'),dots=$('#dots')
const seen=new Set(),placed=new Set(),tested=new Set()
const player=new Audio()
let mode=0,active=-1,picked=-1,clip='hello',talk=false,knee=0,elbow=0,organs=false,locked=false,index=0,proof=0,raf=0
const order=[6,0,4,2,7,1,5,3]
function play(){
 player.src='audio/skate'+clip+'.mp3'
 player.play().catch(e=>{if(e.name!=='AbortError')voice.textContent='Retry audio'})
}
function cue(id){player.pause();clip=id;voice.textContent='▶ Listen';if(talk)play()}
voice.onclick=()=>{if(player.paused){talk=true;play()}else{talk=false;player.pause()}}
player.onplaying=()=>voice.textContent='Ⅱ Pause'
player.onended=()=>voice.textContent='▶ Replay'
function button(parent,title,fn){
 const b=document.createElement('button');b.textContent=title;b.onclick=fn;parent.append(b);return b
}
const path=(d,fill,stroke='#704a48',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const oval=(x,y,w,h,c,s='none')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="2"/>`
const B='url(#bone)',ink='#193550'
function bone(x,y,X,Y,w=10){
 const length=Math.hypot(X-x,Y-y)
 return `<g transform="translate(${x} ${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI-90}) scale(${w/10} ${length/100})">`+path('M-6 12C-25 0-5-13 0-5C12-14 21 5 6 12L6 88C22 103 6 112 0 104C-13 114-20 95-6 88Z',B)+'</g>'
}
function piece(i,content){
 const dim=mode===1&&!placed.has(i)
 return `<g data-bone="${i}" style="cursor:pointer;opacity:${dim?(memory?0:.16):1}">${content}</g>`
}
function face(side){
 return piece(0,path('M-39 3Q-45-39 0-41Q45-39 39 3Q39 20 23 24L20 33Q0 46-20 33L-23 24Q-39 20-39 3Z',B)+
 [-1,1].map(d=>oval(side?17+d*12:d*17,3,side?8:10,12,ink)+oval((side?17+d*12:d*17)-3,-1,3,3,'white')+oval(d*28,17,6,3,'#ffb69e')).join('')+
 path('M-9 24Q0 31 10 24','none',ink,3)+path('M-3 16L0 12L3 16Z',ink,ink)+
 path('M-46-8Q-48-54 0-54Q46-54 46-8Q0-21-46-8Z','url(#shell)',ink,3)+
 path('M-47-9Q0-23 47-9','none',ink,6)+path('M-27-31Q-19-42-8-42','none','#ffc6a4',5)+
 path('M9-48L13-37L25-36L15-29L18-19L9-25L0-19L3-30L-5-36L5-37Z','#ffed87','none'))
}
function body(){
 const side=mode===2, bend=side?knee:0, a=bend*.97, b=bend*.62
 const hipX=220+96*Math.sin(b)-96*Math.sin(a),hipY=455-96*Math.cos(a)-96*Math.cos(b)
 const tilt=bend*22
 let legs='',arms='',center=''
 for(const d of [-1,1]){
  const x=side?hipX+d*7:220+d*35,y=side?hipY:271
  const k=side?x+96*Math.sin(a):220+55*d,l=side?y+96*Math.cos(a):365
  const toe=side?220+7*d:220+68*d
  legs+=piece(6,bone(x,y,k,l,13))+bone(k-5,l+10,toe-5,449,8)+bone(k+6,l+10,toe+6,449,5)+piece(7,oval(k,l,13,12,B,'#714e45'))+
  `<g transform="translate(${toe} 452) scale(${side?1:d} 1)">`+path('M-15-6H12L19 1Q41 0 37 13H-15Z','#2876a1',ink,3)+path('M-14 12H36','none','white',4)+'</g>'
  const sx=side?d*6:d*59,ex=side?38:d*90,ey=side?-63:-57
  arms+=piece(4,bone(sx,-126,ex,ey,10))
  const ang=side?-65:d===1?-elbow*125:0
  arms+=`<g transform="translate(${ex} ${ey}) rotate(${ang})">`+bone(-4,6,d*22-4,72,5)+bone(5,6,d*22+5,72,5)+oval(d*22,82,11,13,B,'#764d49')+
  [-7,0,7].map(z=>path(`M${d*22+z} 89v10`,'none','#fff4d7',5)).join('')+'</g>'+piece(5,oval(ex,ey,11,11,B,'#764d49'))
 }
 center+=piece(2,Array.from({length:15},(_,i)=>oval(0,-147+i*10,10,6,B,'#875e50')).join(''))
 center+=piece(3,path('M0-6Q-60-36-42 4L-16 26Q0 17 16 26L42 4Q60-36 0-6Z',B)+oval(-17,9,8,7,'#659e9c')+oval(17,9,8,7,'#659e9c'))
 let cage=''
 for(const d of [-1,1]){
  cage+=bone(0,-123,d*54,-128,7)
  for(let i=0;i<5;i++){
   const y=-112+i*13,r=d*(43+Math.sin(i*.8)*10)
   const arc=`M0 ${y} Q${r} ${y-18} ${r} ${y+10} Q${r} ${y+17} ${6*d} ${y+6}`
   cage+=path(arc,'none','#855d51',10)+path(arc,'none','#fff0c8',7)
  }
 }
 center+=piece(1,cage+bone(0,-115,0,-68,6))
 if(organs)center+=path('M-5-108Q-39-120-40-70Q-35-50-6-72Z M5-108Q39-120 40-70Q35-50 6-72Z','#f39b91dd','#943e4c')+path('M5-90C-12-109-28-84 6-62C33-86 17-103 5-90Z','#df3e5f','#952a41')
 const torso=`<g transform="translate(${side?hipX:220} ${side?hipY:263}) rotate(${tilt})"><g transform="scale(${side?.66:1} 1)">`+center+'</g>'+arms+`<g transform="translate(0 -183) rotate(${-tilt*.75})">`+face(side)+'</g></g>'
 const board=path('M82 457Q91 469 109 469H331Q349 469 358 457','none',ink,11)+path('M82 454Q91 466 109 466H331Q349 466 358 454','none','#ffbf38',6)+[130,310].map(x=>oval(x,479,11,11,ink)+oval(x,479,5,5,'#ff937a')).join('')
 const bar=side?path('M4 82H436','none','url(#stripe)',15):''
 model.innerHTML=bar+board+legs+torso
 for(const g of model.querySelectorAll('[data-bone]'))if(+g.dataset.bone===active)g.querySelectorAll('path,ellipse').forEach(el=>{if(el.getAttribute('fill')===B)el.setAttribute('fill','#ffdc54');if(el.getAttribute('stroke')==='#fff0c8')el.setAttribute('stroke','#ffdc54')})
 if(mode<2)model.insertAdjacentHTML('beforeend',spots.map(([x,y,u,v],i)=>path(`M${x} ${y}L${u} ${v}`,'none',active===i?'#fff4a0':'#255b72',2)+oval(x,y,4,4,'#fff',ink)).join(''))
}
let memory=false,rounds=0,action=0,answering=false
const jobs=['Shields the brain','Guards the heart and lungs','Supports the back and protects the spinal cord','Transfers weight to the legs','Acts as an upper arm lever','Lets the forearm bend','Carries weight through the thigh','Lets the leg bend']
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function animate(fn,ms=750){
 cancelAnimationFrame(raf)
 const t=performance.now()
 function frame(now){
  const f=reduce?1:Math.min(1,(now-t)/ms)
  fn(f)
  if(f<1)raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}
function locate(){
 const svg=$('svg'),ctm=svg.getScreenCTM(),box=dots.getBoundingClientRect()
 if(!ctm)return
 ;[...dots.children].forEach((b,i)=>{
  const [,,x,y]=spots[i],p=new DOMPoint(x,y).matrixTransform(ctm)
  b.style.left=p.x-box.left+'px';b.style.top=p.y-box.top+'px'
  b.className='dot'+((mode?placed:seen).has(i)?' hit':'')+(active===i?' focus':'')
  b.textContent=(mode?placed:seen).has(i)?'✓':String(i+1)
 })
}
new ResizeObserver(locate).observe($('#scene'))
function dotsOn(){
 dots.replaceChildren()
 spots.forEach((_,i)=>{
  const b=button(dots,'',()=>target(i))
  b.setAttribute('aria-label',mode?'Position '+(i+1):titles[i])
 })
 locate()
}
function target(i){
 if(!mode)return explore(i)
 if(mode!==1||answering)return
 cancelAnimationFrame(raf);elbow=0
 if(picked<0){
  if(placed.delete(i)){refresh();msg.textContent=titles[i]+' removed. Put it back to restore its job.'}
  else msg.textContent='Pick a part first. '+clues[i]
  return
 }
 if(i!==picked){
  msg.textContent='Try again. '+clues[picked]
  dots.children[i].animate([{marginLeft:'-6px'},{marginLeft:'6px'},{marginLeft:'0'}],220)
  return
 }
 placed.add(i);active=i;picked=-1;answering=true
 body();locate();pop(i)
 $('#copy').textContent='What is the job of the '+titles[i].toLowerCase()+'?'
 tray.replaceChildren();tray.className='single';go.hidden=true
 msg.textContent='Use the shape and location as clues.'
 const opts=[i,(i+2)%8,(i+5)%8].sort(()=>Math.random()-.5)
 for(const n of opts)button(tray,jobs[n],()=>{
  if(n!==i){msg.textContent=clues[i];return}
  answering=false;refresh();explore(i,true)
 })
}
function pop(i){
 for(const g of model.querySelectorAll('[data-bone="'+i+'"]')){
  g.style.transformBox='fill-box';g.style.transformOrigin='center'
  g.animate([{transform:'scale(.45)',opacity:.2},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:reduce?0:480})
 }
}
model.onclick=e=>{
 const piece=e.target.closest('[data-bone]')
 if(piece&&mode<2)target(Number(piece.dataset.bone))
}
function explore(i,building=false){
 cancelAnimationFrame(raf)
 active=i;seen.add(i);organs=i===1;elbow=0
 msg.textContent=speech[ids[i]];cue(ids[i])
 if(!building){
  $('#copy').textContent=clues[i]
  ;[...tray.children].forEach((b,n)=>b.className=n===i?'selected':seen.has(n)?'ok':'')
  $('#progress').textContent=seen.size+' / 8 discovered'
 }
 body();locate()
 if([4,5].includes(i))animate(f=>{elbow=Math.sin(f*Math.PI);body()},1400)
 else pop(i)
}
function setGo(text,fn){go.hidden=false;go.textContent=text;go.onclick=fn}
function setup(n,title,copy,id){
 if(answering)placed.delete(active)
 cancelAnimationFrame(raf);mode=n;active=picked=-1;answering=false;elbow=knee=0;organs=false
 $('h1').textContent=title;$('#copy').textContent=copy;$('#progress').textContent=''
 $('#tag').textContent='GRADE 4  /  '+['DISCOVER','WORKSHOP','MOTION LAB','EVIDENCE'][n]
 tray.replaceChildren();tray.className='';dots.replaceChildren();$('#tools').replaceChildren();go.hidden=true
 $('nav').replaceChildren()
 ;['Explore','Build','Move','Prove it'].forEach((name,i)=>{
  const b=button($('nav'),name,()=>[intro,build,move,prove][i]())
  b.className=n===i?'on':''
 })
 body();cue(id)
}
function intro(){
 setup(0,'Build a skater!','Tap the dots to discover the bones and joints that help a skater move and stay safe.','hello')
 msg.textContent='I’m Michi! Can you find the part that protects your brain?'
 dotsOn()
 titles.forEach((t,i)=>button(tray,(i+1)+' · '+t,()=>explore(i)))
 $('#progress').textContent=seen.size+' / 8 discovered'
 setGo('Start building →',build)
 button($('#tools'),'Wave 👋',()=>animate(f=>{elbow=Math.sin(f*Math.PI);body()},1200))
 button($('#tools'),'Heart & lungs',()=>{organs=!organs;body()})
}
function pick(i){
 picked=i;active=-1;organs=false;body();locate()
 ;[...tray.children].forEach(b=>b.className=+b.dataset.n===i?'selected':'')
 msg.textContent=titles[i]+' selected. Tap a spot on the skater.'
}
function drag(b,i){
 b.style.touchAction='none'
 b.onpointerdown=e=>{
  if(e.button!==0)return
  const x=e.clientX,y=e.clientY
  let ghost=null
  b.setPointerCapture(e.pointerId)
  b.onpointermove=m=>{
   if(!ghost&&Math.hypot(m.clientX-x,m.clientY-y)>8){
    pick(i);ghost=document.createElement('div');ghost.className='drag';ghost.textContent=titles[i];document.body.append(ghost)
   }
   if(ghost){ghost.style.left=m.clientX+'px';ghost.style.top=m.clientY+'px'}
  }
  b.onpointerup=m=>{
   b.onpointermove=null
   if(!ghost)return
   ghost.remove();b.onclick=()=>{};setTimeout(()=>b.onclick=()=>pick(i),100)
   const hit=document.elementFromPoint(m.clientX,m.clientY)?.closest('.dot,[data-bone]')
   if(hit)target(hit.classList.contains('dot')?[...dots.children].indexOf(hit):+hit.dataset.bone)
   else{
    const p=new DOMPoint(m.clientX,m.clientY).matrixTransform($('svg').getScreenCTM().inverse())
    const ds=spots.map(([x,y])=>Math.hypot(x-p.x,y-p.y))
    if(Math.min(...ds)<55)target(ds.indexOf(Math.min(...ds)))
   }
  }
  b.onpointercancel=()=>{ghost?.remove();b.onpointermove=null}
 }
}
function refresh(){
 cancelAnimationFrame(raf);elbow=0
 picked=active=-1;organs=false;tray.replaceChildren();tray.className='';go.hidden=true
 const todo=order.filter(n=>!placed.has(n))
 $('#progress').textContent=placed.size+' / 8 fitted'
 $('#copy').textContent=todo.length?(memory?'Find this part from memory. '+clues[todo[0]]:'Drag a piece to a numbered dot, or tap a piece and then a dot.'):'Try removing a part by tapping its check mark. Can you put it back?'
 for(const i of todo){
  const b=button(tray,titles[i],()=>{if(memory&&i!==todo[0]){msg.textContent='That is the '+titles[i]+'. '+jobs[i]+'. Try the clue again.';return}pick(i)})
  b.dataset.n=i
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
  icon.setAttribute('viewBox','0 0 100 100');icon.setAttribute('aria-hidden','true')
  icon.style.cssText='width:32px;height:32px;display:inline-block;vertical-align:middle;margin-right:5px;pointer-events:none'
  icon.innerHTML=[`<g transform="translate(50 55)">${face(false)}</g>`,[20,39,58,77].map(y=>path('M10 '+(y+12)+'Q10 '+(y-12)+' 50 '+y+'Q90 '+(y-12)+' 90 '+(y+12),'none','#aa6d41',8)).join(''),Array.from({length:6},(_,n)=>oval(50+6*Math.sin(n),12+15*n,18,7,B,ink)).join(''),path('M50 35Q-8 0 8 47L37 78H63L92 47Q108 0 50 35Z',B,ink,4),bone(28,16,72,84,14),bone(25,10,30,65)+bone(30,65,92,46)+oval(30,65,12,12,'#ff8269',ink),bone(33,15,62,84,18)+oval(24,13,12,11,B,ink),bone(20,12,68,47)+bone(68,47,38,91)+oval(68,47,12,12,'#ff8269',ink)][i]
  if(i===0)icon.querySelector('[data-bone]').style.opacity=1
  b.prepend(icon)
  if(!memory||i===todo[0])drag(b,i)
 }
 if(!todo.length){
  rounds=Math.max(rounds,memory?2:1)
  setGo('Test the skater →',move)
  button(tray,'Rebuild from memory',()=>restart(true))
 }
 body();locate()
}
function restart(hard){
 memory=hard;placed.clear();build()
}
function build(){
 setup(1,memory?'Build from memory':'Piece it together','','build')
 dotsOn();refresh()
 msg.textContent='Tap a fitted part to take it out. Match each part with its job.'
 button($('#tools'),'Start over',()=>restart(false))
 button($('#tools'),memory?'Show outlines':'Hide outlines',()=>{memory=!memory;build()})
}
function move(){
 setup(2,'Duck under the bar','What will happen if the knees stay straight? Test both settings.','move')
 tray.className='single'
 tray.innerHTML='<label for="slider">Bend the knees</label><input id="slider" type="range" min="0" max="100" value="0">'
 msg.textContent='Slide all the way to the right. Watch the top of the helmet.'
 const slider=$('#slider')
 function test(){
  knee=locked?0:slider.value/100;body()
  if(locked)tested.add('locked')
  if(knee>.94)tested.add('duck')
  msg.textContent=locked?'Locked knees keep the helmet above the line. Unlock them to try again.':knee>.94?'Clear! The hips and helmet dropped. The bones stayed the same length.':'Bend a little more. Can the helmet fit below the stripe?'
  $('#progress').textContent=tested.size+' / 2 tests'
  if(tested.size===2)setGo('Use your evidence →',prove)
 }
 locked=false
 const lock=button(tray,'Lock knees',()=>{cancelAnimationFrame(raf);locked=!locked;slider.disabled=locked;lock.textContent=locked?'Unlock knees':'Lock knees';test()})
 slider.oninput=()=>{cancelAnimationFrame(raf);test()}
 button($('#tools'),'Try a crouch',()=>{if(!locked)animate(f=>{slider.value=Math.round(100*f);test()},950);else test()})
}

function prove(){
 setup(3,'What did you see?','Which claim can you support with your test?','test')
 tray.className='single'
 if(placed.size<8||tested.size<2){
  msg.textContent='Collect your evidence first. Finish the build, then try locked and bent knees.'
  setGo(placed.size<8?'Finish building':'Test both settings',placed.size<8?build:move)
  return
 }
 msg.textContent='Scientists use observations to back up a claim.'
 button(tray,'The thigh bones got shorter.',()=>msg.textContent='Watch the thigh bone again. Did its length change?')
 button(tray,'Bending the knees lowered the skater.',()=>{
  tray.replaceChildren();$('#copy').textContent='Which observation supports that claim?'
  button(tray,'The helmet cleared the bar only with bent knees.',()=>{
   setup(3,'Bone Engineer!','You matched eight parts with their jobs and tested how a joint works.','badge')
   msg.textContent='Tell someone why a skater needs both strong bones and moving joints. Try “I noticed … so I think …”'
   $('#progress').textContent='★ Badge earned'
   button(tray,'Play again',()=>restart(false))
   setGo('Rebuild from memory →',()=>restart(true))
   animate(f=>{elbow=Math.sin(f*Math.PI);body()},1400)
  })
  button(tray,'The skull surrounds the brain.',()=>msg.textContent='True! Now choose the observation about height.')
 })
}
intro()


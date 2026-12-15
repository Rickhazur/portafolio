const $=s=>document.querySelector(s)
const work=$('#work'),next=$('#next'),note=$('#note'),visual=$('#visual'),sound=$('#sound')
let step=0, phase='intro', clip='',auto=false, diagram
const audio=new Audio()
const complete=new Set()
try{for(const n of JSON.parse(localStorage.boneLab1||'[]'))complete.add(n)}catch{}
const names=['Lab','1','2','3','4','5','6','7','8','9','10','Arm','★']
const views=[
 [0,0,436,842],[120,0,165,143],[108,0,194,170],[80,80,245,321],[76,110,255,210],[66,90,270,168],[225,108,200,341],[306,378,130,142],[88,288,232,164],[80,350,260,464],[65,740,280,102]
]
const highlights=['','Skull','Mandible','Vertebrae|Sacrum|Coccyx','Sternum|Manubrium','Clavicle|Scapula','Humerus|Radius|Ulna','HandLeft|HandRight','Pelvic Girdle','Tibia|Fibula|Femur|Patella','Foot']
const tasks=[
 [],
 ['Mandible','Cranium'],[],['Cervical','Thoracic','Lumbar','Sacrum','Coccyx'],['Sternum','Manubrium'],['Clavicle','Scapula'],['Humerus','Radius','Ulna'],['Carpals','Metacarpals','Phalanges'],['Pelvic Girdle','Sacrum'],['Femur','Patella','Tibia','Fibula'],['Tarsals','Metatarsals','Phalanges']
]
const explain={
 Thoracic:'Twelve vertebrae anchor the ribs along the upper back.',Coccyx:'The small tailbone below your sacrum anchors muscles that support organs inside the pelvis.',
 Mandible:'Your lower jaw works as a lever to bite and chew.',Cranium:'The braincase encloses the brain. The tiny hearing bones are deeper inside the temporal bones, hidden from this view.',
 Cervical:'Seven neck bones support your head. The first two let you nod and turn.',Lumbar:'Five thick bones carry weight in the lower back.',Sacrum:'This triangular bone links your spine to both hips.',
 Sternum:'The breastbone sits in front of the heart. Cartilage attaches ribs to it.',Manubrium:'The upper part of the sternum connects to your collarbones.',
 Clavicle:'The collarbone braces the shoulder.',Scapula:'The shoulder blade has a shallow socket so your arm can swing in many directions.',
 Humerus:'The upper arm bone connects shoulder and elbow.',Radius:'This forearm bone turns with your thumb.',Ulna:'This bone makes the bony tip of the elbow.',
 Carpals:'Eight small bones in each wrist allow movement in several directions.',Metacarpals:'Five bones form the palm of each hand.',Phalanges:'The finger and toe bones bend at joints. Thumbs and big toes have two each. The others have three.',
 'Pelvic Girdle':'Your two hip bones form the sides of a strong ring. The round tops of the thigh bones fit into the sockets.',
 Femur:'The thigh bone is the longest bone in the body.',Patella:'The kneecap improves the pull of the thigh muscles.',Tibia:'The large shin bone carries most of the load.',Fibula:'The thin outer bone helps steady the ankle.',
 Tarsals:'Seven bones per foot form the ankle area, heel and part of the arch.',Metatarsals:'Five long bones in each foot carry weight toward the toes.'
}
function btn(label,fn,place=work){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>fn(b);place.append(b);return b
}
function speak(){
 if(!clip)return
 audio.src='audio/'+clip+'.mp3'
 audio.play().catch(e=>{if(e.name!=='AbortError')sound.textContent='Retry audio'})
}
audio.onplaying=()=>sound.textContent='Ⅱ Pause'
audio.onpause=audio.onended=()=>sound.textContent='▶ Listen'
sound.onclick=()=>{if(audio.paused){auto=true;speak()}else{auto=false;audio.pause()}}
function track(id){
 audio.pause();clip=id;sound.hidden=!clip
 sound.textContent='▶ Listen'
 if(auto&&clip)speak()
}
function draw(region,match=highlights[region]){
 if(!diagram)return
 if(!visual.contains(diagram))visual.replaceChildren(diagram)
 diagram.setAttribute('viewBox',views[region].join(' '))
 diagram.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'))
 if(match)for(const g of diagram.querySelectorAll('[id]')){
  const key=g.getAttribute('inkscape:label')||g.id
  if(new RegExp('^('+match+')').test(key))g.classList.add('lit')
 }
}
function show(title,story,pin,voice){
 $('#tag').textContent=step===0?'BONE DETECTIVES   /   GRADE 4':step<=10?'MISSION '+step+' OF 10   •   '+regions[step-1].length+' BONES':step===11?'EXPERIMENT':'EVIDENCE CHECK'
 $('#pin').textContent=pin
 $('h1').textContent=title;$('#story').textContent=story
 work.replaceChildren();note.textContent='';next.hidden=true
 $('#mascot').hidden=!(step===0&&phase==='intro'||phase==='win')
 $('nav').replaceChildren()
 names.forEach((n,i)=>{
  const b=btn(n,()=>load(i),$('nav'));b.className=step===i?'now':complete.has(i)?'done':''
  b.title=lessons[i][0];b.setAttribute('aria-label',b.title+(complete.has(i)?' completed':''))
 })
 $('#back').hidden=step===0&&phase==='intro'
 track(voice);window.scrollTo(0,0)
}
function advance(label,fn){next.textContent=label;next.hidden=false;next.onclick=fn}
$('#back').onclick=()=>load(phase==='intro'?Math.max(0,step-1):step)
function load(n){
 step=n;phase='intro'
 const [t,s]=lessons[n]
 show(t,s,n===0?'Human skeleton':n===11?'Elbow joint':n===12?'Braincase':t,n===0?'start':n===12?'last':'intro'+n)
 if(n===11)return motion()
 draw(n===12?1:n)
 if(!n){
  note.textContent='Your challenge: explore a living bone, map 10 body regions and move a model arm. Tap Listen for narration.'
  advance('Open a bone →',inside)
 }else if(n<=10){
  btn('Explore '+regions[n-1].length+' bones ↗',()=>openAtlas(n))
  advance('Explore the model →',step===2?earLab:guide)
 }else advance('Make my claim →',quiz)
}
function earLab(){
 phase='ear'
 show('Pass the sound','A sound shakes your eardrum. The hammer touches it. The anvil connects the hammer to the stirrup. The stirrup touches the inner ear. Tap the bones in order to send the sound through.','Middle ear • enlarged','')
 visual.innerHTML=`<svg viewBox="0 0 360 280" role="img" aria-label="Middle ear model from eardrum to inner ear">
 <g fill="#e8be86" stroke="#ffedba" stroke-width="4" stroke-linejoin="round">
 <ellipse cx="60" cy="154" rx="10" ry="61" transform="rotate(-14 60 154)" fill="#92e0df"/>
 <path id="ear0" d="M67 194L74 100C47 77 82 43 109 70Q122 103 92 104L77 195Z"/>
 <path id="ear1" d="M112 77Q122 53 155 67L190 60L157 84L186 155L176 161L134 96L116 99Z"/>
 <path id="ear2" fill-rule="evenodd" d="M184 152L232 126V189L184 162ZM199 157L223 174V140Z"/>
 <path d="M246 127Q326 66 326 149T271 184Q239 139 285 128T293 163" stroke="#78e7d9" stroke-width="13" fill="none"/></g>
 <g fill="white" font-size="14" text-anchor="middle"><text x="51" y="234">Eardrum</text><text x="81" y="46">Hammer</text><text x="160" y="40">Anvil</text><text x="207" y="214">Stirrup</text><text x="301" y="234">Inner ear</text></g></svg>`
 let index=0
 for(const n of [1,2,0])btn(['Malleus · hammer','Incus · anvil','Stapes · stirrup'][n],b=>{
  if(index!==n){note.textContent='Look for the bone next to '+['the eardrum.','the hammer.','the inner ear.'][index];return}
  $('#ear'+n).style.fill='#4df9db';b.className='right';b.disabled=true;index++
  note.textContent=['The hammer moves the anvil.','The anvil moves the stirrup.','The stirrup moves fluid in the inner ear. Six tiny bones in two ears help you hear. The seventh bone in this group is the hyoid in your throat.'][n]
  if(index===3)advance('Test my hearing clues →',quiz)
 })
}
function guide(){
 phase='guide'
 const order=tasks[step],seen=new Set()
 show('Meet the bones','Tap each name. Point to the glowing part and tell Michi what it does.',lessons[step][0],'')
 function focus(name,b){
  draw(step,name)
  $('#pin').textContent=name
  note.textContent=explain[name]
  seen.add(name)
  b.textContent='✓ '+name
  for(const el of work.children)el.className=el===b?'right':''
  if(seen.size===order.length)advance('Hide the labels →',scan)
 }
 for(const name of order)btn(name,b=>focus(name,b))
 work.firstChild.click()
}
function scan(){
 phase='scan'
 const order=tasks[step].slice().reverse()
 show('Name the glowing area', 'Which name matches the turquoise area? Use its location to decide.', 'Bone scanner','')
 draw(step,order[0])
 const found=new Set()
 for(const name of [...new Set([...order,step===1?"Clavicle":"Femur","Sternum","Tibia"])].sort())btn(name,b=>{
  if(found.has(name))return
  if(name!==order[found.size]){note.textContent='Hint: '+explain[order[found.size]];return}
  draw(step,name);found.add(name);b.className='right';b.textContent='✓ '+name
  note.textContent=explain[name]
  $('#pin').textContent=name
  $('h1').textContent='You found it!'
  for(const b of work.children)b.disabled=true
  if(found.size<order.length)advance('Scan next →',()=>{
    next.hidden=true;note.textContent='';$('#pin').textContent='Bone scanner'
    $('h1').textContent='Name the glowing area'
    draw(step,order[found.size])
    for(const b of work.children)b.disabled=b.className==='right'
  })
  if(found.size===order.length)advance('Test my thinking →',quiz)
 })
}
function quiz(){
 phase='quiz'
 const [t,s,q,a,b,c,why]=lessons[step]
 show(q,'Choose the best explanation.',t,'quiz'+step)
 const opts=[a,b,c],off=(step*2+1)%3
 for(let j=0;j<3;j++){
  const answer=opts[(j+off)%3]
  btn(answer,el=>{
   if(answer!==a){note.textContent='Look again. '+(step===0?'The center contains soft tissue that makes blood.':s);el.disabled=true;el.style.opacity=.52;return}
   for(const x of work.children)x.disabled=true
   el.className='right';note.textContent='✓ '+why;track('why'+step)
   complete.add(step)
   try{localStorage.boneLab1=JSON.stringify([...complete])}catch{}
   advance(step===12?'Review my case →':'Next mission →',()=>step===12?win():load(step+1))
  })
 }
}
function win(){
 phase='win'
 const missing=lessons.findIndex((_,i)=>!complete.has(i))
 if(missing>=0){
  show('Keep investigating!',complete.size+' of 13 challenges solved. Finish the remaining missions for your badge.','Case file','')
  advance('Find my next challenge →',()=>load(missing));return
 }
 show('Bone Detective!','Teach Michi. Pick a bone, describe its shape, and explain how it helps you move or stay safe.','★ 13 / 13','finish')
 draw(0)
 btn('Show a sample explanation',()=>note.textContent='The curved skull forms a hard case around the brain. It helps shield the brain from bumps so the brain can keep controlling the body.')
 advance('Practice again →',()=>{complete.clear();try{localStorage.removeItem('boneLab1')}catch{}load(0)})
}
function arm(){
 return `<svg viewBox="0 0 330 300" role="img" aria-label="Side view of a model arm bending at the elbow"><g stroke-linecap="round" fill="none">
 <path d="M102 54V218" stroke="#c4eff7" stroke-width="19"/>
 <g id="forearm" stroke="#c4eff7"><path d="M102 211H254M102 224H254" stroke-width="8"/><path d="M258 218h30" stroke-width="19"/></g>
 <path id="muscle" stroke="#ff8785" stroke-width="15"/>
 <circle cx="102" cy="218" r="13" fill="#ffdc6f"/>
 </g><g fill="white" font-family="sans-serif" font-size="15"><text x="12" y="224">Elbow →</text><text x="88" y="28">Shoulder</text><text x="136" y="279" fill="#ffaba6">Pink = pulling muscle</text></g></svg>`
}

function motion(){
 visual.innerHTML=arm()
 work.innerHTML='<label for="pull">Shorten the pink muscle</label><input id="pull" type="range" min="0" max="100" value="0"><output>Raise the hand, then lower it.</output>'
 let up=false
 $('#pull').oninput=e=>{
  const v=Number(e.target.value),a=v*Math.PI/180
  $('#forearm').setAttribute('transform','rotate('+(-v)+' 102 218)')
  $('#muscle').setAttribute('d','M112 60L'+(102+42*Math.cos(a))+' '+(218-42*Math.sin(a)))
  $('#muscle').setAttribute('stroke-width',10+v/8)
  if(v>=75){up=true;$('output').textContent='Now move it back to the start.'}
  if(up&&v<10){$('output').textContent='Watch the pivot. Did the bones change length?';advance('Test my model →',quiz)}
 }
 $('#pull').dispatchEvent(new Event('input'))
}
function inside(){
 phase='inside'
 show('Is a bone alive?','Yes! Most bones start as flexible cartilage. Bone-building cells lay down collagen fibers. Calcium and phosphate minerals harden this framework. Explore all four layers and structures.','Growing bone • cutaway','lab')
 visual.innerHTML=`<svg viewBox="0 0 340 425" role="img" aria-label="Long bone cut open to show its hard shell, honeycomb, marrow and growth plates">
 <defs><linearGradient id="iv"><stop stop-color="#c8874b"/><stop offset=".35" stop-color="#fff9d8"/><stop offset="1" stop-color="#efb16e"/></linearGradient>
 <pattern id="web" width="16" height="19" patternUnits="userSpaceOnUse"><path fill="#a33a36" stroke="#ffb175" stroke-width="3" d="M0 4L8 0 16 4 16 14 8 19 0 14Z"/></pattern></defs>
 <path d="M105 43Q125 14 170 30Q231 10 239 62C245 102 207 104 207 158V273C207 315 258 334 231 380Q218 405 170 390Q103 410 100 360C98 332 133 308 133 269V146C133 109 81 81 105 43Z" fill="url(#iv)" stroke="#ffe5af" stroke-width="3"/>
 <path id="red" d="M169 40Q242 20 225 83L184 143V282L222 344Q243 398 169 380Z" fill="#b83837"/>
 <path id="mesh" d="M169 40Q242 20 225 83L184 143H169ZM169 282H184L222 344Q243 398 169 380Z" fill="url(#web)"/>
 <path id="plate" d="M128 101Q166 111 213 101M124 320Q168 310 215 320" fill="none" stroke="#65f1ea" stroke-width="9"/>
 <path d="M170 152H184V282H170Z" fill="#f8b547"/>
 <g stroke="#fff" stroke-width="2" fill="none"><path d="M150 184H53V165M215 103H293V122M201 60H284M176 369H47V348"/></g>
 <g fill="#fff" font-size="16" font-weight="bold"><text x="10" y="157">1 · Shell</text><text x="241" y="51">2 · Mesh</text><text x="231" y="142">3 · Plate</text><text x="8" y="338">4 · Marrow</text></g></svg>`
 const info=['Compact bone is dense. Its tough wall resists bending while a hollow center saves weight.','Spongy bone is a strong, light network of tiny struts. Its spaces can hold red marrow.','Growth plates near the ends of long bones make new cartilage. Bone replaces it, making the bone longer as you grow.','Red marrow makes blood cells. Yellow marrow stores fat. The yellow center shows one possible location.']
 const seen=new Set()
 ;['Compact bone','Spongy bone','Growth plate','Bone marrow'].forEach((name,i)=>btn((i+1)+' · '+name,b=>{
  note.textContent=info[i];seen.add(i);b.className='right'
  visual.querySelectorAll('text').forEach((el,j)=>el.setAttribute('fill',i===j?'#ffe05c':'white'))
  if(seen.size===4)advance('Build a bone →',build)
 }))
}
function build(){
 phase='build'
 show('Grow a long bone','Put these stages in order. Start with the soft model.','Growth lab','')
 let i=0
 const stages=['Cartilage model','Collagen framework laid down by bone cells','Minerals harden the framework']
 for(const n of [2,0,1])btn(stages[n],b=>{
  if(i!==n){note.textContent=['Which material is flexible?','Builders need to make a framework first.','Now add minerals.'][i];return}
  b.className='right';b.disabled=true;b.textContent=++i+' · '+stages[n]
  note.textContent=['','Start soft. What will minerals attach to?','Now give the framework strength.','You built a model! Living bones keep rebuilding throughout life.'][i]
  if(i===3)advance('Check my discovery →',quiz)
 })
}
const menu=$('#region'),dialog=$('dialog'),list=$('#bones')
menu.add(new Option('All 206 bones',0))
regions.forEach((r,i)=>menu.add(new Option(lessons[i+1][0]+' · '+r.length,i+1)))
function filtered(){
 const set=Number(menu.value)?regions[menu.value-1]:atlas
 return set.filter(row=>row.join(' ').toLowerCase().includes($('#search').value.toLowerCase().trim()))
}
function listBones(){
 const set=filtered()
 $('#total').textContent=set.length+' matching bones'
 list.replaceChildren()
 for(const [n,job] of set){
  const d=document.createElement('div'),b=document.createElement('strong')
  b.textContent=n;d.append(b,job);list.append(d)
 }
 list.scrollTop=0
 $('#recall').hidden=!set.length
}
function openAtlas(n){
 audio.pause();menu.value=n;$('#search').value='';listBones();dialog.showModal()
}
$('#atlasBtn').onclick=()=>openAtlas(0)
$('#close').onclick=()=>dialog.close()
menu.onchange=$('#search').oninput=listBones
$('#recall').onclick=()=>{
 const set=filtered(),[name,job]=set[Math.floor(Math.random()*set.length)]
 list.replaceChildren()
 const prompt=document.createElement('div')
 prompt.textContent='Which bone fits this clue? '+job
 list.append(prompt)
 const pool=atlas.filter(([n,j])=>j!==job&&!n.includes('phalanx')&&!n.includes('vertebra')&&!/\d/.test(n))
 const options=[name]
 while(options.length<3){
  const [n]=pool[Math.floor(Math.random()*pool.length)]
  if(!options.includes(n)&&!options.some(o=>o.replace(/^(Left|Right) /,'')===n.replace(/^(Left|Right) /,'')))options.push(n)
 }
 for(const n of options.sort())btn(n,b=>{
  if(n===name){
   prompt.textContent='✓ '+name+' — '+job
   list.querySelectorAll('button').forEach(x=>x.disabled=true)
   b.className='right'
   btn('Next clue →',()=>$('#recall').click(),list)
  }else{b.disabled=true;b.textContent=n+' — '+atlas.find(([x])=>x===n)[1]}
 },list)
 btn('Return to atlas',listBones,list)
}
fetch('skeleton.svg').then(r=>r.text()).then(text=>{
 const doc=new DOMParser().parseFromString(text,'image/svg+xml')
 diagram=document.importNode(doc.documentElement,true)
 diagram.setAttribute('role','img')
 diagram.setAttribute('aria-label','Human skeleton, front view')
 load(0)
}).catch(()=>{$('#story').textContent='The skeleton did not load. Please reload this page.'})


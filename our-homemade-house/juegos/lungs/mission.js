(()=>{
const cases=[
 ['The mystery','How does a breath help Max run?','Max is at the starting line. His legs need energy. Can you find out how air from his nose helps his legs move?','Case 01  •  The running mystery'],
 ['Chest','What pulls air in?','Max’s brain tells the yellow muscle under his lungs to pull down. It’s called the diaphragm. What happens to his lungs?','Follow the dots of air'],
 ['Inside a lung','Can air reach the leg?','Air reaches tiny pockets called air sacs. Ruby is a red blood cell just across the thin wall. Which part of the air does she need?','Magnified view  •  One air sac'],
 ['Bloodstream','Where does Ruby go?','Ruby picked up oxygen. Follow her through a blood vessel from the lung to the heart.','Bright red path  •  More oxygen'],
 ['Heart','What pushes blood along?','Each heartbeat is a squeeze. Give the left side of Max’s heart a squeeze and watch where Ruby goes.','Bright red path  •  More oxygen'],
 ['Digestion','Where does fuel come from?','Rewind to breakfast. Max ate toast. Trace one bite to see how it becomes fuel.','Gold dots  •  Follow breakfast'],
 ['Inside the leg','Can you power a muscle?','Deliver both supplies to one tiny muscle cell. Watch what happens when it gets the second one.','Magnified view  •  Muscle cell'],
 ['Returning blood','Where does the waste go?','Working muscles make a waste gas called carbon dioxide. The blood picks it up. Follow its trip back.','Dark red path  •  Less oxygen'],
 ['Lungs','How does the gas get out?','Carbon dioxide moves from blood into an air sac. Let the diaphragm relax and rise.','Lavender dots  •  Carbon dioxide'],
 ['Field test','What changes when Max runs?','Watch Max walk. Predict what his heart and lungs will do when he runs. Then test your idea.','Model counts per minute'],
 ['Rebuild the route','Can you retrace the trip?','Start at Max’s nose. Choose the next stop for oxygen until it reaches the leg.','Reconstruct the evidence'],
 ['Conclusion','Why is Max breathing faster?','Use your race results. What explains the faster breaths and heartbeats?','Final report  •  Team Body']
]
const svg=(inside)=>{body.setAttribute('hidden','');zoom.hidden=false;zoom.innerHTML='<svg viewBox="0 0 480 430" role="img" aria-label="'+cases[step][1]+'">'+inside+'</svg>'}
const label=(x,y,s,c='white',size=20)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'">'+s+'</text>'
const ruby=(x,y,w)=>'<image href="../heart/ruby.svg" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'"/>'
const action=(s,f)=>{work.replaceChildren();btn(s,f).className='main'}
function finish(s){
 msg.textContent=s
 ready('Next clue →',()=>visit(step+1))
}
function scene(parts,view='0 0 480 530'){
 body.removeAttribute('hidden');zoom.hidden=true;body.setAttribute('viewBox',view)
 for(const el of body.querySelectorAll('[data-part],#lungs+path,#vessels'))el.style.display=parts.split(' ').includes(el.id||'tube')?'':'none'
 $('#labels').innerHTML=organs.filter(([id])=>parts.split(' ').includes(id)).map(([id,name,x,y,u,v])=>{
  const close=view.startsWith('60')
  if(close){u=u<200?117:363;v=id==='lungs'?171:v}
  return '<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#fff" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#ffdb64"/><rect x="'+(u-54)+'" y="'+(v-17)+'" width="108" height="34" rx="17" fill="white"/>'+label(u,v+6,name,'#15374a',16)
 }).join('')
}
function ride(id,from,to,color,after,cell=false){
 const path=$('#'+id),len=path.getTotalLength()
 const motion=$('#motion')
 motion.innerHTML='<use href="#'+id+'" fill="none" stroke="'+color+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+(len*(to-from))+' '+len+'" stroke-dashoffset="'+(-from*len)+'"/><g id="cargo">'+(cell?ruby(-21,-21,42):'<circle r="10" fill="'+color+'" stroke="white" stroke-width="3"/>')+'</g>'
 const pos=$('#cargo'),start=time
 work.replaceChildren()
 draw=t=>{
  const f=paused?1:Math.min(1,(t-start)/2.3),p=path.getPointAtLength(len*(from+(to-from)*f))
  pos.setAttribute('transform','translate('+p.x+' '+p.y+')')
  if(f===1){draw=()=>{};after()}
 }
}
function runner(run=false){
 $('figure').className='track'
 const head=body.querySelector('g[stroke]').children
 if(step===9)legend.textContent=run?'Running • 32 breaths, 140 beats / min':'Walking • 18 breaths, 90 beats / min'; const face=[4,5,6].map(i=>head[i].outerHTML).join('')+body.querySelector('g[fill="#35253c"]').outerHTML
 svg(`<circle cx="390" cy="57" r="36" fill="#fff2a4"/>
 <path fill="white" d="M25 77q-12-28 24-28a34 34 0 0 1 65 5q34 0 26 23ZM293 112q0-17 22-18a23 23 0 0 1 45 0q24 1 24 18Z"/>
 <path fill="#58b596" d="M-250 282Q80 137 234 268Q380 121 730 243V325H-250Z"/>
 <path fill="#8ad05f" d="M-250 250Q90 244 210 288Q360 228 730 275V360H-250Z"/>
 <path fill="#eb8050" d="M-250 333H730V490H-250Z"/><path stroke="#fff0ce" stroke-width="5" d="M-250 349H730M-250 416H730"/>
 <g id="lines" stroke="#ffd0a6" stroke-width="6" stroke-dasharray="50 70"><path d="M-250 372H730"/></g>
 <ellipse cx="235" cy="392" rx="103" ry="12" fill="#792f3933"/>
 <g id="max" stroke-linecap="round" stroke-linejoin="round">
 <g id="legs">${[0,1].map(i=>`<g id="leg${i}"><path d="M226 254L250 311 222 373" stroke="#e89c69" fill="none" stroke-width="32"/><path d="M226 254L240 289" stroke="#433b8b" stroke-width="45"/><path d="M202 359L237 363Q287 389 250 391H199Z" fill="#ffce42" stroke="#493263" stroke-width="5"/></g>`).join('')}</g>
 <g transform="rotate(9 228 253)">
 <path id="armR" d="M240 174L277 214 323 168" stroke="#ca714f" stroke-width="28" fill="none"/>
 <rect x="181" y="142" width="98" height="115" rx="32" fill="#106087" stroke="#113a64" stroke-width="6"/>
 <path d="M239 169L212 209H233L219 237 259 194H237L253 169Z" fill="#ffda4f"/>
 <path id="armL" d="M194 171L145 222 110 179" stroke="#ec9a65" stroke-width="29" fill="none"/>
 <g transform="translate(-30 0) scale(1.1)" stroke="#502e43" stroke-width="2">${face.replace('url(#skin)','#f5aa75')}<path d="M180 65Q236 41 299 65" stroke="#ffce42" stroke-width="13" fill="none"/></g>
 </g></g>`)
 draw=t=>{
  let a=t*(run?11:5),s=Math.sin(a+1)*(run?48:24);$('#armL').setAttribute('transform','rotate('+s*.56+' 194 171)');$('#armR').setAttribute('transform','rotate('+(-s*.56)+' 240 174)')
  $('#max').setAttribute('transform','translate(0 '+(-Math.abs(Math.sin(a))*(run?14:5))+')')
  for(let i=0;i<2;i++)$('#leg'+i).setAttribute('transform','rotate('+((i?-1:1)*s)+' 226 254)')
  $('#lines').setAttribute('stroke-dashoffset',t*(run?320:90))
 }
}
function visit(n){
 step=n;time=0;draw=()=>{};clearFlow();inflate(.3)
 const [zone,title,story,key]=cases[n]
 $('figure').className='';work.replaceChildren();work.className='';zoom.replaceChildren()
 $('small').textContent='INVESTIGATION  /  '+(n+1)+' OF 12  •  '+zone.toUpperCase()
 $('nav').innerHTML='<i style="width:'+((n+1)*100/12)+'%"></i>'
 $('nav').setAttribute('aria-label','Investigation progress')
 next.hidden=true;$('#back').hidden=!n;$('#back').onclick=()=>visit(n-1)
 show(title,story,'max'+n,'',key)
 scene('')
 tasks[n]()
 window.scrollTo(0,0)
}
const chest='60 8 360 285'
const tasks=[
 ()=>{
  runner()
  action('Look inside Max →',()=>visit(1))
  msg.textContent='I’m Ruby, a red blood cell. Come investigate with me!'
 },
 ()=>{
  scene('brain lungs diaphragm tube',chest);inflate(0)
  work.innerHTML='<label for="pull">Pull the diaphragm down →</label><input id="pull" type="range" value="0" min="0" max="100"><output>Ready to breathe in</output>'
  $('#pull').oninput=e=>{
   const f=+e.target.value/100;inflate(f)
   $('output').textContent=f===1?'Lungs expanded!':'More room in the chest → '+Math.round(f*100)+'%'
   $('#motion').innerHTML=['airway','airway2'].map(id=>{
    const path=$('#'+id)
    return [0,.24,.48,.72].map(d=>{
     const p=path.getPointAtLength(Math.max(0,f-d)*path.getTotalLength())
     return f>d?'<circle cx="'+p.x+'" cy="'+p.y+'" r="5" fill="#00acaa" stroke="white"/>':''
    }).join('')
   }).join('')
   next.hidden=f!==1;msg.textContent=''
   if(f===1)finish('The diaphragm moved down. More space let the lungs expand and draw air in through the windpipe.')
  }
 },
 ()=>{
  svg(`<path fill="#ffc3a8" stroke="#ff927f" stroke-width="7" d="M192 10V58C-27 122 70 271 240 271S507 122 288 58V10"/>${label(240,114,'Air sac','#733846',26)}
  <path d="M307 218L280 268" fill="none" stroke="#733846" stroke-width="3"/><rect x="15" y="278" width="450" height="135" rx="65" fill="#87213f" stroke="#f3606c" stroke-width="6"/>
  ${ruby(246,284,126)}${label(122,356,'Blood')}${label(310,211,'Thin wall','#733846',19)}
  <g id="oxygen"><circle cx="210" cy="184" r="38" fill="#007d83" stroke="white" stroke-width="4"/>${label(210,192,'O₂','white',25)}</g>`)
  choice('What does Ruby pick up?',['Oxygen (O₂)','A whole bubble of air'],0,'Air is a mix of gases. Ruby picks up one gas through the thin wall.','Watch oxygen cross the wall.',()=>{
   const start=time
   draw=t=>{
    const f=paused?1:Math.min(1,(t-start)/1.5)
    $('#oxygen').setAttribute('transform','translate('+f*43+' '+f*155+')')
    if(f===1){draw=()=>{};finish('Oxygen crossed the wall into the blood. Ruby can carry it to Max’s leg.')}
   }
  })
 },
 ()=>{
  scene('lungs heart',chest)
  action('Follow Ruby to the heart →',()=>ride('supply',0,split,'#ff234f',()=>finish('Ruby entered the left side of Max’s heart. Max faces you, so his left is on your right.'),true))
 },
 ()=>{
  scene('heart muscle')
  action('Squeeze the heart ♥',()=>ride('supply',split,1,'#ff234f',()=>finish('The heart pushed blood to the leg. Oxygen can now move from Ruby into the muscle.'),true))
 },
 ()=>{
  scene('gut muscle')
  action('Chew the toast →',()=>ride('foodway',0,meal,'#efa622',()=>{
   msg.textContent='The stomach mixes the chewed toast. Next it moves to the small intestine.'
   action('Follow it into the intestine →',()=>ride('foodway',meal,1,'#efa622',()=>{
    msg.textContent='Digestion breaks starch into tiny sugars like glucose. Glucose crosses the intestine wall into the blood.'
    scene('gut muscle heart lungs')
    action('Deliver glucose in the blood →',()=>ride('fuel',0,1,'#efa622',()=>finish('Blood carries glucose to the muscle. The liver can also save some for later.')))
   }))
  }))
 },
 ()=>{
  function cell(a,b){
   svg(`<rect x="24" y="128" width="432" height="185" rx="92" fill="#ac3657" stroke="#ff9b89" stroke-width="9"/>
   ${label(240,91,'Leg muscle cell','white',27)}
   <circle cx="152" cy="218" r="57" fill="${a?'#047b82':'#852241'}" stroke="white" stroke-dasharray="7 5"/>
   <circle cx="328" cy="218" r="57" fill="${b?'#ffdc65':'#852241'}" stroke="white" stroke-dasharray="7 5"/>
   ${label(152,226,a?'Oxygen':'?')}${label(328,226,b?'Glucose':'?',b?'#764222':'white')}${label(240,225,'+')}
   ${label(240,375,a&&b?'Energy for movement!':'Waiting for supplies…','#ffe681',25)}`)
  }
  let a=false,b=false;cell(a,b)
  for(const name of ['Deliver oxygen','Deliver glucose'])btn(name,x=>{
   x.disabled=true;x.className='ok'
   if(name.endsWith('oxygen'))a=true;else b=true
   cell(a,b)
   if(a&&b){
    finish('The cell uses oxygen to release energy from glucose. Now the muscle can pull on bones to move Max’s leg!')
    draw=t=>$('#zoom rect').setAttribute('transform','translate(240 0) scale('+(1-.15*Math.abs(Math.sin(4*t)))+' 1) translate(-240 0)')
   }else msg.textContent=a?'Oxygen is here. What fuel came from toast?':'Glucose is here. What did Ruby bring?'
  })
 },
 ()=>{
  scene('muscle heart lungs')
  action('Follow blood to the heart →',()=>ride('return',0,turn,'#901639',()=>{
   msg.textContent='Blood with less oxygen returns to the right side of the heart. It’s still red.'
   action('Pump blood to the lungs →',()=>ride('return',turn,1,'#901639',()=>finish('The right side pumped blood to the lungs. Carbon dioxide can leave the blood here.')))
  }))
 },
 ()=>{
  scene('lungs tube diaphragm',chest);inflate(1)
  action('Breathe out ↑',()=>{
   const start=time;work.replaceChildren()
   draw=t=>{
    const f=paused?1:Math.min(1,(t-start)/2.2);inflate(1-f)
    const path=$('#airway'),p=path.getPointAtLength((1-f)*path.getTotalLength())
    $('#motion').innerHTML='<circle cx="'+(p.x+Math.max(0,f-.87)*480)+'" cy="'+p.y+'" r="10" fill="#b08aff" stroke="white"/>'
    if(f===1){draw=()=>{};finish('As the diaphragm relaxed, the lungs shrank back. Air carried carbon dioxide out through Max’s nose.')}
   }
  })
 },
 ()=>{
  runner()
  const stats='Walking · 18 breaths, 90 heartbeats'
  legend.textContent='Model • Counts in one minute'
  function test(prediction){
   runner(true)
   work.innerHTML='<b>'+stats+'</b><b>Running · 32 breaths, 140 heartbeats</b>'
   btn('Watch him walk',()=>runner())
   btn('Watch him run',()=>runner(true))
   finish((prediction?'Your prediction matched! ':'Compare the two rows. ')+'Both counts went up. His muscles used more oxygen and made more carbon dioxide.')
  }
  work.innerHTML='<b>'+stats+'</b>'
  btn('Both will slow down',()=>test(false))
  btn('Both will speed up',()=>test(true))
 },
 ()=>{
  scene('lungs heart muscle tube')
  let at=0
  const route=['Lungs','Heart','Leg muscle']
  work.innerHTML='<output>Nose</output>'
  for(const i of [1,2,0])btn(route[i],b=>{
   if(at!==i){msg.textContent=['Where does air go when you breathe in?','Which pump gets oxygen-rich blood from the lungs?'][at];return}
   b.disabled=true;b.className='ok';$('output').textContent+=' → '+route[i]
   highlight(['lungs','heart','muscle'][at])
   msg.textContent=['Oxygen crosses into the blood here.','The left side pumps the blood onward.'][at]||''
   if(++at===3){highlight('');flow('airway','#00acab',3,2);flow('supply','#ff234f',7,4);finish('You traced one oxygen molecule all the way to a muscle cell.')}
  })
 },
 ()=>{
  runner(true)
  choice('What does the evidence tell you?',['Air blows straight into his legs.','His muscles need more oxygen. His lungs take it in and his heart pumps blood to deliver it.','His heart makes extra oxygen.'],1,'Remember the thin wall in the lung. Oxygen crosses into blood there.','Case solved!',()=>{
   work.innerHTML='<b>★ Case solved · Body Detective</b>'
   msg.textContent='Tell someone how Max gets fuel from toast and how carbon dioxide gets back out. Can you name the organs that help?'
   btn('Check my explanation',()=>msg.textContent='The small intestine passes glucose into blood. Blood takes carbon dioxide from the muscles to the right heart, then the lungs. Max breathes it out.')
   ready('Investigate again',()=>visit(0))
  })
 }
]
function fraction(id,x,y){
 const path=$('#'+id),l=path.getTotalLength()
 let best=Infinity,result=0
 for(let i=0;i<=l;i++){
  const p=path.getPointAtLength(i),dist=Math.hypot(p.x-x,p.y-y)
  if(dist<best){best=dist;result=i/l}
 }
 return result
}
const split=fraction('supply',251,228),meal=fraction('foodway',274,268),turn=fraction('return',232,228)
visit(location.hash==='#swap'?2:0)
})()

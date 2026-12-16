(()=>{
 const id=document.currentScript.dataset.lesson
 const lessons={
 bones:[
 'I can show how bones protect me and how joints help me move.',
 ['Name a bone.','Which bone is in your thigh?','Femur','Skull','The femur connects the hip and knee.'],
 ['Explain protection.','Why do ribs curve around the chest?','To bend the knee','To shield the heart and lungs','Ribs form a protective cage around those organs.'],
 ['Use a joint.','Your model needs to bend its arm. Where do you put a hinge?','In the middle of the skull','Between the upper and lower arm','The elbow joins the arm bones and lets them bend.'],
 ['Compare two poses.','The skater bends both knees. What changes?','The hips move lower','The thigh bones shrink','Joint angles change while bone length stays the same.'],
 ['Choose evidence.','What best supports the claim that bending helps the skater fit under the bar?','The skater wears a helmet','Only the bent pose clears the bar','The same skater tried both poses under the same bar.'],
 ['Design a moving model.','Invent a robot that can duck under a gate. Draw two poses on paper or describe them here.','I marked a joint and the bones it connects.','I explained why one pose fits under the gate.']
 ],
 heart:[
 'I can trace a blood cell’s trip and explain why my heart beats faster when I run.',
 ['Name the pump.','Which organ pumps blood?','The lungs','The heart','The heart is a muscle that squeezes to move blood.'],
 ['Explain a valve.','Why does a valve close behind Ruby?','To stop blood flowing backward','To add oxygen','A valve acts like a one-way door.'],
 ['Follow the route.','Ruby is leaving the right side of the heart. Where does she go?','To the foot','To the lungs','Blood travels to the lungs to pick up oxygen.'],
 ['Compare heartbeats.','The model beats 5 times at rest and 10 times running in the same 5 seconds. What changed?','It beat twice as fast','It beat half as fast','Ten beats are twice as many as five in the same time.'],
 ['Judge a claim.','Sam says the heart makes oxygen. What evidence challenges that idea?','The heart has valves','Ruby picks up oxygen in the lungs','The lungs pass oxygen into blood. The heart pumps that blood.'],
 ['Make a travel guide.','Draw or describe Ruby’s round trip from a leg back to the same leg. Use arrows or words.','I included the right heart, lungs and left heart in order.','I marked where Ruby picks up and drops off oxygen.']
 ],
 lungs:[
 'I can explain how oxygen and fuel reach Max’s muscles and help him run.',
 ['Name a muscle.','Which muscle sits under the lungs?','Diaphragm','Heart','The diaphragm is the curved muscle below the lungs.'],
 ['Explain breathing.','Why does air enter when the diaphragm moves down?','It squeezes air out','The lungs have more room to expand','As the chest expands, air flows in.'],
 ['Deliver fuel.','Max ate toast. Where does glucose enter the blood?','Small intestine','Windpipe','Digestion breaks starch into sugars. The intestine passes them into blood.'],
 ['Connect two routes.','Oxygen and glucose start in different places. How do both reach the leg?','They travel down the windpipe','Blood carries both','Blood carries supplies from the lungs and digestive system to muscles.'],
 ['Use race evidence.','Max says only his lungs sped up. Which observation shows he missed something?','His heart went from 90 to 140 beats per minute','He took 32 breaths in one minute','Comparing both heart counts shows his heart sped up too.'],
 ['Create a science comic.','Draw three panels or write three lines about how a breath and toast help Max run.','I showed how blood delivers oxygen and glucose to a muscle.','I explained how the muscle uses them for energy and where carbon dioxide goes.']
 ],
 colores:[
 'Puedo nombrar colores y describir objetos en español.',
 ['Nombra un color.','¿Cómo se dice “blue”?','Rojo','Azul','Azul means blue.'],
 ['Explica una pista.','¿Qué significa “el carro rojo”?','The red car','The blue car','Carro means car. Rojo tells you its color.'],
 ['Usa el color.','The house is red. La casa es…','rojo','roja','Casa is feminine. Say “la casa roja”.'],
 ['Compara dos frases.','“El carro rojo” y “la casa roja”. ¿Qué cambia en el color?','La última letra','El color que ves','Rojo and roja both mean red. The ending matches the noun.'],
 ['Revisa una frase.','Michi dice “la flor amarillo”. ¿Qué le recomiendas?','Dejar la frase igual','Decir “la flor amarilla”','Flor is feminine, so amarillo becomes amarilla.'],
 ['Inventa una escena.','Dibuja un pueblo o descríbelo. Usa tres colores en español.','Nombré tres objetos con sus colores.','Revisé las palabras como rojo y roja.']
 ]
 }
 const [goal,...steps]=lessons[id],es=id==='colores'
 const levels=es?['Recordar','Comprender','Aplicar','Analizar','Evaluar','Crear']:['Remember','Understand','Apply','Analyze','Evaluate','Create']
 const host=document.createElement('div')
 if(es){
  document.body.append(host)
  const css=document.createElement('style')
  css.textContent='body:not([data-screen="title"]) .colorGoals{display:none}.colorGoals{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:42;width:max-content;max-width:94vw}'
  host.className='colorGoals';document.head.append(css)
 }else document.querySelector('nav').before(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 *{box-sizing:border-box}
 :host{display:block;font:16px/1.4 system-ui;color:#12394a}
 button,textarea{font:inherit;color:inherit}button{background:white;text-align:left;border:2px solid #cde3df;border-radius:15px;cursor:pointer;font-weight:700;padding:10px 14px;min-height:44px}
 button:hover,button:focus-visible{outline:3px solid #e99e34;outline-offset:1px}
 #goal{display:flex;align-items:center;gap:12px;justify-content:space-between;background:#e5f6ef;color:#144d49;width:100%;margin:0 0 10px;font-size:15px}
 #goal b{white-space:nowrap;color:#075c55}
 dialog{width:min(540px,96vw);padding:22px;border:0;border-radius:24px;background:#fffcf4;color:#12394a;max-height:92dvh}
 dialog::backdrop{background:#082036b5}
 header{display:flex;align-items:center;justify-content:space-between;color:#07645a;font-weight:bold}
 h2{font-size:24px;line-height:1.15;margin:14px 0}
 article{display:grid;gap:10px}p{margin:5px 0}
 .go{background:#075958;color:white;text-align:center;border-color:#075958}
 details{padding:14px 0}summary{cursor:pointer;font-weight:bold}
 ol{padding-left:22px}li{margin:7px 0}
 textarea{border:2px solid #90b8b4;border-radius:12px;padding:10px;width:100%;resize:vertical}
 label{display:flex;align-items:center;gap:10px}input{width:22px;height:22px;flex:none;accent-color:#075958}
 button:disabled{opacity:.6;cursor:default}
 .yes:disabled{opacity:1;background:#cff8db}
 [role=status]{color:#065d55;font-weight:bold}
 @media(max-width:580px){#goal{font-size:13px;padding:8px;gap:6px}dialog{padding:16px}}
 </style>
 <button id="goal" aria-haspopup="dialog"><span>${goal}</span><b>${es?'Mis metas':'My goals'} ›</b></button>
 <dialog aria-labelledby="heading"><header><span></span><button aria-label="${es?'Cerrar':'Close'}">✕</button></header>
 <h2 id="heading" tabindex="-1"></h2><article></article></dialog>`
 const find=s=>root.querySelector(s),modal=find('dialog'),box=find('article')
 let at=0,draft='',checks=[false,false]
 function button(t,fn,style=''){
  const el=document.createElement('button');el.textContent=t;el.onclick=fn;el.className=style;box.append(el);return el
 }
 function render(i){
  const task=steps[i]
  find('header span').textContent=i<0?(es?'Mis metas':'My goals'):task?(es?'Reto ':'Challenge ')+(i+1)+' / 6':(es?'Mi trabajo':'My work')
  find('h2').textContent=i<0?goal:task?task[0]:(es?'¡Comparte tu escena!':'Show someone your creation!')
  box.replaceChildren()
  if(i<0){
   box.innerHTML='<p>'+(es?'Juega con Michi. Después toca la casita hasta volver a la portada y abre Mis metas.':'Explore the lab first. Come back to try six challenges and make something of your own.')+'</p><ul>'+steps.slice(2).map(([name])=>'<li>'+name+'</li>').join('')+'</ul><details><summary>'+(es?'Familias y docentes · Taxonomía de Bloom':'Families & teachers · Bloom’s taxonomy')+'</summary><ol>'+steps.map(([name,q],j)=>'<li><b>'+levels[j]+' · '+name+'</b> '+q+'</li>').join('')+'</ol>'+(es?'Pide un ejemplo nuevo y revisen juntos las dos pistas finales.':'Ask for a new example. Review both final criteria together and invite one revision.')+'</details>'
   button(es?'Volver al juego':'Back to lesson',()=>modal.close())
   button(at===0?(es?'Empezar retos':'Start challenges'):(es?'Seguir':'Continue'),()=>render(at),'go')
  }else if(i===6){
   const p=document.createElement('p');p.textContent=draft;box.append(p)
   button(es?'Revisar mi trabajo':'Revise my work',()=>render(at=5))
   button(es?'Repetir los retos':'Try the challenges again',()=>{checks=[false,false];render(at=0)})
  }else{
   const [,q,a,b,why]=task
   const prompt=document.createElement('p');prompt.textContent=q;box.append(prompt)
   if(i<5){
    const status=document.createElement('div');status.setAttribute('role','status')
    const correct={bones:'01101',heart:'10101',lungs:'01010',colores:'10101'}[id].charAt(i)*1
    if(i===4)prompt.textContent+=es?' Explica tu elección en voz alta.':' Say why you chose your answer.'
    ;[a,b].forEach((t,j)=>button(t,e=>{
     e.target.disabled=true
     if(j!==correct){status.textContent=(es?'Prueba otra vez. ':'Try again. ')+why;return}
     e.target.className='yes'
     box.querySelectorAll('button').forEach(el=>el.disabled=true)
     status.textContent='✓ '+why
     at=i+1;button(es?'Siguiente →':'Next →',()=>render(at),'go').focus()
    }))
    box.append(status)
   }else{
    const tip=es?'Escribe aquí o usa papel. El texto se borra al salir de la clase.':'Write here or use paper. Your text disappears when you leave this lesson.'
    box.insertAdjacentHTML('beforeend','<label for="draft">'+tip+'</label><textarea rows="4" id="draft"></textarea>')
    const area=find('textarea');area.value=draft;area.oninput=()=>draft=area.value
    ;[a,b].forEach((t,k)=>{
     const l=document.createElement('label'),c=document.createElement('input')
     c.type='checkbox';c.checked=checks[k];l.append(c,t);box.append(l)
     c.onchange=()=>{checks[k]=c.checked;save.disabled=!checks.every(Boolean)}
    })
    const save=button(es?'Terminé mi revisión':'Finish my self-check',()=>render(at=6),'go')
    save.disabled=!checks.every(Boolean)
   }
  }
  find('h2').focus();modal.scrollTop=0
 }
 find('header button').onclick=()=>modal.close()
 find('#goal').onclick=()=>{modal.showModal();render(-1)}
 if(!es){
  const area=document.querySelector({bones:'#tray',heart:'#actions',lungs:'#work'}[id])
  const text={bones:'Bone Engineer!',heart:'Heart Hero!',lungs:'Case solved · Body Detective'}[id]
  new MutationObserver(()=>{
   if(!document.querySelector('main').textContent.includes(text)||area.querySelector('[data-check]'))return
   const b=document.createElement('button');b.dataset.check='';b.textContent='My six challenges →'
   b.onclick=()=>{modal.showModal();render(at)};area.append(b)
  }).observe(area,{childList:true})
 }
})()

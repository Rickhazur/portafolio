// The room crops and object centres use the original 1280 × 720 illustration.
const stops = [
 {id:'cuarto',box:[280,105,400,280],intro:'Aquí duermo y guardo mis juguetes.',items:[
  ['el osito',348,327,'the teddy bear','Abrazo a mi osito.'],
  ['la cama',529,317,'the bed','Duermo en mi cama.'],
  ['la ventana',549,238,'the window','Abro la ventana.']]},
 {id:'bano',box:[682,123,365,256],intro:'Aquí me lavo las manos.',items:[
  ['la tina',774,327,'the bathtub','Me baño en la tina.'],
  ['el espejo',878,250,'the mirror','Me miro en el espejo.'],
  ['el lavabo',888,311,'the sink','Me lavo las manos en el lavabo.']]},
 {id:'sala',box:[255,390,318,252],intro:'Aquí descanso con mi familia.',items:[
  ['el sofá',344,555,'the sofa','Me siento en el sofá.'],
  ['la tele',459,491,'the TV','Apago la tele.'],
  ['a Michi',455,555,'Michi the cat','Michi está en la sala.']]},
 {id:'cocina',box:[532,370,285,262],intro:'Aquí preparo el desayuno.',items:[
  ['el refrigerador',597,511,'the fridge','Guardo la leche en el refrigerador.'],
  ['la estufa',661,540,'the stove','La estufa está en la cocina.'],
  ['la mesa',714,565,'the table','Pongo el plato sobre la mesa.']]},
 {id:'comedor',box:[775,389,280,250],intro:'Aquí comemos juntos.',items:[
  ['las flores',902,501,'the flowers','Las flores están en la mesa.'],
  ['la silla',932,571,'the chair','La silla está al lado de la mesa.'],
  ['la ventana',864,454,'the window','Veo el jardín por la ventana.']]},
 {id:'cochera',box:[0,380,289,265],intro:'Aquí guardamos lo que tiene ruedas.',items:[
  ['el carro',117,582,'the car','El carro es rojo.'],
  ['la bicicleta',208,580,'the bicycle','Mi bicicleta es azul.'],
  ['la puerta',160,473,'the door','Abro la puerta de la cochera.']]},
 {id:'jardin',box:[1023,323,257,360],intro:'Aquí juego al aire libre.',items:[
  ['el columpio',1116,550,'the swing','Me gusta el columpio.'],
  ['la casita del perro',1218,604,'the doghouse','El perro duerme en su casita.'],
  ['el árbol',1225,436,'the tree','El árbol es grande.']]}
];

const cinema=document.getElementById('cinema');
const movie=cinema.querySelector('video');
document.getElementById('watchFilm').onclick=()=>{
  sStop();cinema.showModal();
  movie.play().catch(()=>{}); // Native controls remain available if autoplay is disabled.
};
document.getElementById('endFilm').onclick=()=>cinema.close();
cinema.onclose=()=>movie.pause();
const tour=document.getElementById('tour');
let visit;
function readCue(text,slow=false){
  say(text,{replay:true,slow});
}
function tourProgress(){
  return stops.filter(stop=>S.tour?.[stop.id]?.length===3).length;
}
function beginVisit(idx=0){
  ac();pickVoice();sStop();
  const stop=stops[idx];
  S.tour=S.tour||{};
  const seen=S.tour[stop.id]||[];
  // Choose a different target on each visit until all three have been found.
  let pool=[0,1,2].filter(n=>!seen.includes(n));
  if(!pool.length)pool=[0,1,2];
  const target=pool[rnd(pool.length)];
  visit={idx,stop,target,done:false};
  const [x,y,w,h]=stop.box;
  const name=RNAME[stop.id];
  const prompt='Toca '+stop.items[target][0]+'.';
  const marks=stop.items.map(([word,px,py],i)=>
    `<button type="button" class="spot" style="left:${100*(px-x)/w}%;top:${100*(py-y)/h}%" data-find="${i}" aria-label="${word}"><span>${i+1}</span></button>`).join('');
  tour.innerHTML=`<div class="tourTop">
      <button type="button" class="backMap" data-tour="close">‹ Mi casa</button>
      <span>Parada ${idx+1} de ${stops.length}</span>
      <button type="button" class="backMap" data-tour="skip">${idx===6?'Terminar':'Saltar'} ›</button>
    </div>
    <div class="route">${stops.map((r,i)=>`<i class="${i===idx?'here':S.tour[r.id]?.length?'seen':''}"></i>`).join('')}</div>
    <div class="tourBody">
      <div class="detail" style="aspect-ratio:${w}/${h};--ratio:${w/h}">
        <img alt="" draggable="false" src="img/casa_corte.webp" style="width:${128000/w}%;left:${-100*x/w}%;top:${-100*y/h}%">
        ${marks}
      </div>
      <div class="talk">
        <h2 tabindex="-1" id="tourTitle">${name}</h2>
        <p>${stop.intro}</p>
        <div class="michiLine"><img src="img/michi.webp" alt="Michi"><strong>${prompt}</strong></div>
        <div class="listenRow"><button data-tour="say">▶ Escuchar</button><button data-tour="help">Pista</button></div>
        <p role="status" id="result">Toca el objeto en la imagen.</p>
        <div class="tourChoices">
          <button class="btn gold" data-tour="next" hidden>${idx===6?'Ver mi recorrido':'Siguiente parada →'}</button>
          <button class="btn ghost" data-tour="more" hidden>Otro reto aquí</button>
          ${ORDER.includes(stop.id)?'<button class="enter" data-tour="room">Entrar y jugar →</button>':''}
        </div>
      </div>
    </div>`;
  if(!tour.open)tour.showModal();
  tour.scrollTop=0;
  tour.querySelector('h2').focus({preventScroll:true});
  readCue(name+'. '+stop.intro+' '+prompt);
}
function markVisit(i){
  const {idx,stop,target,done}=visit;
  if(done)return;
  const btn=tour.querySelector('[data-find="'+i+'"]');
  const result=tour.querySelector('#result');
  if(i!==target){
    const wrong=stop.items[i][0].replace(/^a /,'');
    const line=(wrong==='las flores'?'Son ':'Es ')+wrong+'. Toca '+stop.items[target][0]+'.';
    result.textContent=line;btn.classList.add('tried');readCue(line,true);return;
  }
  visit.done=true;
  btn.classList.add('correct');btn.querySelector('span').textContent='✓';
  const earned=S.tour[stop.id]||(S.tour[stop.id]=[]);
  if(!earned.includes(i))earned.push(i);
  save();
  if(childKey)parent.OHHCasita?.missionDone?.(childKey);
  SFX.sparkle();
  const line=stop.items[i][4];
  result.textContent='¡Muy bien! Di conmigo: «'+line+'»';
  tour.querySelector('.michiLine strong').textContent=line;
  tour.querySelector('[data-tour=help]').hidden=true;
  tour.querySelectorAll('[data-find]').forEach(b=>b.disabled=true);
  tour.querySelector('[data-tour=more]').hidden=false;
  const next=tour.querySelector('[data-tour=next]');
  next.hidden=false;next.focus({preventScroll:true});readCue('¡Muy bien! '+line);
  if(innerWidth<=860)next.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
}
function finishVisit(){
  sStop();
  const count=stops.reduce((n,r)=>n+(S.tour[r.id]?.length||0),0);
  const missing=stops.findIndex(r=>(S.tour[r.id]?.length||0)<3);
  tour.innerHTML=`<div class="tourEnd"><img src="img/michi_feliz.webp" alt="Michi">
    <h2 id="tourTitle">${count===21?'¡Conoces toda la casa!':'Mi recorrido'}</h2>
    <p>Has encontrado ${count} de 21 cosas.</p>
    <div class="stamps">${stops.map((r,i)=>`<button data-stop="${i}">${RNAME[r.id]} <b>${S.tour[r.id]?.length||0}/3</b></button>`).join('')}</div>
    <button class="btn gold" data-stop="${missing<0?0:missing}">${missing<0?'Jugar otra vez':'Seguir buscando'}</button>
    <button class="btn ghost" data-tour="close">Mi casa</button></div>`;
  tour.scrollTop=0;tour.querySelector('.gold').focus({preventScroll:true});
  readCue(count===21?'¡Lo lograste! Ya conoces toda la casa.':'¡Buen recorrido! ¿Qué más podemos encontrar?');
}
tour.addEventListener('cancel',e=>{e.preventDefault();tour.close();sStop();showHouse();});
tour.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const {idx,stop,target,done}=visit;
  if(btn.dataset.find!=null)return markVisit(+btn.dataset.find);
  if(btn.dataset.stop!=null)return beginVisit(+btn.dataset.stop);
  const item=stop.items[target];
  switch(btn.dataset.tour){
    case 'close':tour.close();sStop();showHouse();break;
    case 'room':tour.close();goRoom(stop.id);break;
    case 'more':beginVisit(idx);break;
    case 'skip':case 'next':idx===6?finishVisit():beginVisit(idx+1);break;
    case 'say':if(!S.sound){S.sound=true;save();renderHUD();}readCue(done?item[4]:'Toca '+item[0]+'.',true);break;
    case 'help':
      tour.querySelector('#result').innerHTML='Busca <span lang="en">'+item[3]+'</span>.';
      tour.querySelector('[data-find="'+target+'"]').classList.add('tip');
      readCue('Toca '+item[0]+'.',true);break;
  }
});

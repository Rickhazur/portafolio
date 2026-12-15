/* voz.js · Los colores con Michi v2 · tolerant Spanish command parser (browser + node) */
(function(root){
'use strict';
var COLORS={
 rojo:['rojo','roja','rojos','rojas','colorado','colorada','rojito','rojita'],
 azul:['azul','azules','asul','azulito','azulita'],
 amarillo:['amarillo','amarilla','amarillos','amarillas','amarillito','amarillita'],
 verde:['verde','verdes','berde','verdecito'],
 naranja:['naranja','naranjas','anaranjado','anaranjada'],
 morado:['morado','morada','morados','moradas','lila','violeta','purpura','moradito'],
 rosado:['rosado','rosada','rosados','rosadas','rosa','rosas','rosita','rosadito'],
 blanco:['blanco','blanca','blancos','blancas','blanquito','blanquita'],
 negro:['negro','negra','negros','negras','negrito','negrita'],
 cafe:['cafe','cafes','marron','marrones','cafecito','castano','castana']
};
var EN={red:'rojo',blue:'azul',yellow:'amarillo',green:'verde',orange:'naranja',purple:'morado',violet:'morado',pink:'rosado',white:'blanco',black:'negro',brown:'cafe'};
var OBJECTS={
 casa:['casa','casita','casota','hogar'], sol:['sol','solecito'], carro:['carro','coche','auto','carrito','automovil','camioneta','carrito'],
 perro:['perro','perrito','perrita','perra','cachorro','cachorrito'], arbol:['arbol','arbolito','arboles'], flor:['flor','flores','florecita','florcita'],
 mariposa:['mariposa','mariposita','mariposas'], bicicleta:['bicicleta','bici','bicicletas','cicla'],
 pared:['pared','paredes','muro','cuarto','sala'], sofa:['sofa','sillon','sofas'], lampara:['lampara','lamparita'],
 cojin:['cojin','cojines','almohada','almohadon','almohadita'], osito:['osito','oso','osita','peluche','ositos'],
 regalo:['regalo','regalito','caja','regalos'], globo:['globo','globos','bomba','bombas','globito']
};
var VERBS={paint:['pinta','pintar','pinte','pintame','pintalo','pintala','pintas','pintamos','colorea','colorear','coloree','pon','ponle','pintale'],
 pop:['explota','explotar','explote','revienta','reventar','reviente','pincha','rompe','romper','explotalo','revientalo','toca'],
 mix:['mezcla','mezclar','mezcle','mezclemos','junta','combina','combinar','echa','pon']};
var NAME={rojo:'rojo',azul:'azul',amarillo:'amarillo',verde:'verde',naranja:'naranja',morado:'morado',rosado:'rosado',blanco:'blanco',negro:'negro',cafe:'café'};
var FEM={rojo:'roja',amarillo:'amarilla',morado:'morada',rosado:'rosada',blanco:'blanca',negro:'negra'};
var NOUN={casa:['la','casa'],sol:['el','sol'],carro:['el','carro'],perro:['el','perro'],arbol:['el','árbol'],flor:['la','flor'],mariposa:['la','mariposa'],
 bicicleta:['la','bicicleta'],pared:['la','pared'],sofa:['el','sofá'],lampara:['la','lámpara'],cojin:['el','cojín'],osito:['el','osito'],regalo:['el','regalo'],globo:['el','globo']};
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();}
var CW={},OW={},VW={};
Object.keys(COLORS).forEach(function(c){COLORS[c].forEach(function(w){CW[w]=c;});});
Object.keys(OBJECTS).forEach(function(o){OBJECTS[o].forEach(function(w){OW[w]=o;});});
Object.keys(VERBS).forEach(function(v){VERBS[v].forEach(function(w){if(!VW[w])VW[w]=v;});});
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;var d=[],i,j;for(i=0;i<=a.length;i++){d[i]=[i];}for(j=0;j<=b.length;j++)d[0][j]=j;
 for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length];}
function fuzzy(tok,map){if(tok.length<5)return null;var best=null;Object.keys(map).forEach(function(w){if(!best&&w.length>=5&&lev(tok,w)<=1)best=map[w];});return best;}
/* parse(text, {objects:[ids allowed]}) -> {norm, verb, obj, color, colors[], english[]} */
function parse(text,opt){opt=opt||{};var allowed=opt.objects||null;
 var n=norm(text),toks=n?n.split(' '):[],r={text:String(text||''),norm:n,verb:null,obj:null,color:null,colors:[],english:[],objWord:null,colorWords:[]};
 for(var i=0;i<toks.length;i++){var t=toks[i];
  if(!r.verb&&VW[t]){r.verb=VW[t];continue;}
  var o=OW[t]||null;
  if(o&&allowed&&allowed.indexOf(o)<0&&!(o==='pared'&&allowed.indexOf('pared')>=0))o=null;
  if(o&&!r.obj){r.obj=o;r.objWord=t;continue;}
  var c=CW[t]||null;
  if(!c&&!OW[t]&&!VW[t]&&t.length>=5)c=fuzzy(t,CW);
  if(c){r.colors.push(c);r.colorWords.push(t);continue;}
  if(EN[t])r.english.push(EN[t]);
  if(!r.obj&&!c){var fo=fuzzy(t,OW);if(fo&&(!allowed||allowed.indexOf(fo)>=0)){r.obj=fo;r.objWord=t;}}
 }
 if(r.colors.length)r.color=r.colors[r.colors.length-1];
 var seen={};r.uniq=r.colors.filter(function(c){if(seen[c])return false;seen[c]=1;return true;});
 return r;}
/* choose the best of several recognition alternatives */
function best(alts,opt){var P=(alts||[]).map(function(a){return parse(a,opt);});
 function sc(p){return (p.obj?2:0)+(p.color?2:0)+(p.verb?0.5:0)+(p.english.length?0.2:0);}
 var b=null;P.forEach(function(p){if(!b||sc(p)>sc(b))b=p;});return b||parse('',opt);}
function adj(color,obj){var g=NOUN[obj]?NOUN[obj][0]:'el';return g==='la'&&FEM[color]?FEM[color]:NAME[color];}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function said(obj,color){var N=NOUN[obj];return cap(N[0])+' '+N[1]+' '+adj(color,obj);} /* "La casa azul" */
function command(obj,color){var N=NOUN[obj];return 'Pinta '+N[0]+' '+N[1]+' de '+NAME[color];} /* "Pinta la casa de azul" */
var API={parse:parse,best:best,norm:norm,adj:adj,said:said,command:command,NAME:NAME,NOUN:NOUN,COLORS:Object.keys(COLORS),EN:EN};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.Voz=API;
})(typeof window!=='undefined'?window:this);

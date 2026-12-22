const $=id=>document.getElementById(id);
let lines=[],pts=[],path=[],cum=[],toClient=true,forks=false;
function dist(a,b){const k=Math.PI/180,x=Math.sin((b[0]-a[0])*k/2),y=Math.sin((b[1]-a[1])*k/2);
return 12742000*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*k)*Math.cos(b[0]*k)*y*y))}
const coords=t=>t.trim().split(/\s+/).map(s=>{const p=s.split(',').map(Number);return[p[1],p[0]]}).filter(p=>isFinite(p[0])&&isFinite(p[1]));
$('f').onchange=async e=>{const file=e.target.files[0];if(!file)return;
try{let text;
if((await file.slice(0,2).text())==="PK"){const z=await JSZip.loadAsync(file);text=(await Promise.all(z.file(/\.kml$/i).map(x=>x.async('string'))))}else text=[await file.text()];
lines=[];pts=[];
for(const t of text)for(const pm of new DOMParser().parseFromString(t,'text/xml').getElementsByTagName('Placemark')){const n=pm.getElementsByTagName('name')[0]?.textContent.trim()||'Sin nombre';
for(const l of pm.getElementsByTagName('LineString')){const c=coords(l.getElementsByTagName('coordinates')[0]?.textContent||'');if(c.length>1)lines.push({n,c})}
for(const p of pm.getElementsByTagName('Point')){const c=coords(p.getElementsByTagName('coordinates')[0]?.textContent||'');if(c[0])pts.push({n,p:c[0]})}}
if(!lines.length)throw 0;
$('r').replaceChildren(...lines.map((l,i)=>new Option(l.n+' ('+Math.round(len(l.c))+' m)',i)));
$('msg').textContent=lines.length+' trazados y '+pts.length+' puntos cargados.';$('app').hidden=false;build()}
catch(err){console.error(err);$('app').hidden=true;$('msg').textContent=err===0?'El archivo abrió, pero no tiene rutas (líneas).':'Error al abrir: '+err.message}};
const len=c=>c.reduce((s,p,i)=>i?s+dist(c[i-1],p):0,0);
function build(){custom=null;fit=true;let c=[...lines[$('r').value].c];const used=new Set([+$('r').value]);forks=false;
if($('join').checked)for(const atEnd of[true,false]){for(;;){const end=atEnd?c[c.length-1]:c[0],hits=[];
lines.forEach((l,i)=>{if(used.has(i))return;if(dist(end,l.c[0])<15)hits.push([i,l.c]);else if(dist(end,l.c[l.c.length-1])<15)hits.push([i,[...l.c].reverse()])});
if(hits.length!==1){if(hits.length>1)forks=true;break}
used.add(hits[0][0]);const s=hits[0][1];c=atEnd?c.concat(s):[...s].reverse().concat(c)}}
path=c;cum=[0];for(let i=1;i<c.length;i++)cum[i]=cum[i-1]+dist(c[i-1],c[i]);
const name=p=>{const q=pts.map(x=>[dist(x.p,p),x.n]).sort((a,b)=>a[0]-b[0])[0];return q&&q[0]<50?' – '+q[1]:''};
$('node').replaceChildren(new Option('A'+name(c[0]),0),new Option('B'+name(c[c.length-1]),1));
fillFrom()}
function project(p){let best={d:1e12,s:0};const k=Math.cos(p[0]*Math.PI/180);
for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=(b[1]-a[1])*k,dy=b[0]-a[0];
const t=Math.max(0,Math.min(1,(((p[1]-a[1])*k)*dx+(p[0]-a[0])*dy)/(dx*dx+dy*dy||1)));
const q=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],d=dist(p,q);
if(d<best.d)best={d,s:cum[i-1]+t*(cum[i]-cum[i-1])}}return best}
let near=[];
function fillFrom(){near=pts.map(x=>({n:x.n,p:x.p,...project(x.p)})).filter(x=>x.d<30).sort((a,b)=>a.s-b.s);
$('from').replaceChildren(new Option('El nodo','node'),new Option('El cliente','client'),...near.map((x,i)=>new Option(x.n,i)));setMap();calc()}
function at(s){let i=1;while(i<cum.length-1&&cum[i]<s)i++;const t=(s-cum[i-1])/(cum[i]-cum[i-1]||1),a=path[i-1],b=path[i];return[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]}
function calc(){const total=cum[cum.length-1],nodeS=+$('node').value?total:0,cliS=total-nodeS,f=$('from').value;
if(f==='node')toClient=true;if(f==='client')toClient=false;
$('tc').className=toClient?'on':'';$('tn').className=toClient?'':'on';
const start=f==='node'?nodeS:f==='client'?cliS:f==='c'?custom.s:near[f].s,goal=toClient?cliS:nodeS,dir=Math.sign(goal-start);
const otdr=Math.max(0,+$('m').value||0),k=1+Math.max(0,+$('h').value||0)/100,res=Math.max(0,+$('res').value||0);
let left=otdr,pos=start,inRes=null;
const stops=near.filter(x=>/reserva/i.test(x.n)&&(x.s-start)*dir>0).sort((a,b)=>(a.s-b.s)*dir);
for(const x of stops){const need=Math.abs(x.s-pos)*k;if(left<=need)break;left-=need;pos=x.s;if(left<=res){inRes=x;left=0;break}left-=res}
let target=pos+dir*left/k;const over=(target-goal)*dir>0.5||(!dir&&otdr>0);if(over)target=goal;
const p=at(target),ll=p[0].toFixed(6)+', '+p[1].toFixed(6);
const o=$('out');o.replaceChildren();const add=t=>{const d=document.createElement('div');d.textContent=t;o.append(d);return d};
if(forks)add('Ojo: la ruta tiene una bifurcación y la unión se detuvo ahí. Elige el ramal en “Ruta”.');
add('Ruta: '+Math.round(total)+' m en el mapa.');
if(!otdr){add('Escribe los metros para ubicar el punto.')}else{
if(over)add('El metraje pasa del final en ese sentido. Muestro el extremo; revisa la ruta o el sentido.');
if(inRes)add('El evento cae dentro de la reserva: '+inRes.n);
add('Punto: '+ll);add('Distancia sobre el mapa desde tu inicio: '+Math.round(Math.abs(target-start))+' m');
const before=near.filter(x=>x.s<=target).pop(),after=near.find(x=>x.s>target);
for(const x of[before,after])if(x)add('A '+Math.round(Math.abs(x.s-target))+' m de '+x.n);
const a=document.createElement('a');a.href='https://www.google.com/maps/search/?api=1&query='+p[0].toFixed(6)+','+p[1].toFixed(6);a.target='_blank';a.rel='noopener';a.textContent='Abrir el punto en Google Maps';add('').append(a);
const ge=a.cloneNode();ge.href='https://earth.google.com/web/search/'+p[0].toFixed(6)+','+p[1].toFixed(6);ge.textContent='Abrir el punto en Google Earth';add('').append(ge)}
draw(nodeS,start,otdr?target:null)}
let map,lib,ready=false,custom=null,fit=true,base=[],objs=[],me=null,meM,watch,seen;
const G=p=>({lat:p[0],lng:p[1],altitude:0});
async function setMap(){if(map){if(seen!==lines)fillData();return}
if(!window.google?.maps){$('map').textContent='Pega tu clave arriba y toca “Cargar mapa”.';return}
if(lib)return;lib=true;
try{lib=await google.maps.importLibrary('maps3d');({PinElement:Pin}=await google.maps.importLibrary('marker'));$('map').textContent='';
map=new lib.Map3DElement({center:G(path[0]),range:600,tilt:65,heading:0,mode:'HYBRID',gestureHandling:'GREEDY'});map.style.height='100%';$('map').append(map);
map.addEventListener('gmp-click',e=>{e.preventDefault();if(!e.position)return;tap([e.position.lat,e.position.lng])});
map.addEventListener('gmp-error',()=>$('msg').textContent='Google no pudo mostrar el 3D en este equipo o con esta clave.');
ready=true;fillData();calc()}catch(err){lib=null;$('msg').textContent='Error del mapa 3D: '+err.message}}
const off=(p,q)=>{const k=Math.cos(p[0]*Math.PI/180);let m=1e12;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],dx=(b[1]-a[1])*k,dy=b[0]-a[0];
const t=Math.max(0,Math.min(1,((p[1]-a[1])*k*dx+(p[0]-a[0])*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,dist(p,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]))}return m};
function tap(p){if(off(p,path)>15){const i=lines.findIndex(l=>off(p,l.c)<15);if(i>=0){$('r').value=i;build();return}}setStart(p,'Punto tocado en el mapa')}
function line(c,color,w){const l=new lib.Polyline3DElement({strokeColor:color,strokeWidth:w,altitudeMode:'CLAMP_TO_GROUND',drawsOccludedSegments:true});l.path=c.map(G);map.append(l);return l}
const STYLE={nodo:['#1e40ff','N',1.6],cliente:['#16a34a','C',1.2],evento:['#e91e63','!',1.8],inicio:['#ff8f00','I',1.2],yo:['#111111','YO',1.3],otro:['#ffb300','',0.7],empalme:['#7c3aed','E',1.4]};
let Pin;
const kind=n=>{const t=n.toLowerCase(),has=id=>$(id).value.toLowerCase().split(',').map(w=>w.trim()).filter(Boolean).some(w=>t.includes(w));return has('kn')?'nodo':has('kc')?'cliente':'otro'};
function mark(p,label,k='otro'){const m=new lib.Marker3DElement({position:G(p),label,altitudeMode:'CLAMP_TO_GROUND'});
const[c,g,z]=STYLE[k];m.append(new Pin({background:c,borderColor:'#ffffff',glyphColor:'#ffffff',glyph:g,scale:z}));map.append(m);return m}
function list(){const q=$('q').value.toLowerCase().trim(),all=pts.map(x=>({...x,k:kind(x.n)}));
const found=all.filter(x=>q?x.n.toLowerCase().includes(q):x.k!=='otro').sort((a,b)=>(a.k!=='nodo')-(b.k!=='nodo'));
const head=document.createElement('p');head.textContent=all.filter(x=>x.k==='nodo').length+' nodos y '+all.filter(x=>x.k==='cliente').length+' clientes reconocidos. Mostrando '+Math.min(found.length,60)+' de '+found.length+'.';
$('list').replaceChildren(head,...found.slice(0,60).map(x=>{const row=document.createElement('div');row.className='two';
const see=document.createElement('button');see.textContent=(x.k==='nodo'?'N · ':x.k==='cliente'?'C · ':'')+x.n;
see.onclick=()=>{if(!ready)return;map.center=G(x.p);map.range=250;objs.push(mark(x.p,x.n,x.k));$('map').scrollIntoView({behavior:'smooth'})};
const go=document.createElement('button');go.textContent='Medir desde aquí';go.onclick=()=>setStart(x.p,x.n);row.append(see,go);return row}))}
function fillData(){seen=lines;base.forEach(o=>o.remove());base=lines.map(l=>line(l.c,'#ffffff',3));list()}
function setStart(p,n){const q=project(p);custom={s:q.s};
let o=$('from').querySelector('[value=c]');if(!o){o=new Option('','c');$('from').append(o)}
o.text=n+' (a '+Math.round(q.d)+' m de la ruta)';$('from').value='c';calc()}
function draw(nodeS,start,target){if(!ready)return;objs.forEach(o=>o.remove());
const focus=at(target!==null?target:start);
objs=[line(path,'#00e5ff',5),mark(at(nodeS),'Nodo (extremo)','nodo'),mark(at(cum[cum.length-1]-nodeS),'Cliente (extremo)','cliente'),mark(at(start),'Inicio','inicio')];
if(target!==null)objs.push(mark(focus,'EVENTO','evento'));
const all=pts.map(x=>({...x,k:kind(x.n),d:dist(x.p,focus)})).sort((a,b)=>a.d-b.d);
[...all.filter(x=>x.k==='nodo').slice(0,30),...all.filter(x=>x.k==='cliente').slice(0,60),...all.filter(x=>x.k==='otro'&&x.d<150).slice(0,20)].forEach(x=>objs.push(mark(x.p,x.n,x.k)));
if(fit||target!==null){map.center=G(focus);map.range=fit?900:350;fit=false}}
function loadG(){const k=$('key').value.trim();if(!k)return;try{localStorage.setItem('gk',k)}catch{}
if(window.google?.maps){location.reload();return}
const c=document.createElement('script');c.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(k)+'&v=beta&loading=async&callback=gReady&language=es&region=CO';
c.onerror=()=>$('msg').textContent='No pude conectar con Google.';document.head.append(c)}
window.gReady=()=>{$('msg').textContent='Google conectado.';if(path.length)setMap()};
window.gm_authFailure=()=>$('msg').textContent='Google rechazó la clave.';
$('go').onclick=loadG;
try{$('key').value=localStorage.getItem('gk')||'';if($('key').value)loadG()}catch{}
function locate(then){if(watch!==undefined&&me){then();return}
let first=true;watch=navigator.geolocation.watchPosition(g=>{me=[g.coords.latitude,g.coords.longitude];
if(ready){if(meM)meM.position=G(me);else meM=mark(me,'Estoy aquí','yo')}
if(first){first=false;then()}},()=>{watch=undefined;alert('No pude leer tu ubicación. Revisa el permiso del navegador.')},{enableHighAccuracy:true})}
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{$('m').value=Math.max(0,(+$('m').value||0)+ +b.dataset.d);calc()});
$('gps').onclick=()=>navigator.geolocation.getCurrentPosition(g=>setStart([g.coords.latitude,g.coords.longitude],'Mi ubicación'),()=>alert('No pude leer el GPS. Revisa el permiso, o toca tu posición en el mapa.'));
$('r').onchange=$('join').onchange=build;
$('node').onchange=$('from').onchange=$('m').oninput=$('h').oninput=$('res').oninput=calc;
$('tc').onclick=()=>{toClient=true;if($('from').value==='client')$('from').value='node';calc()};
$('tn').onclick=()=>{toClient=false;if($('from').value==='node')$('from').value='client';calc()};
$('me').onclick=()=>locate(()=>{if(ready){map.center=G(me);map.range=250}});
$('gps').onclick=()=>locate(()=>setStart(me,'Mi ubicación'));
$('q').oninput=list;$('kn').onchange=$('kc').onchange=()=>{list();if(path.length)calc()};

let stops=[],ti=-1,tkey='',timer,tmark,evS=null;
const d0=draw;draw=function(a,b,c){d0(a,b,c);tour(a,b,c)};
function stop(){clearInterval(timer);timer=0;$('play').textContent='Reproducir'}
function tour(nodeS,start,target){const total=cum[cum.length-1],goal=toClient?total-nodeS:nodeS,dir=Math.sign(goal-start);
const k=1+Math.max(0,+$('h').value||0)/100,res=Math.max(0,+$('res').value||0),otdr=Math.max(0,+$('m').value||0);
const words=$('ke').value.toLowerCase().split(',').map(w=>w.trim()).filter(Boolean);
const ahead=near.filter(x=>(x.s-start)*dir>1).sort((a,b)=>(a.s-b.s)*dir);
let list=ahead.filter(x=>words.some(w=>x.n.toLowerCase().includes(w)));const all=!list.length;if(all)list=ahead;
const rs=ahead.filter(x=>/reserva/i.test(x.n));
stops=list.map(x=>({...x,f:Math.abs(x.s-start)*k+res*rs.filter(r=>(x.s-r.s)*dir>0).length}));
const key=start+'|'+dir+'|'+stops.length+'|'+total;if(key!==tkey){tkey=key;ti=-1;stop()}evS=target;
const side=toClient?'el cliente':'el nodo',what=all?'puntos (no hallé empalmes por nombre)':'empalmes';
let text=stops.length+' '+what+' hacia '+side+'.';
if(otdr&&stops.length){const i=stops.findIndex(x=>x.f>=otdr);
if(i<0)text='El daño queda después del último punto ('+stops[stops.length-1].n+'). Revisa ruta, sentido o metraje.';
else{const a=i?stops[i-1]:{n:'tu poste',f:0},b=stops[i];text='Daño entre '+a.n+' y '+b.n+': a '+Math.round(otdr-a.f)+' m del primero y '+Math.round(b.f-otdr)+' m antes del segundo.'}}
$('tsum').textContent=text;render()}
function render(){const from=Math.max(0,ti-10);$('tl').replaceChildren(...stops.slice(from,from+80).map((x,j)=>{const i=from+j,b=document.createElement('button');
b.textContent=(i+1)+'. '+x.n+' – '+Math.round(x.f)+' m';b.className=i===ti?'on':'';b.onclick=()=>{stop();go(i)};return b}))}
function go(i){if(!stops.length)return;ti=Math.max(0,Math.min(stops.length-1,i));render();if(!ready)return;
const x=stops[ti];if(tmark)tmark.remove();tmark=mark(x.p,(ti+1)+'. '+x.n+' ('+Math.round(x.f)+' m)','empalme');map.center=G(x.p);map.range=220}
$('next').onclick=()=>{stop();go(ti+1)};$('prev').onclick=()=>{stop();go(ti-1)};
$('play').onclick=()=>{if(timer){stop();return}$('play').textContent='Pausar';const otdr=+$('m').value||0;
const step=()=>{if(ti>=stops.length-1){stop();return}go(ti+1);if(otdr&&stops[ti].f>=otdr)stop()};step();timer=setInterval(step,3000)};
$('ev').onclick=()=>{stop();if(ready&&evS!==null){map.center=G(at(evS));map.range=200}};
$('ke').onchange=()=>calc();
const lab=(id,t)=>{const l=document.querySelector('label[for='+id+']');l.textContent=t;return l};
const side=$('tc').parentElement;side.previousElementSibling.textContent='¿Hacia dónde está el daño?';
[lab('from','Estoy en (toca tu poste en el mapa o elígelo)'),$('from'),side.previousElementSibling,side,lab('m','Metros que marca el OTDR'),$('m')].forEach(e=>$('map').before(e));
const cfg=document.createElement('details');cfg.innerHTML='<summary>Ajustes (clave, palabras, reservas)</summary>';
cfg.open=!$('key').value;$('f').after(cfg);
for(const id of['key','kn','kc','ke','h','res']){const l=document.querySelector('label[for='+id+']');if(l)cfg.append(l);cfg.append($(id));if(id==='key')cfg.append($('go'))}
const awake=()=>{if(document.visibilityState==='visible')navigator.wakeLock?.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',awake);document.addEventListener('click',awake,{once:true});

// Nodo principal: busca el camino por las rutas del KMZ
let G0,Gfor,main=null,cli=null,lastP=null;
try{main=JSON.parse(localStorage.getItem('np'))}catch{}
function snap(p,a,b){const k=Math.cos(p[0]*Math.PI/180),dx=(b[1]-a[1])*k,dy=b[0]-a[0];
const t=Math.max(0,Math.min(1,((p[1]-a[1])*k*dx+(p[0]-a[0])*dy)/(dx*dx+dy*dy||1)));return{t,q:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]}}
function graph(){const P=[],id=new Map(),adj=[],E=[],cuts=new Map();
const v=p=>{const key=p[0].toFixed(6)+','+p[1].toFixed(6);if(!id.has(key)){id.set(key,P.length);P.push(p);adj.push([])}return id.get(key)};
const link=(a,b)=>{if(a===b)return;const d=dist(P[a],P[b]);adj[a].push([b,d]);adj[b].push([a,d]);E.push([a,b])};
lines.forEach((l,li)=>[l.c[0],l.c[l.c.length-1]].forEach(e=>lines.forEach((m,mi)=>{if(mi===li)return;let best;
for(let i=1;i<m.c.length;i++){const a=m.c[i-1],b=m.c[i];
if(e[0]<Math.min(a[0],b[0])-2e-4||e[0]>Math.max(a[0],b[0])+2e-4||e[1]<Math.min(a[1],b[1])-2e-4||e[1]>Math.max(a[1],b[1])+2e-4)continue;
const s=snap(e,a,b),d=dist(e,s.q);if(d<15&&(!best||d<best.d))best={d,i,...s}}
if(best){const key=mi+':'+best.i;if(!cuts.has(key))cuts.set(key,[]);cuts.get(key).push({t:best.t,q:best.q,e})}})));
lines.forEach((l,li)=>{for(let i=1;i<l.c.length;i++){let prev=v(l.c[i-1]);
for(const c of(cuts.get(li+':'+i)||[]).sort((a,b)=>a.t-b.t)){const n=v(c.q);link(prev,n);link(v(c.e),n);prev=n}link(prev,v(l.c[i]))}});
return{P,adj,E}}
function route(from,to){if(Gfor!==lines){G0=graph();Gfor=lines}const{P,adj,E}=G0;
const near1=p=>{let best;for(const[a,b]of E){const s=snap(p,P[a],P[b]),d=dist(p,s.q);if(!best||d<best.d)best={d,a,b,q:s.q}}return best};
const s=near1(from),t=near1(to);if(!s||s.d>60||t.d>60)return null;
if((s.a===t.a&&s.b===t.b)||(s.a===t.b&&s.b===t.a))return[s.q,t.q];
const D=P.map(()=>Infinity),prev=[],H=[];
const push=(d,n)=>{let i=H.push([d,n])-1;while(i){const j=(i-1)>>1;if(H[j][0]<=d)break;[H[i],H[j]]=[H[j],H[i]];i=j}};
const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[i][0])break;[H[i],H[c]]=[H[c],H[i]];i=c}}return top};
for(const n of[s.a,s.b]){D[n]=dist(s.q,P[n]);push(D[n],n)}
while(H.length){const[d,n]=pop();if(d>D[n])continue;for(const[m,w]of adj[n])if(d+w<D[m]){D[m]=d+w;prev[m]=n;push(D[m],m)}}
const end=D[t.a]+dist(P[t.a],t.q)<D[t.b]+dist(P[t.b],t.q)?t.a:t.b;if(D[end]===Infinity)return null;
const out=[t.q];for(let n=end;n!==undefined;n=prev[n])out.push(P[n]);out.push(s.q);return out.reverse()}
const box=document.createElement('div');box.innerHTML='<p id="np"></p><div class="two"><button id="isn">Es el nodo principal</button><button id="isc">Es el cliente</button></div><button id="clr">Quitar nodo y cliente</button>';$('map').after(box);
function status(t){$('np').textContent=t||('Nodo principal: '+(main?'marcado':'sin marcar')+'. Cliente: '+(cli?'marcado':'sin marcar')+'. Toca un punto y usa un botón.')}
const set0=setStart,tap0=tap;
function follow(p,n){const r=route(main,cli||p);if(!r||r.length<2){status('No hallé camino por las rutas. Revisa que las líneas se toquen.');return false}
path=r;cum=[0];for(let i=1;i<r.length;i++)cum[i]=cum[i-1]+dist(r[i-1],r[i]);
$('node').replaceChildren(new Option('A – Nodo principal',0));fit=false;fillFrom();set0(p,n);
status(project(p).d>15?'Ojo: ese punto no está en el camino del nodo al cliente.':'Camino desde el nodo principal. Verifica que sea el que sigue tu hilo.');return true}
setStart=function(p,n){lastP=p;if(main)follow(p,n);else set0(p,n)};
tap=function(p){if(main)setStart(p,'Punto tocado en el mapa');else tap0(p)};
const mark1=which=>{if(!lastP){status('Primero toca un punto en el mapa o usa “Medir desde aquí” en la lista.');return}
if(which==='n'){main=lastP;cli=null;try{localStorage.setItem('np',JSON.stringify(main))}catch{}}else{if(!main){status('Marca primero el nodo principal.');return}cli=lastP}
follow(lastP,which==='n'?'Nodo principal':'Cliente')};
$('isn').onclick=()=>mark1('n');$('isc').onclick=()=>mark1('c');
$('clr').onclick=()=>{main=cli=null;try{localStorage.removeItem('np')}catch{}build();status()};
status();

// Mapa, botones y pantalla
const $=id=>document.getElementById(id);
let lib,Pin,map,me=null,node=null,side='node',aiming=false,drawn=[],ok=false,all=[];
const G3=p=>({lat:p[0],lng:p[1],altitude:0}),say=t=>$('out').textContent=t;
try{node=JSON.parse(localStorage.getItem('np'));$('key').value=localStorage.getItem('gk')||''}catch{}
$('f').onchange=async e=>{const file=e.target.files[0];if(!file)return;say('Leyendo…');
try{await leerKMZ(file);
if(!lines.length){say('Ese archivo no tiene rutas (líneas).');return}
listKMZ();
const mc=pts.find(x=>/media\s*commerce/i.test(x.n));if(mc)node=mc.p;
ready_()}catch(err){say('Error al abrir: '+err.message)}};
function ready_(){ok=false;if(!lines.length)return;
if(!map){say('Rutas leídas. Falta cargar el mapa en Ajustes.');return}
all.forEach(o=>o.remove());all=lines.map(l=>line(l.c,'#ffffff',2));
if(!node){say('Toca “Poner cursor”, marca el nodo de Media Commerce y luego, en Ajustes, “Fijar nodo aquí”.');map.center=G3(lines[0].c[0]);return}
ok=tree(node);if(!ok){say('El nodo está lejos de las rutas. Vuelve a fijarlo.');return}
map.center=G3(me||node);render()}
function line(c,color,w){const l=new lib.Polyline3DElement({strokeColor:color,strokeWidth:w,altitudeMode:'CLAMP_TO_GROUND',drawsOccludedSegments:true});l.path=c.map(G3);map.append(l);return l}
function mark(p,label,color){const m=new lib.Marker3DElement({position:G3(p),label,altitudeMode:'CLAMP_TO_GROUND'});m.append(new Pin({background:color,borderColor:'#fff',glyphColor:'#fff'}));map.append(m);return m}
function render(){drawn.forEach(o=>o.remove());drawn=[];$('hits').replaceChildren();go_(me);if(!map)return;
if(node)drawn.push(mark(node,'Nodo Media Commerce','#1e40ff'));
if(me)drawn.push(mark(me,'Aquí estoy','#111111'));
$('tn').className=side==='node'?'on':'';$('tc').className=side==='node'?'':'on';
if(!ok||!me){if(ok)say('Pon el cursor o usa “Ubicarme”.');return}
const s=sides(me);if(!s){say('Tu punto no conecta con el nodo. Hay un corte en el trazado del KMZ.');return}
const m=+$('m').value||0,k=1+(+$('h').value||0)/100,r=+$('r').value||0,total=length(s.node);
let text=(s.off>30?'Ojo: estás a '+Math.round(s.off)+' m de la ruta. ':'')+'Al nodo: '+Math.round(total)+' m en el mapa.';
const paths=side==='node'?[s.node]:s.client;
if(!m){drawn.push(line(side==='node'?s.node.map(x=>x.p):[s.node[0].p],'#00e5ff',7));say(text+' Escribe los metros del OTDR.');return}
const hits=[],seen=new Set();for(const path of paths){const h=walk(path,m,k,r);if(!h)continue;const key=h.p.map(v=>v.toFixed(5)).join();if(!seen.has(key)){seen.add(key);hits.push(h)}}
if(!hits.length){say(text+' Los '+m+' m pasan del final de la ruta hacia ese lado.');return}
hits.slice(0,8).forEach((h,i)=>{drawn.push(line([...h.line,h.p],'#00e5ff',7),mark(h.p,'Daño '+(hits.length>1?i+1+' ':'')+'('+m+' m)','#e91e63'))});
go_(hits[0].p);if(hits.length>1)hits.slice(0,8).forEach((h,i)=>$('hits').append(btn('Daño '+(i+1),()=>{go_(h.p);view(h.p)})));
const near=pts.map(x=>[dist(x.p,hits[0].p),x.n]).sort((a,b)=>a[0]-b[0])[0];
say(text+(hits.length>1?' Hay '+hits.length+' ramales posibles: revisa cada “Daño”.':' Daño marcado'+(near?', a '+Math.round(near[0])+' m en línea recta de '+near[1]:'')+'.'));
map.center=G3(hits[0].p);map.range=300}
function place(p){me=p;map.center=G3(p);map.range=300;render()}
window.gReady=async()=>{try{lib=await google.maps.importLibrary('maps3d');({PinElement:Pin}=await google.maps.importLibrary('marker'));
map=new lib.Map3DElement({center:G3(node||[4.8133,-75.6961]),range:2000,tilt:45,mode:'HYBRID',gestureHandling:'GREEDY'});$('map').append(map);
map.addEventListener('gmp-click',e=>{e.preventDefault();if(!aiming||!e.position)return;aiming=false;$('cur').className='';place([e.position.lat,e.position.lng])});
if(lines.length)ready_();else say('Mapa listo. Carga el KMZ en Ajustes.')}catch(err){say('Error del mapa: '+err.message)}};
window.gm_authFailure=()=>say('Google rechazó la clave.');
function loadG(){const k=$('key').value.trim();if(!k||map)return;try{localStorage.setItem('gk',k)}catch{}
const c=document.createElement('script');c.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(k)+'&v=beta&loading=async&callback=gReady&language=es&region=CO';c.onerror=()=>say('Sin conexión con Google.');document.head.append(c)}
$('go').onclick=loadG;loadG();
$('cur').onclick=()=>{aiming=!aiming;$('cur').className=aiming?'on':'';if(aiming)say('Toca en el mapa el poste donde estás.')};
$('gps').onclick=()=>{if(!map)return say('Carga primero el mapa.');say('Buscando GPS…');navigator.geolocation.getCurrentPosition(g=>place([g.coords.latitude,g.coords.longitude]),()=>say('No pude leer el GPS. Usa “Poner cursor”.'),{enableHighAccuracy:true,timeout:15000})};
$('tn').onclick=()=>{side='node';render()};$('tc').onclick=()=>{side='client';render()};
$('m').oninput=$('h').oninput=$('r').oninput=render;
$('fix').onclick=()=>{if(!me)return say('Primero pon el cursor sobre el nodo.');node=me;me=null;try{localStorage.setItem('np',JSON.stringify(node))}catch{}ready_()};

// Navegación y contenido del KMZ
function go_(p){$('nav').hidden=!p;if(!p)return;const c=p[0].toFixed(6)+','+p[1].toFixed(6);
$('gm').href='https://www.google.com/maps/dir/?api=1&destination='+c;
$('wz').href='https://waze.com/ul?ll='+c+'&navigate=yes';
$('ge').href='https://earth.google.com/web/search/'+c}
function view(p){if(map){map.center=G3(p);map.range=300}}
function btn(t,fn){const b=document.createElement('button');b.textContent=t;b.onclick=fn;return b}
let sel;
function listKMZ(){const box=$('kmz'),head=document.createElement('p');
head.textContent=fileName+': '+lines.length+' rutas y '+pts.length+' puntos.';box.replaceChildren(head);
const groups=new Map();for(const x of[...lines,...pts]){if(!groups.has(x.f))groups.set(x.f,[]);groups.get(x.f).push(x)}
for(const[name,items]of groups){const d=document.createElement('details'),s=document.createElement('summary');s.textContent=name+' ('+items.length+')';d.append(s);
d.ontoggle=()=>{if(!d.open||d.children.length>1)return;for(const x of items){
const label=x.c?'Ruta: '+x.n+' – '+Math.round(x.c.reduce((t,p,i)=>i?t+dist(x.c[i-1],p):0,0))+' m':x.n;
d.append(btn(label,()=>{const p=x.p||x.c[0];go_(p);if(!map)return;if(sel)sel.remove();sel=x.c?line(x.c,'#ffd60a',9):mark(p,x.n,'#f59e0b');view(p)}))}};
box.append(d)}}

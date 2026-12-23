// Distancias, caminos desde el nodo y metraje
let lines=[],pts=[];
function dist(a,b){const k=Math.PI/180,x=Math.sin((b[0]-a[0])*k/2),y=Math.sin((b[1]-a[1])*k/2);
return 12742000*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*k)*Math.cos(b[0]*k)*y*y))}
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
let G,D,prev,extra;
function nearest(p){let best;for(const[a,b]of G.E){const s=snap(p,G.P[a],G.P[b]),d=dist(p,s.q);if(!best||d<best.d)best={d,a,b,q:s.q}}return best}
// Árbol de caminos más cortos desde el nodo
function tree(node){G=graph();const n=nearest(node);if(!n||n.d>150)return false;
D=G.P.map(()=>Infinity);prev=[];const open=new Set();
for(const v of[n.a,n.b]){D[v]=dist(n.q,G.P[v]);open.add(v)}
const H=[...open].map(v=>[D[v],v]);
const push=(d,v)=>{let i=H.push([d,v])-1;while(i){const j=(i-1)>>1;if(H[j][0]<=d)break;[H[i],H[j]]=[H[j],H[i]];i=j}};
const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=H[i][0])break;[H[i],H[c]]=[H[c],H[i]];i=c}}return top};
H.sort((a,b)=>a[0]-b[0]);
while(H.length){const[d,v]=pop();if(d>D[v])continue;for(const[w,l]of G.adj[v])if(d+l<D[w]){D[w]=d+l;prev[w]=v;push(D[w],w)}}
extra=new Map();for(const x of pts)if(/reserva/i.test(x.n)){const e=nearest(x.p);if(e&&e.d<20){const key=Math.min(e.a,e.b)+'-'+Math.max(e.a,e.b);extra.set(key,(extra.get(key)||0)+1)}}
return true}
const res_=(a,b)=>a===undefined||b===undefined?0:extra.get(Math.min(a,b)+'-'+Math.max(a,b))||0;
// Avanza m metros de fibra por un camino [{p,v}]
function walk(path,m,k,r){let left=m;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],L=dist(a.p,b.p),f=L*k+res_(a.v,b.v)*r;
if(left<=f){const t=f?left/f:0;return{p:[a.p[0]+t*(b.p[0]-a.p[0]),a.p[1]+t*(b.p[1]-a.p[1])],line:path.slice(0,i).map(x=>x.p)}}left-=f}return null}
const length=path=>path.reduce((s,x,i)=>i?s+dist(path[i-1].p,x.p):0,0);
function sides(me){const s=nearest(me);if(!s||D[s.a]===Infinity)return null;
const da=D[s.a]+dist(s.q,G.P[s.a]),db=D[s.b]+dist(s.q,G.P[s.b]),up=da<=db?s.a:s.b,down=up===s.a?s.b:s.a;
const node=[{p:s.q,v:down}];for(let v=up;v!==undefined;v=prev[v])node.push({p:G.P[v],v});
const kids=[];prev.forEach((u,v)=>(kids[u]||=[]).push(v));
const client=[];const go=(v,path)=>{const next=(kids[v]||[]).filter(w=>w!==up);if(!next.length||path.length>5000){client.push(path);return}
for(const w of next)go(w,[...path,{p:G.P[w],v:w}])};
go(down,[{p:s.q,v:up},{p:G.P[down],v:down}]);
return{off:s.d,node,client}}

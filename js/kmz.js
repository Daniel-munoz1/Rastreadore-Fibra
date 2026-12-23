// Lectura de archivos KMZ y KML
const coords=t=>t.trim().split(/\s+/).map(s=>{const p=s.split(',').map(Number);return[p[1],p[0]]}).filter(p=>isFinite(p[0])&&isFinite(p[1]));
let fileName="";
async function leerKMZ(file){fileName=file.name;let texts;
if((await file.slice(0,2).text())==='PK'){const z=await JSZip.loadAsync(file);texts=await Promise.all(z.file(/\.kml$/i).map(x=>x.async('string')))}else texts=[await file.text()];
lines=[];pts=[];
for(const t of texts)for(const pm of new DOMParser().parseFromString(t,'text/xml').getElementsByTagName('Placemark')){const n=pm.getElementsByTagName('name')[0]?.textContent.trim()||'Sin nombre';
const f=pm.parentElement?.querySelector(':scope > name')?.textContent.trim()||'General';
for(const l of pm.getElementsByTagName('LineString')){const c=coords(l.getElementsByTagName('coordinates')[0]?.textContent||'');if(c.length>1)lines.push({n,f,c})}
for(const p of pm.getElementsByTagName('Point')){const c=coords(p.getElementsByTagName('coordinates')[0]?.textContent||'');if(c[0])pts.push({n,f,p:c[0]})}}
}

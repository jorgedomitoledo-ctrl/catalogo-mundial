import fs from 'node:fs/promises';
const HOME='https://tcc918-q.x.yupoo.com/albums';
const MAX_ALBUMS=220;
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125 Safari/537.36';
const cats=['Selecciones','Liga MX','Premier League','LaLiga','Serie A','Bundesliga','Sudaderas','Rompevientos','Otros'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const abs=u=>!u?'':u.startsWith('//')?'https:'+u:u.startsWith('/')?'https://tcc918-q.x.yupoo.com'+u:u;
function strip(s=''){return s.replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()}
function clean(s=''){return strip(s).replace(/[\u4e00-\u9fff]/g,'').replace(/^\d+\s*/,'').replace(/\s+/g,' ').trim()||strip(s)||'Producto disponible'}
function categoryOf(name,source=''){const s=(name+' '+source).toLowerCase();
 if(/méxico|mexico|america|tigres|monterrey|chivas|pumas|toluca|cruz azul|liga mx|墨西哥/.test(s)) return 'Liga MX';
 if(/national|国家队|argentina|brasil|brazil|francia|france|germany|alemania|italia|italy|españa|spain|japan|japón|croacia|portugal|usa|estados unidos/.test(s)) return 'Selecciones';
 if(/real madrid|barcelona|barça|barca|atlético|atletico|sevilla|valencia|laliga|皇马/.test(s)) return 'LaLiga';
 if(/manchester|united|city|liverpool|arsenal|chelsea|tottenham|premier/.test(s)) return 'Premier League';
 if(/milan|inter|juventus|napoli|roma|serie a|那不勒斯/.test(s)) return 'Serie A';
 if(/bayern|dortmund|leverkusen|bundesliga/.test(s)) return 'Bundesliga';
 if(/sudadera|hoodie|卫衣/.test(s)) return 'Sudaderas';
 if(/rompevientos|windbreaker|trench|风衣/.test(s)) return 'Rompevientos';
 return 'Otros';
}
async function get(url){const r=await fetch(url,{headers:{'user-agent':UA,'accept':'text/html,*/*'}}); if(!r.ok) throw new Error(`${r.status} ${url}`); return await r.text();}
function linksFromHome(html){const out=[]; const re=/<a\b[^>]*href=["']([^"']*\/albums\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi; let m; while((m=re.exec(html))){let href=abs(m[1]);let text=strip(m[2]); if(!href.includes('/albums/')) continue; if(/login|register|home|album/i.test(text)) continue; out.push({url:href,title:text});} return [...new Map(out.map(x=>[x.url,x])).values()].slice(0,MAX_ALBUMS)}
function imageFrom(html){const candidates=[]; for(const re of [/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,/<img[^>]+(?:data-src|src)=["']([^"']+)["']/ig]){let m; while((m=re.exec(html))) candidates.push(abs(m[1]));}
 return candidates.find(u=>/yupoo|alicdn|photo|pic|image|img/i.test(u)&&!/(logo|avatar|qrcode|blank|layout)/i.test(u))||'';
}
async function main(){let home=await get(HOME); let albumLinks=linksFromHome(home); const products=[]; for(const [i,a] of albumLinks.entries()){try{let html=await get(a.url); products.push({name:clean(a.title),category:categoryOf(a.title),image:imageFrom(html),source:a.url}); if(i%20===0) console.log(`Leídos ${i+1}/${albumLinks.length}`); await sleep(300);}catch(e){console.warn('No se pudo leer',a.url,e.message)}}
 const seen=new Set(); const cleanProducts=products.filter(p=>{const k=p.name.toLowerCase(); if(seen.has(k)||p.name.length<2) return false; seen.add(k); return true;}).map(({source,...p})=>p);
 await fs.writeFile('catalog.json',JSON.stringify({updated:new Date().toISOString(),products:cleanProducts},null,2)); console.log(`Catálogo generado: ${cleanProducts.length} productos`);
}
main().catch(e=>{console.error(e); process.exit(1)});

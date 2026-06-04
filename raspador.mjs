import fs from 'node:fs/promises';

const fuentes = [
  { categoria: 'Liga MX', url: 'https://x.yupoo.com/photos/xixifu-007/categories/3901635?page=1' },
  { categoria: 'Liga MX', url: 'https://x.yupoo.com/photos/xixifu-007/categories/3901635?page=2' },
  { categoria: 'Liga MX proveedor 2', url: 'https://tcc918-q.x.yupoo.com/categories/4879861' },
  { categoria: 'Conjunto mexicano', url: 'https://hrtz522.x.yupoo.com/albums/197076918?uid=1' },
  { categoria: 'Copa Mundial 25/26', url: 'https://x.yupoo.com/photos/xixifu-007/categories/3900170' },
  { categoria: 'Serie Retro', url: 'https://3484linga.x.yupoo.com/albums' },
  { categoria: 'Serie Retro Mexicana', url: 'https://2707499085.x.yupoo.com/' },
  { categoria: 'Serie Retro Mexicana', url: 'https://yuebojersey.x.yupoo.com/collections/4169658' },
  { categoria: 'Edición Jugador', url: 'https://baocheng3f888.x.yupoo.com/collections/3517272' },
  { categoria: 'Edición Jugador', url: 'https://3409834285.x.yupoo.com/' },
  { categoria: 'Ropa de Mujer', url: 'https://bomandi.x.yupoo.com/categories/4782417' },
  { categoria: 'F1', url: 'https://yiyisports2016.x.yupoo.com/' },
  { categoria: 'Botas de Fútbol', url: 'https://lyck.x.yupoo.com/' },
  { categoria: 'MLB', url: 'https://chenzhefuzhuang.x.yupoo.com/categories/3230017' },
  { categoria: 'NBA', url: 'https://pifajersey.x.yupoo.com/albums' },
  { categoria: 'Ropa niños y adultos', url: 'https://hrtz522.x.yupoo.com/' }
];

const headers = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/121 Safari/537.36',
  'accept-language': 'es-MX,es;q=0.9,en;q=0.8'
};

function limpiar(texto = '') {
  return texto.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
}

function absoluto(base, link = '') {
  try { return new URL(link, base).href; } catch { return link; }
}

function extraerItems(html, fuente) {
  const items = [];
  const albumRe = /<a[^>]+href=["']([^"']*(?:albums|collections|categories)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = albumRe.exec(html))) {
    const href = absoluto(fuente.url, m[1]);
    const bloque = m[2];
    const imgMatch = bloque.match(/(?:data-src|src|data-original)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i) || bloque.match(/background-image:\s*url\(['"]?([^'"\)]+)['"]?\)/i);
    const titleMatch = bloque.match(/(?:title|alt)=["']([^"']+)["']/i);
    let nombre = limpiar(titleMatch?.[1] || bloque);
    if (!nombre || nombre.length < 4) return;
    if (nombre.length > 120) nombre = nombre.slice(0, 117) + '...';
    let imagen = imgMatch ? absoluto(fuente.url, imgMatch[1]) : '';
    if (imagen.startsWith('//')) imagen = 'https:' + imagen;
    items.push({
      id: String(Math.random()).slice(2),
      nombre,
      categoria: fuente.categoria,
      imagen,
      enlace: href,
      proveedor: '',
      actualizado: new Date().toISOString()
    });
  }
  return items;
}

const productos = [];
for (const fuente of fuentes) {
  try {
    const res = await fetch(fuente.url, { headers });
    const html = await res.text();
    const items = extraerItems(html, fuente);
    productos.push(...items);
    console.log(`${fuente.categoria}: ${items.length} productos`);
  } catch (e) {
    console.log(`Error en ${fuente.url}: ${e.message}`);
  }
}

const únicos = [];
const seen = new Set();
for (const p of productos) {
  const key = p.nombre + p.enlace;
  if (!seen.has(key)) { seen.add(key); únicos.push(p); }
}

const salida = {
  actualizado: new Date().toLocaleString('es-MX'),
  total: únicos.length,
  productos: únicos
};

await fs.writeFile('catálogo.json', JSON.stringify(salida, null, 2), 'utf8');
await fs.writeFile('catalogo.json', JSON.stringify(salida, null, 2), 'utf8');
console.log(`Listo: ${únicos.length} productos guardados.`);

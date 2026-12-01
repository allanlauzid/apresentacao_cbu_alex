/* =====================================================================
   SERVICE WORKER — guarda a apresentação no aparelho para rodar offline
   - código, estilo e fontes: rede primeiro (pega atualizações), cache se offline
   - mídias (pasta midia): cache primeiro (são grandes); download completo
     é feito pela tela de preparação, botão "Baixar tudo"
   - vídeos: responde pedidos parciais (Range) a partir do cache
   ===================================================================== */
const NUCLEO = 'cbu-nucleo-v1';
const MIDIA = 'cbu-midia-v1';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    try {
      const r = await fetch('arquivos.json', { cache: 'no-store' });
      const lista = await r.json();
      const c = await caches.open(NUCLEO);
      await c.put('arquivos.json', new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json' } }));
      const nucleo = lista.arquivos.filter(a => !a.url.startsWith('midia/')).map(a => a.url);
      await c.addAll(['./', ...nucleo]);
    } catch (err) { /* sem rede: instala assim mesmo; o cache é preenchido depois */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

function chave(url) { return url.origin + url.pathname; }

/* responde a um pedido parcial (Range) usando o arquivo inteiro guardado no cache */
async function parcial(req, resp) {
  const range = req.headers.get('range');
  if (!range) return resp;
  const blob = await resp.blob(), total = blob.size;
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let ini = m[1] ? parseInt(m[1], 10) : 0, fim = m[2] ? parseInt(m[2], 10) : total - 1;
  if (!m[1] && m[2]) { ini = Math.max(0, total - parseInt(m[2], 10)); fim = total - 1; }
  fim = Math.min(fim, total - 1);
  if (ini >= total) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  return new Response(blob.slice(ini, fim + 1), {
    status: 206,
    headers: {
      'Content-Type': resp.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${ini}-${fim}/${total}`,
      'Content-Length': String(fim - ini + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const ehMidia = url.pathname.includes('/midia/');

  e.respondWith((async () => {
    const k = chave(url);
    if (ehMidia) {
      const c = await caches.match(k, { ignoreSearch: true });
      if (c) return parcial(req, c);
      try { return await fetch(req); }
      catch (err) { return new Response('', { status: 404 }); }
    }
    // núcleo: rede primeiro, cache se estiver offline
    try {
      const r = await fetch(req);
      if (r.ok && r.status === 200) { const cp = r.clone(); caches.open(NUCLEO).then(c => c.put(k, cp)); }
      return r;
    } catch (err) {
      const c = await caches.match(k, { ignoreSearch: true })
        || (url.pathname.endsWith('/') ? await caches.match(new URL('index.html', self.registration.scope).href) : null);
      return c || new Response('', { status: 404 });
    }
  })());
});

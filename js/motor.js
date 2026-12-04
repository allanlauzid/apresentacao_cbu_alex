/* =====================================================================
   MOTOR DA APRESENTAÇÃO — navegação, mapa, mídias, visão geral
   ===================================================================== */
(function () {
'use strict';
const A = window.APRES, M = window.MAPA, MID = window.MIDIAS || {};
const CENAS = A.CENAS, PASSOS = A.PASSOS, N = PASSOS.length;
const W = 1920, H = 1080;
const MINI = location.hash.indexOf('miniatura') >= 0;
const PROJ = !MINI && location.hash.indexOf('projecao') >= 0;   // janela de projeção aberta pelo "Sim, duas telas"
// link para compartilhar: ?apresentacao pula a capa e a Preparação e abre direto no slide de título (uma tela)
/* celular: tela de toque e a menor dimensão da tela abaixo de 600 px (tablets e notebooks ficam de fora) */
const CELULAR = (() => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600; } catch (e) { return false; } })();
const APRES_DIRETO = !MINI && !PROJ && (CELULAR || /[?&]apresentacao(?:[=&#]|$)/.test(location.search));
const OFFLINE = location.protocol === 'file:';      // aberta como arquivo no computador
const ZIP_URL = 'https://github.com/kupimdigital/apresentacao_cbu/archive/refs/heads/main.zip';
const $ = s => document.querySelector(s);
if (APRES_DIRETO) document.body.classList.add('so-apres');   // esconde barra e ajuda (CSS)
const palco = $('#palco'), mapaSvg = $('#mapa'), cenasEl = $('#cenas'), visaoEl = $('#visao');
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------------- estado ---------------- */
let pos = 0, view = { c: 0, s: 0 }, explorando = false, iniciado = MINI, preto = false, mudo = false, somLiberado = false;
let inicioTs = 0, apWin = null;
let esperando = false, modoPainel = false, projWin = null, painelFrame = null, projSt = null, projVisto = 0;

/* ---------------- escala do palco ---------------- */
let escalaAtual = 1;
function escala() { const s = Math.min(innerWidth / W, innerHeight / H); escalaAtual = s; palco.style.transform = `scale(${s}) translate(-50%,-50%)`; if (window.__ajustaPilula) window.__ajustaPilula(); }
addEventListener('resize', escala); escala();
/* telas de preparação e teclas: sempre inteiras na janela, sem rolagem (encolhem se não couberem) */
function encaixaInfo() {
  document.querySelectorAll('.tela-info .caixa-info').forEach(c => {
    if (c.closest('.oculta')) return;
    const z = c.style.zoom; c.style.zoom = '';
    const w = c.offsetWidth, h = c.offsetHeight; if (!w) { c.style.zoom = z; return; }
    const t = c.parentElement, pt = parseFloat(getComputedStyle(t).paddingTop) || 0;
    const k = Math.min(1, (innerWidth - 24) / w, (innerHeight - pt - 24) / h);
    c.style.zoom = k < 1 ? k.toFixed(4) : '';
  });
}
addEventListener('resize', encaixaInfo);
if (window.ResizeObserver) { const ro = new ResizeObserver(encaixaInfo); document.querySelectorAll('.tela-info .caixa-info').forEach(c => ro.observe(c)); }
document.querySelectorAll('.tela-info').forEach(t => new MutationObserver(encaixaInfo).observe(t, { attributes: true, attributeFilter: ['class'] }));
document.querySelectorAll('.tela-info').forEach(t => t.addEventListener('wheel', e => e.preventDefault(), { passive: false }));
encaixaInfo();

/* ---------------- estrelas cintilantes ---------------- */
(function () {
  const c = $('#cintilas'); const n = MINI ? 0 : 70; let h = '';
  for (let i = 0; i < n; i++) h += `<i style="left:${Math.random() * 1920}px;top:${Math.random() * 1080}px;--d:${3 + Math.random() * 6}s;--a:${-Math.random() * 8}s;transform:scale(${.4 + Math.random()})"></i>`;
  c.innerHTML = h;
})();
if (MINI) { document.body.classList.add('mini'); palco.classList.add('sem-anim'); }

/* =====================================================================
   MAPA
   ===================================================================== */
const ESTADOS = M.estados;
const NNE = A.NORTE.concat(A.NORDESTE);
const pathUF = {}, pinos = {};
let vb = null, vbAnim = null, kAtual = 1;

function bboxUnion(ufs) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; ufs.forEach(u => { const b = ESTADOS[u].b; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[0] + b[2]); y1 = Math.max(y1, b[1] + b[3]); }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
function bboxDe(v) {
  if (v === 'brasil') { const b = M.bounds; return { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] }; }
  if (v === 'nne') return bboxUnion(NNE);
  if (v.startsWith('cid:')) { const c = M.cidades[v.slice(4)]; return { x: c[0] - 70, y: c[1] - 45, w: 140, h: 90 }; }
  const b = ESTADOS[v].b; return { x: b[0], y: b[1], w: b[2], h: b[3] };
}
function vbPara(b, r) {
  const pad = .08; b = { x: b.x - b.w * pad, y: b.y - b.h * pad, w: b.w * (1 + 2 * pad), h: b.h * (1 + 2 * pad) };
  const s = Math.min(r[2] / b.w, r[3] / b.h), vw = W / s, vh = H / s;
  return { x: b.x + b.w / 2 - (r[0] + r[2] / 2) / s, y: b.y + b.h / 2 - (r[1] + r[3] / 2) / s, w: vw, h: vh };
}
function setVB(v) {
  vb = v; kAtual = W / v.w;
  mapaSvg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  const inv = 1 / kAtual;
  for (const cid in pinos) { const c = M.cidades[cid]; pinos[cid].setAttribute('transform', `translate(${c[0]} ${c[1]}) scale(${inv})`); }
  posCapital();
  mapaSvg.querySelectorAll('.rotulo').forEach(t => t.setAttribute('font-size', 40 * inv));
}
function animaVB(alvo, instant) {
  if (vbAnim) cancelAnimationFrame(vbAnim);
  if (instant || !vb) { setVB(alvo); return; }
  const de = { ...vb }, t0 = performance.now(), D = 1500;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const passo = now => {
    const t = Math.min(1, (now - t0) / D), e = ease(t);
    setVB({ x: de.x + (alvo.x - de.x) * e, y: de.y + (alvo.y - de.y) * e, w: de.w + (alvo.w - de.w) * e, h: de.h + (alvo.h - de.h) * e });
    if (t < 1) vbAnim = requestAnimationFrame(passo);
  };
  vbAnim = requestAnimationFrame(passo);
}
(function montaMapa() {
  const gE = document.createElementNS(SVGNS, 'g');
  Object.keys(ESTADOS).forEach(uf => {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', ESTADOS[uf].d); p.setAttribute('class', 'uf'); p.dataset.uf = uf;
    gE.appendChild(p); pathUF[uf] = p;
  });
  mapaSvg.appendChild(gE);
  const gR = document.createElementNS(SVGNS, 'g'); gR.id = 'rotulos'; mapaSvg.appendChild(gR);
  const gP = document.createElementNS(SVGNS, 'g'); gP.id = 'pinos'; mapaSvg.appendChild(gP);
  const nomes = {};
  A.CASOS.forEach(k => { if (!nomes[k.cid]) nomes[k.cid] = k.cidade; });
  Object.keys(M.cidades).forEach(cid => {
    const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'pino'); g.dataset.cid = cid;
    g.innerHTML = `<line class="p-lig" x1="0" y1="0" x2="0" y2="0"/><circle class="p-anc" r="3.5"/><g class="p-off"><circle class="p-hit" r="26"/><circle class="p-a" r="12"/><g class="p-ret"><circle r="22"/><path d="M0-32V-24M0 24V32M-32 0H-24M24 0H32"/></g><circle class="p-n" r="7"/><text class="p-rot" x="34" y="11">${nomes[cid] || cid}</text></g>`;
    gP.appendChild(g); pinos[cid] = g;
  });
  const gC = document.createElementNS(SVGNS, 'g'); gC.id = 'capital'; mapaSvg.insertBefore(gC, gP);
  gC.innerHTML = `<line class="cap-lig"/><g class="cap-mk"><path class="cap-d" d="M0-11L11 0L0 11L-11 0Z"/><circle class="cap-c" r="3"/></g>` +
    `<g class="cap-tx"><text class="cap-n"></text><text class="cap-k"></text></g>`;
  setVB(vbPara(bboxDe('brasil'), [160, 60, 1600, 960]));
})();

let msAtual = null, zoomUF = null;
const RECT_PADRAO = [160, 60, 1600, 960];
const temPinos = ms => !!ms && (ms.pinos === 'todos' || (ms.pinos && ms.pinos.length));
function alvoCamera(ms) { return vbPara(bboxDe(zoomUF || ms.vista || 'brasil'), ms.rect || RECT_PADRAO); }
function aplicaMapa(ms, instant) {
  msAtual = ms; recolheTodos(); escondeInfo();
  mapaSvg.classList.toggle('zoomavel', temPinos(ms) && !MINI);
  document.body.classList.toggle('com-zoom', !!(ms && zoomUF));
  for (const uf in pathUF) pathUF[uf].classList.toggle('foco', !!ms && uf === zoomUF);
  for (const cid in pinos) { const t = pinos[cid].querySelector('.p-rot'); t.setAttribute('x', 34); t.setAttribute('y', 11); t.setAttribute('text-anchor', 'start'); }
  mostraCapital(ms);
  if (!ms) { mapaSvg.classList.remove('vis'); return; }
  const entrando = !mapaSvg.classList.contains('vis');
  mapaSvg.classList.add('vis');
  mapaSvg.classList.toggle('fraco', !!ms.fraco);
  const reg = ms.regiao || [], pr = ms.prata || [], re = ms.realce || [];
  for (const uf in pathUF) {
    const cl = pathUF[uf].classList;
    cl.toggle('reg', reg.includes(uf)); cl.toggle('prata', pr.includes(uf));
    cl.toggle('realce', re.includes(uf)); cl.toggle('apag', !!ms.apagar && !reg.includes(uf));
  }
  const set = ms.pinos === 'todos' ? Object.keys(pinos) : (ms.pinos || []);
  for (const cid in pinos) {
    const cl = pinos[cid].classList, ativo = ms.ativo === cid;
    cl.toggle('on', set.includes(cid)); cl.toggle('ativo', ativo);
    cl.toggle('aceso', !!ms.acesos); cl.toggle('apag', !!ms.ativo && !ativo);
  }
  const gR = $('#rotulos'); gR.innerHTML = '';
  (ms.rotulos || []).forEach(r => {
    const c = ESTADOS[r.uf].c, t = document.createElementNS(SVGNS, 'text');
    t.setAttribute('class', 'rotulo'); t.setAttribute('x', c[0] + (r.dx || 0)); t.setAttribute('y', c[1] + (r.dy || 0));
    t.setAttribute('text-anchor', 'middle'); t.textContent = r.t; gR.appendChild(t);
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('on')));
  });
  animaVB(alvoCamera(ms), instant || entrando || MINI);
}

/* ---------- capital do estado em destaque + distância em linha reta até o ponto do caso ---------- */
var capAtual = null, capChave = '';
function kmEntre(a, b) {
  const R = 6371, r = Math.PI / 180, dp = (b[1] - a[1]) * r, dl = (b[0] - a[0]) * r;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function mostraCapital(ms) {
  const gC = $('#capital'); if (!gC) return;
  const ufCaso = ms && ms.ativo ? (A.CASOS.find(k => k.cid === ms.ativo) || {}).uf : null;
  const uf = (ms && zoomUF) || ufCaso, C = uf && M.capitais && M.capitais[uf];
  if (!C) { capAtual = null; capChave = ''; gC.classList.remove('on'); return; }
  const ref = ms.ativo && ufCaso === uf ? ms.ativo : null;
  const km = ref ? kmEntre(M.cidadesLL[ref], C.ll) : null;
  const nomeRef = ref ? (A.CASOS.find(k => k.cid === ref) || {}).cidade : '';
  capAtual = { uf, C, ref, km, junto: km !== null && km < 20 };
  const n = gC.querySelector('.cap-n'), k = gC.querySelector('.cap-k');
  if (capAtual.junto) {          /* capital no mesmo lugar do caso (Maceió) ou colada nele (Recife/Olinda) */
    n.textContent = km < 3 ? `capital de ${A.UFNOME[uf] || uf}` : `${C.n} (capital) · ≈ ${Math.round(km)} km`;
    k.textContent = '';
  } else {
    n.textContent = `${C.n} · capital`;
    k.textContent = km !== null ? `≈ ${Math.round(km)} km de ${nomeRef.split(' · ')[0]}` : '';
  }
  gC.classList.toggle('junto', capAtual.junto);
  posCapital();
  const chave = uf + '|' + ref;
  if (chave !== capChave) { capChave = chave; gC.classList.remove('on'); requestAnimationFrame(() => requestAnimationFrame(() => gC.classList.add('on'))); }
}
function posCapital() {
  const gC = document.getElementById('capital'); if (!gC || !capAtual || !vb) return;
  const inv = 1 / kAtual, { C, ref, junto } = capAtual, R = ref ? M.cidades[ref] : null;
  const mk = gC.querySelector('.cap-mk'), tx = gC.querySelector('.cap-tx'), li = gC.querySelector('.cap-lig');
  const n = gC.querySelector('.cap-n'), k = gC.querySelector('.cap-k');
  if (junto) {                  /* linha extra logo abaixo do nome da cidade do caso */
    tx.setAttribute('transform', `translate(${R[0]} ${R[1]}) scale(${inv})`);
    n.setAttribute('x', 34); n.setAttribute('y', 46); n.setAttribute('text-anchor', 'start'); return;
  }
  const p = C.p; mk.setAttribute('transform', `translate(${p[0]} ${p[1]}) scale(${inv})`);
  tx.setAttribute('transform', `translate(${p[0]} ${p[1]}) scale(${inv})`);
  if (R) {
    li.setAttribute('x1', R[0]); li.setAttribute('y1', R[1]); li.setAttribute('x2', p[0]); li.setAttribute('y2', p[1]);
    li.setAttribute('stroke-width', 1.8 * inv); li.setAttribute('stroke-dasharray', `${7 * inv} ${7 * inv}`);
  }
  gC.classList.toggle('sem-ref', !R);
  /* posição do texto: tenta vários lados e fica com o primeiro que não cobre o pino/nome do caso
     e não sai da área do mapa (para não invadir o título do caso ao lado) */
  const tela = q => [(q[0] - vb.x) * kAtual, (q[1] - vb.y) * kAtual];
  const [cx, cy] = tela(p), w = Math.max(n.getComputedTextLength() || 0, k.getComputedTextLength() || 0);
  const area = (msAtual && msAtual.rect) || [0, 0, W, H], ax0 = area[0] - 40, ax1 = area[0] + area[2] + 40;
  const ocupados = [];
  if (R) {
    const [rx, ry] = tela(R), rot = pinos[ref] && pinos[ref].querySelector('.p-rot');
    const lr = rot ? rot.getComputedTextLength() : 0, mk = [cx - 16, cy - 16, cx + 16, cy + 16];
    /* se o nome do caso cobrir o losango da capital, o nome do caso passa para a esquerda (ou para baixo) */
    const op = [[34, 11, 'start', [rx + 30, ry - 24, rx + 40 + lr, ry + 20]], [-34, 11, 'end', [rx - 40 - lr, ry - 24, rx - 30, ry + 20]],
      [0, 62, 'middle', [rx - lr / 2 - 6, ry + 30, rx + lr / 2 + 6, ry + 72]]];
    const cr = (a, o) => a[0] < o[2] && a[2] > o[0] && a[1] < o[3] && a[3] > o[1];
    const esc = op.find(o => !cr(o[3], mk)) || op[0];
    if (rot) { rot.setAttribute('x', esc[0]); rot.setAttribute('y', esc[1]); rot.setAttribute('text-anchor', esc[2]); }
    ocupados.push([rx - 34, ry - 34, rx + 34, ry + 34], esc[3]);
  }
  let dx = 1, dy = 0; if (R) { dx = p[0] - R[0]; dy = p[1] - R[1]; }
  const lado = dx >= 0 ? 1 : -1, vert = dy >= 0 ? 1 : -1;
  const L = (x, anc, y1) => ({ x, anc, y1, y2: y1 + 28 });
  const abaixo = 44, acima = -52;
  const cands = [
    Math.abs(dx) >= Math.abs(dy) ? L(22 * lado, lado > 0 ? 'start' : 'end', 4) : L(0, 'middle', vert > 0 ? abaixo : acima),
    L(0, 'middle', vert > 0 ? abaixo : acima), L(0, 'middle', vert > 0 ? acima : abaixo),
    L(16, 'end', abaixo), L(-16, 'start', abaixo), L(16, 'end', acima), L(-16, 'start', acima),
    L(22, 'start', 4), L(-22, 'end', 4)
  ];
  const caixa = c => { const x0 = cx + c.x - (c.anc === 'middle' ? w / 2 : c.anc === 'end' ? w : 0); return [x0, cy + c.y1 - 26, x0 + w, cy + c.y2 + 8]; };
  const cruza = (a, o) => a[0] < o[2] && a[2] > o[0] && a[1] < o[3] && a[3] > o[1];
  const marca = [cx - 14, cy - 14, cx + 14, cy + 14];
  const ok = (c, lim) => { const bx = caixa(c); return !ocupados.some(o => cruza(bx, o)) && !cruza(bx, marca) && bx[0] >= lim[0] && bx[2] <= lim[1] && bx[1] >= 10 && bx[3] <= H - 10; };
  const esc = cands.find(c => ok(c, [ax0, ax1])) || cands.find(c => ok(c, [10, W - 10])) || cands[0];
  [[n, esc.y1], [k, esc.y2]].forEach(([t, y]) => { t.setAttribute('x', esc.x); t.setAttribute('y', y); t.setAttribute('text-anchor', esc.anc); });
}

/* ---------- zoom num estado (não muda o ponto da apresentação) ---------- */
function zoomEstado(uf) {
  if (!temPinos(msAtual) || uf === zoomUF) return;
  zoomUF = uf; aplicaMapa(msAtual); enviaEstado();
}
function limpaZoom() { if (!zoomUF) return; zoomUF = null; if (msAtual) aplicaMapa(msAtual); enviaEstado(); }

/* ---------- nome da cidade em destaque ao passar o mouse no pino ---------- */
const infoEl = document.createElement('div'); infoEl.id = 'pino-info'; palco.insertBefore(infoEl, visaoEl);
const btnZoom = document.createElement('button'); btnZoom.id = 'mapa-inteiro'; btnZoom.className = 'interativo';
btnZoom.innerHTML = '⤢ Mapa inteiro'; palco.insertBefore(btnZoom, visaoEl);
btnZoom.addEventListener('click', e => { e.stopPropagation(); limpaZoom(); });
function mostraInfo(cid) {
  if (!msAtual) return;
  const casos = A.CASOS.filter(k => k.cid === cid); if (!casos.length) return;
  const [x, y] = msAtual.info || [110, 170];
  infoEl.innerHTML = `<div class="pi-cid">${casos[0].cidade}</div><div class="pi-uf">${casos[0].uf} · ${A.UFNOME[casos[0].uf] || ''}</div>` +
    casos.map(k => `<div class="pi-caso">${k.titulo} <span>· ${k.data}</span></div>`).join('');
  infoEl.style.left = x + 'px'; infoEl.style.top = y + 'px'; infoEl.classList.add('on');
}
function escondeInfo() { infoEl.classList.remove('on'); }
mapaSvg.addEventListener('mouseover', e => { const p = e.target.closest('.pino.on'); if (p && !MINI) mostraInfo(p.dataset.cid); });
mapaSvg.addEventListener('mouseout', e => { const p = e.target.closest('.pino'); if (p && !(e.relatedTarget && p.contains(e.relatedTarget))) escondeInfo(); });

/* ---------- pinos muito próximos se afastam quando o mouse chega perto ---------- */
function posTela(cid) { const c = M.cidades[cid]; return [(c[0] - vb.x) * kAtual, (c[1] - vb.y) * kAtual]; }
function grupos() {
  const vis = Object.keys(pinos).filter(c => pinos[c].classList.contains('on')), pts = vis.map(posTela), g = vis.map((_, i) => i);
  const raiz = i => g[i] === i ? i : (g[i] = raiz(g[i]));
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++)
    if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 34) g[raiz(i)] = raiz(j);
  const m = {}; vis.forEach((c, i) => (m[raiz(i)] = m[raiz(i)] || []).push(c));
  return Object.values(m).filter(x => x.length > 1).map(cids => {
    const ps = cids.map(posTela);
    return { cids, ps, cx: ps.reduce((a, p) => a + p[0], 0) / ps.length, cy: ps.reduce((a, p) => a + p[1], 0) / ps.length, R: 34 + cids.length * 9 };
  });
}
function solta(gr) {
  // ordena pelo ângulo real para os pinos não se cruzarem
  const ord = gr.cids.map((c, i) => ({ c, p: gr.ps[i], a: Math.atan2(gr.ps[i][1] - gr.cy, gr.ps[i][0] - gr.cx) })).sort((a, b) => a.a - b.a);
  ord.forEach((o, i) => {
    const ang = -Math.PI / 2 + i * 2 * Math.PI / ord.length;
    const dx = gr.cx + Math.cos(ang) * gr.R - o.p[0], dy = gr.cy + Math.sin(ang) * gr.R - o.p[1];
    const g = pinos[o.c]; g.classList.add('solto');
    g.querySelector('.p-off').style.transform = `translate(${dx}px,${dy}px)`;
    const l = g.querySelector('.p-lig'); l.setAttribute('x2', dx); l.setAttribute('y2', dy);
  });
}
function recolhe(cids) { cids.forEach(c => { const g = pinos[c]; if (!g.classList.contains('solto')) return; g.classList.remove('solto'); g.querySelector('.p-off').style.transform = ''; }); }
function recolheTodos() { recolhe(Object.keys(pinos)); }
palco.addEventListener('mousemove', e => {
  if (MINI || !temPinos(msAtual)) return;
  const r = palco.getBoundingClientRect(), mx = (e.clientX - r.left) / escalaAtual, my = (e.clientY - r.top) / escalaAtual;
  grupos().forEach(gr => { if (Math.hypot(mx - gr.cx, my - gr.cy) < gr.R + 38) solta(gr); else recolhe(gr.cids); });
});
palco.addEventListener('mouseleave', recolheTodos);

mapaSvg.addEventListener('click', e => {
  if (MINI || !iniciado) return;
  const est = e.target.closest('path.uf');
  if (est && !e.target.closest('.pino') && temPinos(msAtual) && (est.classList.contains('reg') || est.classList.contains('realce'))) { e.stopPropagation(); zoomEstado(est.dataset.uf); return; }
  const p = e.target.closest('.pino'); if (!p || !p.classList.contains('on')) return;
  e.stopPropagation();
  const cid = p.dataset.cid, lista = A.CASOS.filter(k => k.cid === cid);
  const atual = CENAS[view.c].caso;
  let k = lista[0];
  const idx = lista.findIndex(x => x.id === atual);
  if (idx >= 0 && lista.length > 1) k = lista[(idx + 1) % lista.length];
  abreCaso(k.id);
});

/* =====================================================================
   MÍDIAS (mock até o arquivo existir)
   ===================================================================== */
const EXT_V = ['mp4', 'webm'], EXT_I = ['jpg', 'jpeg', 'png', 'webp'];
/* aberto por servidor (http/https): usa arquivos.json em vez de testar arquivo por arquivo */
const HTTP = /^https?:$/.test(location.protocol);
const listaPronta = (async () => {
  if (!HTTP) return null;
  try { const r = await fetch('arquivos.json', { cache: 'no-store' }); if (r.ok) return await r.json(); } catch (e) {}
  try { const c = await caches.match(new URL('arquivos.json', location.href).href); if (c) return await c.json(); } catch (e) {}
  return null;
})();
let conjunto = null;
listaPronta.then(L => { if (L) conjunto = new Set(L.arquivos.map(a => a.url)); });
const cacheSonda = {};
function testaImg(u) { return new Promise(r => { const i = new Image(); const t = setTimeout(() => r(false), 4000); i.onload = () => { clearTimeout(t); r(true); }; i.onerror = () => { clearTimeout(t); r(false); }; i.src = u; }); }
function testaVid(u) { return new Promise(r => { const v = document.createElement('video'); v.muted = true; v.preload = 'metadata'; const t = setTimeout(() => { r(false); }, 5000); v.onloadedmetadata = () => { clearTimeout(t); r(true); v.removeAttribute('src'); v.load(); }; v.onerror = () => { clearTimeout(t); r(false); }; v.src = u; }); }
async function acha(base, soImg) {
  const L = await listaPronta;
  if (L) {
    if (!conjunto) conjunto = new Set(L.arquivos.map(a => a.url));
    if (!soImg) for (const e of EXT_V) {
      if (conjunto.has(`midia/${base}.${e}`)) return { tipo: 'video', url: `midia/${base}.${e}` };
    }
    for (const e of EXT_I) if (conjunto.has(`midia/${base}.${e}`)) return { tipo: 'foto', url: `midia/${base}.${e}` };
    return null;
  }
  if (!soImg) for (const e of EXT_V) {
    if (await testaVid(`midia/${base}.${e}`)) return { tipo: 'video', url: `midia/${base}.${e}` };
  }
  for (const e of EXT_I) if (await testaImg(`midia/${base}.${e}`)) return { tipo: 'foto', url: `midia/${base}.${e}` };
  return null;
}
function sonda(slot) {
  if (cacheSonda[slot]) return cacheSonda[slot];
  const info = MID[slot] || {};
  return cacheSonda[slot] = (async () => {
    if (info.varias) {
      const urls = [];
      for (let i = 1; i <= 15; i++) { const r = await acha(`${slot}_${String(i).padStart(2, '0')}`, true); if (!r) break; urls.push(r.url); }
      if (urls.length) return { tipo: 'fotos', urls };
    }
    const r = await acha(slot, MINI); if (r) return r;
    const itens = [];
    for (let i = 1; i <= 15; i++) { const x = await acha(`${slot}_${String(i).padStart(2, '0')}`, MINI); if (!x) break; itens.push(x); }
    if (itens.length === 1) return itens[0];
    if (itens.length) return { tipo: 'lista', itens };
    return null;
  })();
}
const RETSVG = `<svg class="mock-ret ret" viewBox="-50 -50 100 100"><circle r="46"/><circle r="30"/><path d="M0-50V-34M0 34V50M-50 0H-34M34 0H50"/></svg>`;
function mockHTML(slot, fundo) {
  const i = MID[slot] || {};
  const tipo = slot[0] === 'V' ? 'VÍDEO VEO · loop · sem som' : slot[0] === 'C' ? 'VÍDEO OU FOTO DO CASO' : (i.varias ? 'FOTOS REAIS (várias)' : 'FOTO / IMAGEM REAL');
  const arq = `midia/${slot}${i.varias ? '_01' : ''}.${slot[0] === 'V' ? 'mp4' : slot[0] === 'C' ? 'mp4 ou .jpg' : 'jpg'}`;
  return `<div class="mock">${RETSVG}<div class="mock-tag"><div class="mock-id">${fundo ? 'FUNDO · ' : ''}${slot} · ${tipo}</div><div class="mock-desc">${i.desc || ''}</div><div class="mock-arq">${arq}</div></div></div>`;
}
/* no tamanho menor, o painel do caso assume o formato da mídia (sem barras laterais);
   em tela cheia (.cheia) ele ocupa a tela toda e as laterais ficam desfocadas */
function ajustaPainel(el) {
  const pm = el.closest('.painel-midia'); if (!pm) return;
  if (!pm._base) pm._base = [parseFloat(pm.style.left), parseFloat(pm.style.top), parseFloat(pm.style.width), parseFloat(pm.style.height)];
  const [x, y, w, h] = pm._base, src = el._video || (el._itens ? el._itens[Math.max(0, el._idx)].el.firstChild : el.querySelector('img'));
  const a = src ? (src.videoWidth ? src.videoWidth / src.videoHeight : src.naturalWidth ? src.naturalWidth / src.naturalHeight : 0) : 0;
  let r = [x, y, w, h];
  if (a && a < w / h * 0.97) { const nw = h * a; r = [x + (w - nw) / 2, y, nw, h]; }
  else if (a && a > w / h * 1.03) { const nh = w / a; r = [x, y + (h - nh) / 2, w, nh]; }
  pm.style.left = r[0] + 'px'; pm.style.top = r[1] + 'px'; pm.style.width = r[2] + 'px'; pm.style.height = r[3] + 'px';
}
/* mostra o item i de uma mídia com vários arquivos (ex.: vídeo 1 e vídeo 2 do caso) */
function midiaIdx(el, i) {
  el._idxPedido = i;
  const tag = el.querySelector('.mock-n'); if (tag) tag.textContent = `vídeo ${i + 1} de ${el.dataset.videos}`;
  if (!el._itens) return;
  i = Math.min(i, el._itens.length - 1);
  if (el._idx === i) return;
  el._idx = i;
  el._itens.forEach((it, j) => { it.el.classList.toggle('vis', j === i); if (it.v && j !== i) { it.v.pause(); it.v.muted = true; } });
  el._video = el._itens[i].v || null; el._vis = false;
  ajustaPainel(el);
  atualizaMidias();
}
window.__midiaIdx = midiaIdx;

/* ANÁLISE DE UM QUADRO (caso Colares 2024): o vídeo recomeça e pausa no close,
   depois zoom no ponto de interesse, depois setas apontando as marcas, depois conclui o vídeo */
const ETAPAS_AN = ['ficha', 'painel', 'cheia', 'pausa', 'zoom', 'setas', 'conclui', 'painel2'];
function analise(el, etapa, cfg) {
  const pm = el.closest('.painel-midia'); if (!pm) return;
  let lay = el._lay;   // cada vídeo com análise tem a sua própria camada (a imagem ampliada é a do próprio vídeo)
  if (!lay) {
    lay = document.createElement('div'); lay.className = 'analise';
    lay.innerHTML = `<div class="an-zoom"><img src="${cfg.still}" alt=""></div><svg class="an-setas" viewBox="0 0 ${W} ${H}"></svg>`;
    pm.appendChild(lay); el._lay = lay;
  }
  pm.querySelectorAll('.analise').forEach(o => { if (o !== lay) o.classList.remove('on'); });
  const ant = el._etapa || 'ficha'; el._etapa = etapa;
  const veioDeAntes = ETAPAS_AN.indexOf(ant) < ETAPAS_AN.indexOf(etapa);
  el._modo = ['pausa', 'zoom', 'setas', 'conclui'].includes(etapa) ? etapa : null;
  el.classList.toggle('em-analise', ['pausa', 'zoom', 'setas'].includes(etapa));
  // geometria do quadro dentro da tela cheia (vídeo inteiro na altura, centralizado)
  const [vw, vh] = cfg.dim, esc = H / vh, ox = (W - vw * esc) / 2;
  const ms = cfg.marcas.map(m => [ox + m[0] * esc, m[1] * esc]);
  const C = ms.length > 1 ? [(ms[0][0] + ms[1][0]) / 2, (ms[0][1] + ms[1][1]) / 2] : ms[0].slice(), k = cfg.zoom || 3;   // 1 marca: o zoom centra nela
  const z = lay.querySelector('.an-zoom');
  z.style.transformOrigin = `${C[0]}px ${C[1]}px`;
  z.style.transform = (etapa === 'zoom' || etapa === 'setas') ? `translate(${W / 2 - C[0]}px,${H / 2 - C[1]}px) scale(${k})` : 'none';
  lay.classList.toggle('on', ['pausa', 'zoom', 'setas'].includes(etapa));
  // setas: cada uma vem de fora e aponta para uma marca
  const svg = lay.querySelector('.an-setas');
  if (etapa === 'setas') {
    let h = '';
    ms.forEach((m, i) => {
      const p = [W / 2 + k * (m[0] - C[0]), H / 2 + k * (m[1] - C[1])];
      let u = [p[0] - W / 2, p[1] - H / 2]; const n = Math.hypot(u[0], u[1]) || 1; u = [u[0] / n, u[1] / n];
      if (cfg.dir != null) { const a = cfg.dir * Math.PI / 180; u = [Math.cos(a), Math.sin(a)]; }   // direção de onde a seta vem (graus; 0 = da direita, 90 = de baixo)
      const tip = [p[0] + u[0] * 30, p[1] + u[1] * 30], tail = [p[0] + u[0] * 260, p[1] + u[1] * 260];
      const base = [tip[0] + u[0] * 44, tip[1] + u[1] * 44], q = [-u[1], u[0]];
      const head = `${tip[0]},${tip[1]} ${base[0] + q[0] * 26},${base[1] + q[1] * 26} ${base[0] - q[0] * 26},${base[1] - q[1] * 26}`;
      const d = `M${tail[0]} ${tail[1]}L${base[0]} ${base[1]}`, len = Math.hypot(tail[0] - base[0], tail[1] - base[1]);
      h += `<g class="seta" style="--d:${i * .45}s;--len:${len}"><path class="halo" d="${d}"/><path class="haste" d="${d}"/><polygon class="halo" points="${head}"/><polygon class="ponta" points="${head}"/></g>`;
    });
    svg.innerHTML = h;
  } else svg.innerHTML = '';
  // controle do vídeo
  const v = el._video; if (!v) return;
  v.loop = !el._modo;
  if (etapa === 'pausa') {
    if (veioDeAntes) {
      lay.classList.remove('on'); v.currentTime = 0; v.muted = !(somLiberado && !mudo); v.play().catch(() => {});
      const vigia = () => {
        if (el._etapa !== 'pausa') return;
        if (v.currentTime >= cfg.t - 0.04 || v.ended) { v.pause(); v.currentTime = cfg.t; lay.classList.add('on'); }
        else requestAnimationFrame(vigia);
      };
      requestAnimationFrame(vigia);
    } else { v.pause(); v.currentTime = cfg.t; }
  } else if (etapa === 'zoom' || etapa === 'setas') {
    v.pause(); if (Math.abs(v.currentTime - cfg.t) > 0.05) v.currentTime = cfg.t;
  } else if (etapa === 'conclui') {
    if (veioDeAntes) { v.currentTime = cfg.t; v.muted = !(somLiberado && !mudo); v.play().catch(() => {}); }
    else { v.pause(); if (v.duration) v.currentTime = v.duration - 0.05; }
  }
}
window.__analise = analise;

/* ZOOM NO FOCO (Arcoverde, vídeo 2): o vídeo recomeça ampliado no ponto de interesse */
function foco(el, on, cfg) {
  const aplica = () => {
    const v = el._video; if (!v) return;
    const ant = !!el._focoOn; el._focoOn = on;
    el.classList.toggle('com-foco', on);
    if (!on) { v.style.transform = ''; return; }
    const ar = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 9 / 16;
    const dh = Math.min(H, W / ar), dw = dh * ar, ox = (W - dw) / 2 + cfg.x * dw, oy = (H - dh) / 2 + cfg.y * dh, k = cfg.k || 3;
    v.style.transformOrigin = `${ox}px ${oy}px`;
    v.style.transform = `translate(${W / 2 - ox}px,${H / 2 - oy}px) scale(${k})`;
    if (!ant) { try { v.currentTime = 0; } catch (e) {} el._pausado = false; v.muted = !(somLiberado && !mudo && el._som); v.play().catch(() => {}); }
  };
  if (el._video) { if (el._video.videoWidth || !on) aplica(); else el._video.addEventListener('loadedmetadata', aplica, { once: true }); }
  else el._aoCarregar = aplica;
}
window.__foco = foco;
/* PLAYER DE ÁUDIO DAS FOTOS (Arcoverde): aparece no clique e já toca; só toca na janela de projeção */
const fmtT = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
window.__audioFoto = (box, on) => {
  const au = box.querySelector('audio'), btn = box.querySelector('.ca-btn'), barra = box.querySelector('.ca-barra i'), tt = box.querySelector('.ca-t');
  if (!box._ok) {
    box._ok = true;
    const atual = () => { barra.style.width = (au.duration ? 100 * au.currentTime / au.duration : 0) + '%'; tt.textContent = fmtT(au.currentTime) + ' / ' + fmtT(au.duration); btn.textContent = au.paused ? '▶' : '❚❚'; };
    ['timeupdate', 'play', 'pause', 'loadedmetadata', 'ended'].forEach(ev => au.addEventListener(ev, atual));
    box.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.ca-barra') && au.duration) { const r = e.target.closest('.ca-barra').getBoundingClientRect(); au.currentTime = au.duration * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); } else if (au.paused) au.play().catch(() => {}); else au.pause(); });
    atual();
  }
  if (on) { if (!MINI) { try { au.currentTime = 0; } catch (e) {} au.muted = mudo; au.play().catch(() => {}); } }
  else { au.pause(); }
};
/* segurança: nenhum áudio de foto toca fora da cena ativa */
setInterval(() => document.querySelectorAll('.cx-audio audio').forEach(a => { if (!a.paused && !a.closest('.cena.ativa')) a.pause(); }), 300);

/* vídeo que começa parado: segura no painel pequeno e toca ao avançar (ou ao clicar nele) */
window.__seguraVideo = (el, segura) => {
  const v = el._video; if (!v) return;
  if (segura && !el._seguraIni) { el._seguraIni = true; el._pausado = true; v.pause(); el.classList.add('pausado'); }
  else if (!segura && el._seguraIni) { el._seguraIni = false; el._pausado = false; el.classList.remove('pausado'); v.muted = !(somLiberado && !mudo && el._som); v.play().catch(() => {}); }
};

/* CONTROLES DOS VÍDEOS: clicar no vídeo pausa/continua; botões de voltar/avançar 5 s e de recomeçar */
const VCTL = `<div class="vctl"><button class="vc-menos" data-vc="-5" title="Voltar 5 segundos" aria-label="Voltar 5 segundos"><svg viewBox="0 0 48 28"><path d="M22 2L3 14l19 12zM45 2L26 14l19 12z"/></svg></button>
  <button class="vc-mais" data-vc="5" title="Avançar 5 segundos" aria-label="Avançar 5 segundos"><svg viewBox="0 0 48 28"><path d="M26 2l19 12-19 12zM3 2l19 12L3 26z"/></svg></button>
  <button class="vc-ini" data-vc="ini" title="Recomeçar o vídeo do início">⏮ do início</button><div class="vc-flash"></div></div>`;
function emAnalise(el) { return ['pausa', 'zoom', 'setas'].includes(el._modo); }
function flashVideo(el, txt) {
  const f = el.querySelector('.vc-flash'); if (!f) return;
  f.textContent = txt; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
}
function alternaPausa(el) {
  const v = el._video; if (!v) return;
  if (v.paused) { el._pausado = false; v.muted = !(somLiberado && !mudo && el._som); v.play().catch(() => {}); flashVideo(el, '▶'); }
  else { el._pausado = true; v.pause(); flashVideo(el, '❚❚'); }
  el.classList.toggle('pausado', !!el._pausado);
}
function acaoVideo(el, a) {
  const v = el._video; if (!v) return;
  if (a === 'ini') { try { v.currentTime = 0; } catch (e) {} el._pausado = false; v.muted = !(somLiberado && !mudo && el._som); v.play().catch(() => {}); flashVideo(el, '⏮'); }
  else { const d = +a, dur = v.duration || 0; v.currentTime = Math.max(0, Math.min(dur ? dur - 0.1 : 1e9, v.currentTime + d)); flashVideo(el, d > 0 ? '+5 s' : '−5 s'); }
  el.classList.toggle('pausado', !!el._pausado);
}
function poeControles(el) {
  if (el.querySelector('.vctl')) return;
  el.insertAdjacentHTML('beforeend', VCTL);
  el.querySelectorAll('.vctl button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (!emAnalise(el)) acaoVideo(el, b.dataset.vc); mostraCtl(el); }));
  el.addEventListener('mousemove', () => mostraCtl(el));
}
function mostraCtl(el) { el.classList.add('ctl-on'); clearTimeout(el._tCtl); el._tCtl = setTimeout(() => el.classList.remove('ctl-on'), 2500); }

/* item do painel que ficou ativo: o painel assume o formato da mídia (ou volta ao padrão) */
function painelBase(pm) {
  if (!pm._base) pm._base = [parseFloat(pm.style.left), parseFloat(pm.style.top), parseFloat(pm.style.width), parseFloat(pm.style.height)];
  const [x, y, w, h] = pm._base; pm.style.left = x + 'px'; pm.style.top = y + 'px'; pm.style.width = w + 'px'; pm.style.height = h + 'px';
}
window.__itemAtivo = el => {
  if (!el) return;
  if (el.classList.contains('midia')) ajustaPainel(el); else painelBase(el.closest('.painel-midia'));
};

/* MATÉRIA DE JORNAL: página inteira; a cada clique aproxima um trecho e passa o marca-texto */
function materia(el, etapa, it) {
  const pm = el.closest('.painel-midia'), pag = el.querySelector('.mt-pag');
  const ids = it.grifos.map(g => g.id), indo = etapa.startsWith('ir-');
  const alvo = indo ? etapa.slice(3) : etapa, atual = ids.indexOf(alvo);
  const final = etapa === 'painel2', cheia = !['painel', 'painel2', 'ficha'].includes(etapa);
  // "ir-x": só desloca até o trecho x (grifos anteriores ficam); "x": passa o marca-texto em x
  el.querySelectorAll('.mt-grifo').forEach(g => {
    const j = ids.indexOf(g.dataset.g);
    g.classList.toggle('on', final || (atual >= 0 && (indo ? j < atual : j <= atual)));
    g.classList.toggle('atual', j === atual && !indo);
  });
  const v = it.vistas[atual >= 0 ? alvo : 'pagina'];
  if (!pm._base) painelBase(pm);
  if (cheia) {
    const k = Math.min(W / v[2], H / v[3]) * .94;
    pag.style.transform = `translate(${W / 2 - (v[0] + v[2] / 2) * k}px,${H / 2 - (v[1] + v[3] / 2) * k}px) scale(${k})`;
  } else {
    // tamanho menor: o painel fica exatamente da largura da página (sem faixas laterais)
    const [bx, by, bw, bh] = pm._base, k = Math.min(bh / v[3], bw / v[2]), w = v[2] * k;
    pm.style.left = (bx + (bw - w) / 2) + 'px'; pm.style.top = by + 'px'; pm.style.width = w + 'px'; pm.style.height = bh + 'px';
    pag.style.transform = `translate(${-v[0] * k}px,${-v[1] * k}px) scale(${k})`;
  }
}
window.__materia = materia;
function hidrata(el) {
  const slot = el.dataset.slot, info = MID[slot] || {};
  el.innerHTML = mockHTML(slot, el.classList.contains('fundo'));
  if (+el.dataset.videos > 1) el.querySelector('.mock-tag').insertAdjacentHTML('afterbegin', `<div class="mock-id mock-n">vídeo ${(el._idxPedido || 0) + 1} de ${el.dataset.videos}</div>`);
  const painel = !!el.closest('.painel-midia');
  el._som = !info.ia && !el.dataset.mudo && !el.classList.contains('fundo');
  sonda(slot).then(r => {
    if (!r) return;
    el.innerHTML = '';
    if (painel) { el.classList.add('contem'); { el.insertAdjacentHTML('afterbegin', '<canvas class="desfoque" width="96" height="54"></canvas>'); el._cv = el.firstChild; } }
    if (r.tipo === 'lista') {
      const d = document.createElement('div'); d.className = 'lista'; el.appendChild(d);
      el._itens = r.itens.map(it => {
        const box = document.createElement('div'); box.className = 'item'; let v = null;
        if (it.tipo === 'video') { v = document.createElement('video'); v.src = it.url; v.loop = true; v.muted = true; v.playsInline = true; v.preload = 'metadata'; v.addEventListener('loadedmetadata', () => ajustaPainel(el)); box.appendChild(v); }
        else { const im = document.createElement('img'); im.onload = () => ajustaPainel(el); im.src = it.url; im.alt = ''; box.appendChild(im); }
        d.appendChild(box); return { el: box, v };
      });
      el._idx = -1; midiaIdx(el, el._idxPedido || 0);
      if (painel && el._itens.some(x => x.v)) poeControles(el);
    } else if (r.tipo === 'video') {
      const v = document.createElement('video');
      v.src = r.url; v.loop = true; v.muted = true; v.playsInline = true; v.preload = 'metadata';
      v.addEventListener('loadedmetadata', () => ajustaPainel(el));
      el.appendChild(v); el._video = v;
      if (painel) poeControles(el);
    } else if (r.tipo === 'fotos') {
      const urls = el.dataset.um ? r.urls.slice(0, 1) : r.urls;
      const d = document.createElement('div'); d.className = 'multi';
      d.innerHTML = urls.map((u, i) => `<img src="${u}" class="${i ? '' : 'vis'}" alt="">`).join('');
      el.appendChild(d); el._multi = [...d.children];
      if (el._multi.length === 1) el._multi[0].style.animation = 'none';
    } else { const im = document.createElement('img'); im.onload = () => ajustaPainel(el); im.src = r.url; im.alt = ''; el.appendChild(im); }
    if (info.ia) el.insertAdjacentHTML('beforeend', '<div class="selo-ia">ilustração</div>');
    else if (info.credito) el.insertAdjacentHTML('beforeend', `<div class="credito">${info.credito}</div>`);
    if (info.rever && window.MARCAR_DOSSIE !== false) { el.classList.add('tem-rever'); el.insertAdjacentHTML('beforeend', '<span class="rever" title="Alexandre Lauzid, revisar">∘</span>'); }
    if (el._aoCarregar) { const f = el._aoCarregar; el._aoCarregar = null; if (el._video && el._video.videoWidth) f(); else if (el._video) el._video.addEventListener('loadedmetadata', f, { once: true }); }
    atualizaMidias();
  });
}

/* =====================================================================
   CENAS
   ===================================================================== */
const raizes = [];
/* FUNDOS CONTÍNUOS: cada fundo (vídeo ou escuro) existe uma vez só, numa camada fora das cenas.
   Cenas vizinhas com o mesmo fundo compartilham a camada (o vídeo segue tocando, só o véu muda).
   Na troca entre fundos diferentes, o novo entra por cima e o antigo só sai depois: a galáxia nunca aparece no meio. */
const fundosEl = $('#fundos'), camadas = {};
let camAtual = null, zCam = 1;
const chaveFundo = c => c.fundo === 'escuro' ? 'escuro' : (c.fundo && typeof c.fundo === 'object') ? c.fundo.slot : null;
function veuDe(c, s) {
  let v = c.fundo.veu ?? .4;
  if (c.fundo.veuPasso) Object.keys(c.fundo.veuPasso).map(Number).sort((a, b) => a - b).forEach(k => { if (s >= k) v = c.fundo.veuPasso[k]; });
  return v;
}
function criaCamada(c) {
  const k = chaveFundo(c); if (!k || camadas[k]) return;
  const el = document.createElement('div'); el.className = 'fundo-cam';
  el.innerHTML = k === 'escuro' ? '<div class="cena-fundo escuro"></div>'
    : `<div class="cena-fundo"><div class="midia fundo" data-slot="${k}" data-mudo="1"></div><div class="veu" style="opacity:${c.fundo.veu ?? .4}"></div></div>`;
  fundosEl.appendChild(el);
  camadas[k] = { k, el, midia: el.querySelector('.midia'), veu: el.querySelector('.veu'), vivo: false, prox: false, t: 0 };
}
function fundoPara(ci, s) {
  const c = CENAS[ci], k = chaveFundo(c), nova = k ? camadas[k] : null;
  if (nova === camAtual) return;
  const ant = camAtual; camAtual = nova;
  if (nova) {
    clearTimeout(nova.t); nova.vivo = true;
    const visivelAgora = nova.el.classList.contains('on') || nova.el.classList.contains('saindo') || nova.el.classList.contains('some');
    if (!visivelAgora && nova.veu && c.fundo) { nova.veu.style.transition = 'none'; nova.veu.style.opacity = veuDe(c, s); void nova.veu.offsetWidth; nova.veu.style.transition = ''; }
    nova.el.style.zIndex = ++zCam;
    nova.el.classList.remove('some', 'saindo'); nova.el.classList.add('on');
  }
  if (ant) {
    clearTimeout(ant.t);
    if (nova) { ant.el.classList.remove('on', 'some'); ant.el.classList.add('saindo'); }
    else { ant.el.classList.remove('on', 'saindo'); ant.el.classList.add('some'); }
    ant.t = setTimeout(() => { ant.el.classList.remove('saindo', 'some'); ant.vivo = false; atualizaMidias(); }, nova ? 1100 : 800);
  }
}
CENAS.forEach((c, i) => {
  const r = document.createElement('div'); r.className = 'cena'; r.dataset.i = i;
  criaCamada(c);
  r.innerHTML = c.html;
  r.querySelectorAll('[data-cascata]').forEach(g => [...g.children].forEach((ch, j) => ch.style.transitionDelay = (j * .17) + 's'));
  r._els = [...r.querySelectorAll('[data-s],[data-e],[data-c]')];
  r._midias = [...r.querySelectorAll('.midia')];
  cenasEl.appendChild(r); raizes.push(r);
  // validação: nenhum passo além do número de cliques do roteiro
  let max = 0; r._els.forEach(e => { ['s', 'e'].forEach(k => { if (e.dataset[k] != null && k === 's') max = Math.max(max, +e.dataset[k]); }); if (e.dataset.c) e.dataset.c.split(';').forEach(p => max = Math.max(max, +p.trim().split(/\s+/)[0])); });
  if (max > c.nPassos - 1) console.warn(`[cena ${c.id}] usa passo ${max} mas o roteiro tem só ${c.nPassos} marcas`);
});
document.querySelectorAll('.midia[data-slot]').forEach(hidrata);

function visivel(el, raiz) {
  for (let n = el; n && n !== raiz; n = n.parentElement) {
    if ((n.dataset && (n.dataset.s != null || n.dataset.e != null) && !n.classList.contains('on'))) return false;
    if (n.classList && n.classList.contains('tile') && !n.classList.contains('on')) return false;
    if (n.classList && n.classList.contains('item-painel') && !n.classList.contains('vis')) return false;
  }
  return true;
}
function aplicaPasso(ci, s) {
  const r = raizes[ci], c = CENAS[ci];
  r._els.forEach(el => {
    if (el.dataset.s != null || el.dataset.e != null) {
      const ds = el.dataset.s != null ? +el.dataset.s : -1, de = el.dataset.e != null ? +el.dataset.e : 1e9;
      el.classList.toggle('on', s >= ds && s < de);
    }
    if (el.dataset.c) el.dataset.c.split(';').forEach(p => { const [n, cls] = p.trim().split(/\s+/); el.classList.toggle(cls, s >= +n); });
  });
  if (c.passo) c.passo(s, r);
  const cam = camadas[chaveFundo(c)];
  if (cam && cam.veu && c.fundo) cam.veu.style.opacity = veuDe(c, s);
}

function atualizaCamadas(parado) {
  const kp = view.c + 1 < CENAS.length ? chaveFundo(CENAS[view.c + 1]) : null;
  Object.values(camadas).forEach(cam => {
    const v = cam.midia && cam.midia._video; if (!v) return;
    if (cam.vivo && !parado) { v.preload = 'auto'; v.muted = true; v.play().catch(() => {}); }
    else { v.pause(); if (cam.k === kp) v.preload = 'auto'; }
  });
}
function atualizaMidias() {
  atualizaGrupoVideo();
  atualizaCamadas(esperando || modoPainel);
  if (esperando || modoPainel) { raizes.forEach(r => r._midias.forEach(el => { if (el._video) { el._video.pause(); el._vis = false; } })); return; }
  raizes.forEach((r, i) => {
    const ativa = i === view.c, prox = i === view.c + 1;
    r._midias.forEach(el => {
      const v = el._video; if (!v) return;
      const vis = ativa && visivel(el, r);
      if (vis && el._modo) { el._vis = true; return; }
      if (vis) {
        if (!el._vis) { el._pausado = !!el._seguraIni; el.classList.toggle('pausado', !!el._pausado); if (el._som) { try { v.currentTime = 0; } catch (e) {} } }
        v.preload = 'auto'; v.muted = !(somLiberado && !mudo && el._som);
        if (el._pausado) v.pause(); else v.play().catch(() => {});
      } else { v.pause(); v.muted = true; if (prox) v.preload = 'auto'; }
      el._vis = vis;
    });
  });
}
/* fundo desfocado do painel (vídeos verticais ou 4:3 aparecem inteiros, sem corte) */
let tDesf = 0;
(function desfoca(now) {
  requestAnimationFrame(desfoca);
  if (MINI || now - tDesf < 90) return; tDesf = now;
  raizes[view.c]._midias.forEach(el => {
    if (!el._cv || (el.classList.contains('item-painel') && !el.classList.contains('vis'))) return;
    const src = el._video || (el._itens ? el._itens[Math.max(0, el._idx)].el.firstChild : el.querySelector('img'));
    if (!src) return;
    if (src.tagName === 'VIDEO' && src.readyState < 2) return;
    try { el._cv.getContext('2d').drawImage(src, 0, 0, 96, 54); } catch (e) {}
  });
})(0);
setInterval(() => {
  if (MINI) return;
  raizes[view.c]._midias.forEach(el => {
    if (!el._multi || el._multi.length < 2) return;
    const i = el._multi.findIndex(x => x.classList.contains('vis'));
    el._multi[i].classList.remove('vis'); el._multi[(i + 1) % el._multi.length].classList.add('vis');
  });
}, 6500);

/* =====================================================================
   NAVEGAÇÃO
   ===================================================================== */
/* =====================================================================
   VÍDEO DO SLIDE: caminho exato do arquivo original (só no modo offline) + download do .zip
   ===================================================================== */
const WIN = /Win/i.test(navigator.platform || navigator.userAgent), MAC = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
function videoDoSlide() {
  const r = raizes[view.c]; if (!r) return null;
  const achados = [];
  r._midias.forEach(el => {
    if (!visivel(el, r)) return;
    const v = el._itens ? (el._itens[Math.max(0, el._idx)] || {}).v : el._video;
    const src = v && v.getAttribute('src'); if (!src) return;
    achados.push({ rel: src, fundo: el.classList.contains('fundo') });   // arquivo original (midia/)
  });
  return achados.find(a => !a.fundo) || achados[0] || null;      // prefere o vídeo do caso ao fundo
}
function atualizaGrupoVideo() {
  const g = $('#grp-video'); if (!g) return;
  let v = null; try { v = OFFLINE ? videoDoSlide() : null; } catch (e) {}   // antes de tudo ficar pronto, raizes ainda não existe
  const ok = OFFLINE && !!v;
  g._v = v; g.classList.toggle('apagado', !ok);
  $('#gv-nome').textContent = !OFFLINE ? 'modo offline' : v ? v.rel.replace(/\//g, ' ▸ ') : 'sem vídeo';
  const dica = !OFFLINE ? 'Recurso do modo offline: abra o index.html pelo computador (arquivo local) para usar.' : !v ? 'Este slide não tem vídeo.' : '';
  g.title = dica;
  g.querySelectorAll('button').forEach(b => {
    b.setAttribute('aria-disabled', ok ? 'false' : 'true');
    b.title = ok ? (b.id === 'gv-copia-video' ? 'Copiar o caminho completo do vídeo original' : 'Copiar o caminho completo da pasta do vídeo') : dica;
  });
}
function caminhoLocal(rel) {
  try {
    const u = new URL(rel, location.href); const p = decodeURIComponent(u.pathname);
    if (u.host) return ('\\\\' + u.host + p).replace(/\//g, '\\').replace(/\\$/, '');       // pasta de rede
    if (/^\/[A-Za-z]:\//.test(p)) return p.slice(1).replace(/\//g, '\\').replace(/\\$/, ''); // Windows
    return p.replace(/\/$/, '');                                                                // Mac / Linux
  } catch (e) { return ''; }
}
async function copiaTexto(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; }
}
let tAviso = 0;
function avisoBarra(html) {
  let a = $('#aviso-barra'); if (!a) { a = document.createElement('div'); a.id = 'aviso-barra'; a.addEventListener('click', () => a.classList.remove('on')); document.body.appendChild(a); }
  const b = $('#barra'); a.style.bottom = ((b ? b.offsetHeight : 0) + 34) + 'px';
  a.innerHTML = html; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 12000);
}
async function copiaCaminho(tipo) {
  const g = $('#grp-video'); if (!g || !g._v || !OFFLINE) return;
  const rel = tipo === 'pasta' ? g._v.rel.replace(/\/[^/]*$/, '') : g._v.rel;
  const cam = caminhoLocal(rel); if (!cam) return;
  const ok = await copiaTexto(cam);
  const o = tipo === 'pasta' ? 'a pasta abre no Explorador de Arquivos' : 'o vídeo abre no programa padrão';
  const passo = WIN ? `Aperte <kbd>Win</kbd> + <kbd>R</kbd>, cole com <kbd>Ctrl</kbd> + <kbd>V</kbd> e dê <kbd>Enter</kbd>: ${o}.`
    : MAC ? `No Finder, aperte <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>G</kbd>, cole com <kbd>⌘</kbd> <kbd>V</kbd> e dê <kbd>Enter</kbd>.${tipo === 'pasta' ? '' : ' Se só abrir a pasta, dê duplo clique no vídeo.'}`
    : 'Cole o caminho no gerenciador de arquivos.';
  avisoBarra(`<b>${ok ? 'Caminho copiado.' : 'Não consegui copiar sozinho: selecione e copie o texto abaixo.'}</b> ${passo}<code>${cam.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`);
}

function mostra(c, s, opt = {}) {
  const ant = view.c, mudouCena = c !== ant || opt.forca;
  view = { c, s };
  if (mudouCena) {
    raizes.forEach((r, i) => {
      if (i === c) { r.classList.remove('saindo-tras'); r.classList.add('ativa'); }
      else if (r.classList.contains('ativa')) { r.classList.remove('ativa'); r.classList.toggle('saindo-tras', c < i); }
    });
  }
  fundoPara(c, s);
  aplicaPasso(c, s);
  const cena = CENAS[c];
  zoomUF = opt.zoom || null;
  aplicaMapa(cena.mapa ? cena.mapa(s) : null, opt.instant);
  atualizaMidias(); atualizaUI(); enviaEstado();
}
function irPara(i) { saidaN = 0; creditosFecha(); seloFecha(); pos = Math.max(0, Math.min(N - 1, i)); explorando = false; const p = PASSOS[pos]; mostra(p.c, p.s); }
/* depois do último slide: o 3º clique abre o selo, o 4º começa os créditos; durante os créditos, só o 5º clique
   tira da tela cheia (evita sair sem querer); com os créditos terminados (logo da CBU), o próximo clique fecha */
const CLIQUES_SAIDA = 5, CLIQUE_CREDITOS = 4;
let saidaN = 0;
function proximo() {
  if (!iniciado) return comecar(); if (explorando) return irPara(pos);
  if (pos < N - 1) return irPara(pos + 1);
  if (creditos) return cliqueCreditos();
  saidaN++;
  if (saidaN >= CLIQUE_CREDITOS) return creditosAbre();
  if (saidaN >= 3) seloAbre();   /* do 3º clique de saída em diante: o selo da Kupim Digital abre e fica aberto */
  enviaEstado();
}
/* selo Kupim Digital: aberto à força até o mouse passar por cima (ou, no celular, até tocar nele) */
const CREDITOS = [['t', 'AGRADECIMENTOS'],
  ['h', 'EQUIPE BRAUFONET'], ['s', '@BRAUFONET'], ['n', 'Ana Paula Lauzid'], ['n', 'Jairo Nunes'], ['n', 'José Wanderley'], ['n', 'Jailson Mota'], ['n', 'Water Veríssimo'],
  ['h', 'TESTEMUNHAS E COLABORADORES'], ['n', 'Newton Cardoso'], ['s', 'Colares, Pará'], ['n', 'Prof. Marlon Tenório'], ['s', 'astrônomo'], ['n', 'Chiquinho de Igatu'], ['s', 'guia turístico, Bahia'],
  ['h', 'APOIO'], ['n', 'Edison Boaventura Jr.'], ['s', 'canal Enigmas e Mistérios'], ['n', 'Viagens da Ana'], ['s', '@viagensdaana'],
  ['h', 'MINHA FAMÍLIA'], ['n', 'Ana Paula Lauzid'], ['n', 'Allan Lauzid'], ['n', 'Adrian Lauzid'], ['n', 'Ana Luiza Lauzid'], ['i', '…e os gatos, Nino e Milkway'],
  ['h', 'SITE DA APRESENTAÇÃO'], ['n', 'Kupim Digital'], ['s', 'kupimdigital.com.br'],
  ['f', 'OBRIGADO!']];
let creditos = null;   /* { el, anim, t, fim: já está na logo, cliques } */
function creditosAbre() {
  const el = document.createElement('div'); el.id = 'creditos';
  el.innerHTML = '<div class="cr-janela"><div class="cr-rolo">' + CREDITOS.map(([k, v]) => `<div class="cr-${k}">${v}</div>`).join('') + '</div></div><img class="cr-logo" src="assets/logo_cbu.png" alt="CBU">';
  palco.appendChild(el);
  document.body.classList.add('creditos'); seloAbre();
  const rolo = el.querySelector('.cr-rolo'), ultimo = rolo.lastElementChild;
  const ate = 540 - (ultimo.offsetTop + ultimo.offsetHeight / 2);   /* termina com o OBRIGADO no meio da tela */
  const c = creditos = { el, fim: false, cliques: 0, t: 0 };
  c.anim = rolo.animate([{ transform: 'translateY(1080px)' }, { transform: `translateY(${ate}px)` }], { duration: (1080 - ate) / 75 * 1000, fill: 'forwards' });
  c.anim.onfinish = () => { c.t = setTimeout(() => { c.fim = true; el.classList.add('na-logo'); enviaEstado(); }, 2500); };
  enviaEstado();
}
function creditosFecha() {
  if (!creditos) return;
  clearTimeout(creditos.t); creditos.anim.cancel(); creditos.el.remove(); creditos = null;
  document.body.classList.remove('creditos');
}
function cliqueCreditos() {
  if (creditos.fim) return fechaApresentacao();
  if (++creditos.cliques === CLIQUES_SAIDA) saiTelaCheia();
  enviaEstado();
}
/* fecha o programa (.exe); no navegador, que pode recusar o fechamento, fica a tela preta */
function fechaApresentacao() {
  if (PROJ && window.opener && !window.opener.closed) try { window.opener.postMessage({ t: 'fechar' }, '*'); return; } catch (e) {}
  if (projWin && !projWin.closed) projWin.close();
  saiTelaCheia(); window.close();
  setTimeout(() => { preto = true; atualizaUI(); }, 300);
}
function seloAbre() { const w = $('#kupim-badge-wrap'); if (w) { w.classList.add('is-open'); w.dataset.forcado = '1'; } }
function seloFecha() { const w = $('#kupim-badge-wrap'); if (w) { w.classList.remove('is-open'); delete w.dataset.forcado; } }
function saiTelaCheia() {
  if (document.fullscreenElement) { try { navigator.keyboard && navigator.keyboard.unlock(); } catch (e) {} document.exitFullscreen().catch(() => {}); }
}
function anterior() { if (!iniciado) return; if (creditos) return irPara(N - 1); if (explorando) return irPara(pos); if (pos > 0) irPara(pos - 1); }
/* qualquer pulo vira o novo ponto do roteiro: o próximo clique continua dali */
function explorar(c, s) { const i = PASSOS.findIndex(p => p.c === c && p.s === s); if (i >= 0) irPara(i); }
function adotar() { const i = PASSOS.findIndex(p => p.c === view.c && p.s === view.s); if (i >= 0) irPara(i); }
function cenaDoCaso(id) { return CENAS.findIndex(c => c.caso === id); }
function abreCaso(id) { const ci = cenaDoCaso(id); if (ci >= 0) explorar(ci, Math.min(1, CENAS[ci].nPassos - 1)); }

function atualizaUI() {
  document.body.classList.toggle('explorando', explorando);
  document.body.classList.toggle('ultimo-slide', iniciado && !explorando && pos === N - 1);
  document.body.classList.toggle('primeiro-slide', iniciado && !explorando && pos === 0);
  const c = CENAS[view.c], cp = CENAS[PASSOS[pos].c];
  const t = $('#pilula-txt'); if (t) t.textContent = `Explorando ${c.id} · ${c.nome}  —  roteiro parado em ${cp.id}`;
  const b = $('#barra-pos'); if (b) b.textContent = `${pos + 1}/${N} · ${cp.id}`;
  $('#preto').classList.toggle('on', preto);
}

/* =====================================================================
   VISÃO GERAL (constelação)
   ===================================================================== */
const VPOS = { 1: [210, 820], 2: [440, 600], 3: [300, 330], 4: [640, 290], 5: [900, 520], 6: [1130, 820], 7: [1230, 420], 8: [1480, 260], 9: [1720, 430], 10: [1560, 720], 11: [1780, 900] };
function montaVisao() {
  const secs = Object.keys(A.SECOES).map(Number);
  let h = `<div class="v-titulo">Visão geral</div><div class="v-dica">Clique num tópico ou numa bolinha (subtópico) para ir direto até ele · a apresentação continua dali · Esc fecha</div><svg viewBox="0 0 1920 1080">`;
  h += `<path class="lig" d="M${secs.map(s => VPOS[s].join(' ')).join('L')}"/>`;
  secs.forEach(s => {
    const [x, y] = VPOS[s], cs = CENAS.map((c, i) => [c, i]).filter(([c]) => c.sec === s), R = cs.length > 8 ? 135 : 100;
    h += `<g class="v-sec" data-sec="${s}" transform="translate(${x} ${y})"><circle class="halo" r="74" fill="transparent"/><g class="ret"><circle r="58" fill="rgba(10,19,33,.8)"/><circle r="38" fill="none"/><path d="M0-66V-48M0 48V66M-66 0H-48M48 0H66"/></g><text class="num" y="8">${String(s).padStart(2, '0')}</text><text y="${R + 40}">${A.SECOES[s]}</text></g>`;
    if (cs.length > 1) cs.forEach(([c, i], j) => {
      const a = (-90 + j * 360 / cs.length) * Math.PI / 180;
      h += `<circle class="v-dot" data-c="${i}" cx="${x + Math.cos(a) * R}" cy="${y + Math.sin(a) * R}" r="${cs.length > 8 ? 8 : 10}"><title>${c.id} · ${c.nome}</title></circle>`;
    });
  });
  h += `</svg><div class="v-tip"></div>`;
  visaoEl.innerHTML = h;
}
montaVisao();
function abreVisao() {
  if (creditos) irPara(N - 1);
  const sa = CENAS[view.c].sec, sr = CENAS[PASSOS[pos].c].sec;
  visaoEl.querySelectorAll('.v-sec').forEach(g => g.classList.toggle('atual', +g.dataset.sec === sa));
  visaoEl.querySelectorAll('.v-dot').forEach(d => { d.classList.toggle('atual', +d.dataset.c === view.c); d.classList.toggle('roteiro', +d.dataset.c === PASSOS[pos].c && +d.dataset.c !== view.c); });
  visaoEl.classList.add('on'); enviaEstado();
}
function fechaVisao() { visaoEl.classList.remove('on', 'mergulho'); enviaEstado(); }
function visaoAberta() { return visaoEl.classList.contains('on'); }
function mergulha(x, y, c) {
  visaoEl.style.transformOrigin = `${x / 19.2}% ${y / 10.8}%`;
  visaoEl.classList.add('mergulho');
  explorar(c, 0);
  setTimeout(() => { visaoEl.classList.remove('on', 'mergulho'); enviaEstado(); }, 750);
}
visaoEl.addEventListener('click', e => {
  e.stopPropagation();
  const d = e.target.closest('.v-dot');
  if (d) { return mergulha(+d.getAttribute('cx'), +d.getAttribute('cy'), +d.dataset.c); }
  const g = e.target.closest('.v-sec');
  if (g) { const s = +g.dataset.sec, [x, y] = VPOS[s]; return mergulha(x, y, CENAS.findIndex(c => c.sec === s)); }
});

/* =====================================================================
   ENTRADAS: teclado, mouse, clicker
   ===================================================================== */
function comecar() {
  if (iniciado) return;
  iniciado = true; somLiberado = true; inicioTs = Date.now();
  const pr = $('#prep'); if (pr) pr.classList.add('oculta');
  const gp = $('#guia-proj'); if (gp) gp.classList.remove('on');
  esperando = false; document.body.classList.remove('esperando'); document.body.classList.add('iniciado');
  irPara(0);
}
function alternaPreto() { preto = !preto; atualizaUI(); enviaEstado(); }
function alternaMudo() { mudo = !mudo; atualizaMidias(); enviaEstado(); const b = document.querySelector('[data-cmd=mudo]'); if (b) { b.classList.toggle('mudo', mudo); b.title = mudo ? 'Som desligado — clique para ligar (M)' : 'Som ligado — clique para silenciar (M)'; b.setAttribute('aria-label', mudo ? 'Som desligado' : 'Som'); } }
function alternaAjuda(f) { $('#ajuda').classList.toggle('oculta', f === false ? true : f === true ? false : undefined); }
function abreApresentador() {
  apWin = window.open('apresentador.html', 'apresentador_cbu', 'width=1500,height=950');
  setTimeout(atualizaEstadoAp, 800);
}
/* celular: ao entrar em tela cheia, trava na horizontal (só Android/Chrome; no iPhone não existe) */
let travado = false, avisoEl = null;
function travaHorizontal() {
  try { screen.orientation.lock('landscape').then(() => { travado = true; avisoGire(); }).catch(() => { travado = false; avisoGire(); }); } catch (e) { travado = false; }
}
function telaCheia() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().then(() => {
      if (CELULAR) travaHorizontal();
      /* no Chrome/Edge, mantém o Esc para a visão geral (para sair: segurar Esc ou avançar depois do último slide) */
      if (!APRES_DIRETO) try { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {}); } catch (e) {}
    }).catch(() => {});
  } else saiTelaCheia();
}

/* clique vindo da miniatura da tela do apresentador: age como um clique real no projetor */
function cliqueRemoto(a) {
  if (a.b === 2) { if (iniciado) { if (visaoAberta()) fechaVisao(); anterior(); } return; }
  const r = palco.getBoundingClientRect();
  const cx = r.left + (a.x / W) * r.width, cy = r.top + (a.y / H) * r.height;
  const el = document.elementFromPoint(cx, cy);
  if (!el) return;
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: cx, clientY: cy, view: window }));
}
function executa(cmd, arg) {
  if (APRES_DIRETO && ['visao', 'ajuda', 'apresentador'].includes(cmd)) return;   // link direto: só avançar/voltar
  switch (cmd) {
    case 'next': if (visaoAberta()) fechaVisao(); proximo(); break;
    case 'prev': if (visaoAberta()) fechaVisao(); anterior(); break;
    case 'ir': if (visaoAberta()) fechaVisao(); if (!iniciado) { iniciado = true; somLiberado = true; inicioTs = Date.now(); $('#prep').classList.add('oculta'); } irPara(arg); break;
    case 'visao': visaoAberta() ? fechaVisao() : abreVisao(); break;
    case 'preto': alternaPreto(); break;
    case 'mudo': alternaMudo(); break;
    case 'retomar': irPara(pos); break;
    case 'adotar': adotar(); break;
    case 'comecar': comecar(); break;
    case 'apresentador': abreApresentador(); break;
    case 'tela': telaCheia(); break;
    case 'iniciar': if (!iniciado) comecar(); break;
    case 'ajuda': alternaAjuda(); break;
    case 'clique': cliqueRemoto(arg || {}); break;
    case 'forcaplay': VPLAY.forca(); break;
  }
}

if (!MINI) {
  document.addEventListener('keydown', e => {
    const k = e.key;
    if (modoPainel) { teclaPainel(e); return; }
    if (k === 'F5' || (k === 'r' && e.ctrlKey)) { e.preventDefault(); return; }
    if (k === 'F11') { e.preventDefault(); telaCheia(); return; }
    if (k === 'F12') return;
    if (!$('#ajuda').classList.contains('oculta')) { if (['Escape', 'h', 'H', '?', 'Enter'].includes(k)) { alternaAjuda(false); e.preventDefault(); } return; }
    if (!iniciado) {
      // só a tela de espera (modo uma tela) começa pelo clicker; a projeção começa pelo painel
      if (esperando && !PROJ && ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); comecar(); }
      return;
    }
    let h = true;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) executa('next');
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) executa('prev');
    else if (['Escape', 'o', 'O', 'Tab'].includes(k)) executa('visao');
    else if (['b', 'B', '.', ','].includes(k)) executa('preto');
    else if (['m', 'M'].includes(k)) executa('mudo');
    else if (['h', 'H', '?'].includes(k)) executa('ajuda');
    else if (['p', 'P'].includes(k)) executa('apresentador');
    else if (k === 'Home') executa('ir', 0);
    else if (k === 'End') executa('ir', N - 1);
    else h = false;
    if (h) e.preventDefault();
  });

  palco.addEventListener('click', e => {
    if (!iniciado) { if (esperando && !PROJ) comecar(); return; }
    const nav = e.target.closest('[data-ir-caso]');
    if (nav) { e.stopPropagation(); const k = A.CASOS[+nav.dataset.irCaso]; if (k) abreCaso(k.id); return; }
    const tile = e.target.closest('.tile.on');
    if (tile) { e.stopPropagation(); abreCaso(tile.dataset.caso); return; }
    if (e.target.closest('.interativo,button,.pino,#visao,#pilula')) return;
    if (preto) return alternaPreto();
    const mv = e.target.closest('.painel-midia.on > .item-painel.vis');
    if (mv && mv._video && !emAnalise(mv)) { e.stopPropagation(); alternaPausa(mv); mostraCtl(mv); return; }
    /* tela dividida ao meio: lado direito avança, lado esquerdo volta (o clique direito do mouse também volta, abaixo) */
    if (e.clientX < innerWidth / 2) anterior(); else proximo();
  });
  palco.addEventListener('contextmenu', e => { e.preventDefault(); if (iniciado) anterior(); });
  $('#pil-volta').addEventListener('click', e => { e.stopPropagation(); irPara(pos); });
  $('#pil-adota').addEventListener('click', e => { e.stopPropagation(); adotar(); });

  document.querySelectorAll('#barra [data-cmd]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.blur(); executa(b.dataset.cmd); }));
  atualizaGrupoVideo();
  $('#gv-copia-video').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); if (e.currentTarget.getAttribute('aria-disabled') !== 'true') copiaCaminho('video'); });
  $('#gv-copia-pasta').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); if (e.currentTarget.getAttribute('aria-disabled') !== 'true') copiaCaminho('pasta'); });
  $('#b-zip').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); avisoBarra('<b>Download do site completo (.zip) iniciado.</b> Quando terminar, <b>extraia</b> o .zip e abra o <b>index.html</b> da pasta extraída. Precisa de internet.'); });
  $('#prep-tela').onclick = telaCheia;
  $('#prep-ajuda').onclick = () => alternaAjuda(true);
  $('#ajuda-fechar').onclick = () => alternaAjuda(false);

  // barra e cursor
  let tCursor = 0, tBarra = 0, tAnel = 0, barraRapida = false, chBarra = ''; const barra = $('#barra');
  /* ícone de tela cheia da barra acompanha o estado */
  document.addEventListener('fullscreenchange', () => { const b = document.querySelector('#barra [data-cmd=tela]'); if (b) b.classList.toggle('em-tela', !!document.fullscreenElement); });
  const anel = document.createElement('div'); anel.id = 'anel-menu'; anel.setAttribute('aria-hidden', 'true');
  anel.innerHTML = '<svg viewBox="0 0 38 38"><circle cx="19" cy="19" r="16"/></svg>'; document.body.appendChild(anel);
  const cancelaAnel = () => { clearTimeout(tAnel); tAnel = 0; anel.classList.remove('on'); };
  /* quando a barra de controles aparece, o aviso "voltar ao roteiro" sobe para ficar visível acima dela */
  const pilula = $('#pilula');
  window.__ajustaPilula = () => {
    const r = palco.getBoundingClientRect(), fundoPalco = innerHeight - r.bottom;
    let base = 26;
    if (barra.classList.contains('on')) base = Math.max(26, (barra.offsetHeight + 16 + 14 - fundoPalco) / escalaAtual);
    pilula.style.bottom = base + 'px';
  };
  new MutationObserver(window.__ajustaPilula).observe(barra, { attributes: true, attributeFilter: ['class'] });
  /* aba com seta no topo da barra: esconde a barra até o mouse sair e voltar à parte de baixo */
  let barraBloq = false;
  $('#barra-ocultar').addEventListener('click', e => { e.stopPropagation(); barraBloq = true; cancelaAnel(); barra.classList.remove('on'); e.currentTarget.blur(); });
  addEventListener('mousemove', e => {
    document.body.classList.remove('cursor-oculto'); clearTimeout(tCursor);
    tCursor = setTimeout(() => document.body.classList.add('cursor-oculto'), 2500);
    if (barraBloq && e.clientY < innerHeight - 160) barraBloq = false;   // saiu da parte de baixo: libera
    if (e.clientY > innerHeight - 90 && iniciado && !barraBloq) {
      clearTimeout(tBarra);
      // com o mouse na parte de baixo, o anel amarelo enche em 3 s e só então a barra abre
      // só na 1ª vez (por slide): depois que a barra já abriu uma vez, abre na hora; ao mudar de slide os 3 s voltam
      const ch = pos + '|' + view.c + '|' + view.s; if (ch !== chBarra) { chBarra = ch; barraRapida = false; }
      if (!barra.classList.contains('on') && !tAnel) {
        if (barraRapida) barra.classList.add('on');
        else {
          anel.classList.add('on');
          tAnel = setTimeout(() => { tAnel = 0; anel.classList.remove('on'); barraRapida = true; barra.classList.add('on'); }, 3000);
        }
      }
    } else {
      cancelaAnel();
      if (!barra.matches(':hover')) { clearTimeout(tBarra); tBarra = setTimeout(() => barra.classList.remove('on'), 1200); }
    }
  });
  // dica de nome da cena na visão geral
  visaoEl.addEventListener('mousemove', e => {
    const tip = visaoEl.querySelector('.v-tip'), d = e.target.closest('.v-dot');
    if (!d) { tip.style.opacity = 0; return; }
    const c = CENAS[+d.dataset.c]; tip.textContent = `${c.id} · ${c.nome}`;
    // mantém a etiqueta dentro da tela: perto da borda, abre para o outro lado do ponto
    const cx = +d.getAttribute('cx'), cy = +d.getAttribute('cy'), w = tip.offsetWidth, h = tip.offsetHeight, m = 12;
    let x = cx + 18; if (x + w > W - m) x = cx - 18 - w; x = Math.max(m, Math.min(W - w - m, x));
    let y = cy - h / 2; y = Math.max(m, Math.min(H - h - m, y));
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.style.opacity = 1;
  });
}

/* =====================================================================
   VIGIA DE REPRODUÇÃO + BOTÃO ▶
   Força os vídeos que deveriam estar tocando. Se o navegador recusar o som (autoplay),
   toca mudo na hora e o botão ▶ aparece (um clique libera o som). Se o vídeo não toca por
   falta de carga, o botão mostra ao lado a porcentagem já baixada. O painel recebe o mesmo estado.
   ===================================================================== */
const VPLAY = (() => {
  if (MINI) return { forca() {} };
  const box = document.createElement('div');
  box.id = 'vplay';
  box.innerHTML = '<span class="vp-dots" role="status" aria-label="Carregando o vídeo"><i></i><i></i><i></i></span>';
  document.body.appendChild(box);
  ['click', 'mousedown', 'contextmenu', 'touchstart', 'touchend'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation()));
  const pct = v => { try { const d = v.duration; if (!d || !isFinite(d) || !v.buffered.length) return 0; return Math.max(0, Math.min(100, Math.floor(v.buffered.end(v.buffered.length - 1) / d * 100))); } catch (e) { return 0; } };
  function alvos() {
    const l = [];
    if (esperando || modoPainel || !iniciado || preto) return l;
    Object.values(camadas).forEach(cam => { const v = cam.midia && cam.midia._video; if (v && cam.vivo) l.push({ v, som: false, fundo: true }); });
    const r = raizes[view.c];
    if (r) r._midias.forEach(el => { const v = el._video; if (v && el._vis && !el._pausado && !emAnalise(el)) l.push({ v, som: !!el._som && somLiberado && !mudo, fundo: false }); });
    return l;
  }
  // tocando mudo porque o navegador recusou o som também conta como "tocando" (um clique em qualquer lugar devolve o som)
  const toca = a => !a.v.paused && !a.v.ended && a.v.readyState >= 3 && !(a.som && a.v.muted && !a.v._semSom);
  function tenta(a) {
    const v = a.v;
    if (v.error && Date.now() - (v._tl || 0) > 3000) { v._tl = Date.now(); try { v.load(); } catch (e) {} }
    v.preload = 'auto';
    v.muted = !a.som || !!v._semSom;
    const p = v.play();
    if (p && p.catch) p.catch(err => { if (err && err.name === 'NotAllowedError' && !v.muted) { v._semSom = true; v.muted = true; v.play().catch(() => {}); } });
  }
  /* vídeo que não destrava com play(): recarrega no mesmo ponto (reinicia o decodificador) */
  function recarrega(v) {
    try {
      const t = v.currentTime || 0;
      v.addEventListener('loadedmetadata', () => {
        try { v.currentTime = Math.max(0, Math.min(t, (v.duration || t) - 0.1)); } catch (e) {}
        v.play().catch(() => {});
      }, { once: true });
      v.load();
    } catch (e) {}
  }
  let ultimo = '', tEnvio = 0;
  function envia(falta, pc) {
    const k = falta + ':' + pc, agora = Date.now();
    if (k === ultimo && agora - tEnvio < 1500) return;
    ultimo = k; tEnvio = agora;
    const m = { t: 'vid', falta, pct: pc };
    try { if (PROJ && window.opener && !window.opener.closed) window.opener.postMessage(m, '*'); } catch (e) {}
    try { if (apWin && !apWin.closed) apWin.postMessage(m, '*'); } catch (e) {}
  }
  function tick() {
    const l = alvos();
    let ruins = [];
    l.forEach(a => {
      if (toca(a)) { a.v._ruim = 0; return; }
      tenta(a);
      a.v._ruim = (a.v._ruim || 0) + 1;
      if (a.v._ruim === 5 || (a.v._ruim > 5 && a.v._ruim % 8 === 0)) recarrega(a.v);   // ~2,5 s parado, depois a cada ~4 s
      if (a.v._ruim >= 3) ruins.push(a);      // ~1,5 s sem tocar
    });
    let falta = ruins.length > 0, pc = null;
    if (falta) {
      const a = ruins.find(x => !x.fundo) || ruins[0];
      if (a.v.readyState < 3) pc = pct(a.v);
    }
    box.classList.toggle('on', falta);   // 3 bolinhas girando; somem sozinhas quando o vídeo volta a tocar
    envia(falta, pc);
  }
  function forca() { alvos().forEach(a => { a.v._semSom = false; a.v._ruim = 0; tenta(a); }); setTimeout(tick, 400); }
  // qualquer clique ou tecla nesta janela também devolve o som aos vídeos que tocaram mudos
  const gesto = () => { alvos().forEach(a => { if (a.v._semSom) { a.v._semSom = false; tenta(a); } }); };
  document.addEventListener('pointerdown', gesto, true);
  document.addEventListener('keydown', gesto, true);
  setInterval(tick, 500);
  return { forca };
})();

/* =====================================================================
   COMUNICAÇÃO COM A TELA DO APRESENTADOR (funciona offline, sem servidor)
   ===================================================================== */
function enviaEstado() {
  if (MINI || !apWin || apWin.closed) return;
  try { apWin.postMessage({ t: 'estado', pos, view, explorando, preto, mudo, iniciado, inicioTs, visao: visaoAberta(), zoom: zoomUF, saida: (iniciado && !explorando && pos === N - 1) ? (creditos ? Math.max(CLIQUES_SAIDA - creditos.cliques, 0) : CLIQUE_CREDITOS - saidaN) : 0, creditos: creditos ? (creditos.fim ? 'logo' : 'rolando') : '' }, '*'); } catch (e) {}
}
function atualizaEstadoAp() {}

/* =====================================================================
   ASSISTENTE DE PREPARAÇÃO
   1) pergunta: duas telas ou uma?
   2a) uma tela: esta janela vira a tela de espera (em tela cheia); o 1º clique começa
   2b) duas telas: abre a janela de projeção (com instruções para arrastar e pôr em
       tela cheia); esta janela acompanha, vai para tela cheia e vira o painel do
       apresentador — sem recarregar (recarregar sairia da tela cheia)
   ===================================================================== */
const cheiaAqui = () => !!document.fullscreenElement || (innerHeight >= screen.height - 2 && innerWidth >= screen.width - 2);
function etapa(id) { document.querySelectorAll('.pp-etapa').forEach(x => x.classList.toggle('on', x.id === 'et-' + id)); }
function mostraEspera(on) { esperando = on; document.body.classList.toggle('esperando', on); atualizaMidias(); }
function textoTelas() {
  const el = $('#pp-telas-tx'); if (!el) return;
  const ext = window.screen && 'isExtended' in window.screen ? window.screen.isExtended : null;
  el.classList.toggle('ok', ext === true);
  el.innerHTML = ext === true ? '✓ Duas telas detectadas (projetor em modo Estender).'
    : ext === false ? 'Só uma tela detectada. Para usar o projetor como segunda tela: <kbd>Win</kbd> + <kbd>P</kbd> → <b>Estender</b>.'
    : 'Para usar o projetor como segunda tela, no Windows: <kbd>Win</kbd> + <kbd>P</kbd> → <b>Estender</b>.';
}
function abreProjecao() {
  const w = 1100, h = 660;
  projWin = window.open('index.html#projecao', 'cbu_projecao', `popup=yes,width=${w},height=${h},left=${(screen.availLeft || 0) + 80},top=${(screen.availTop || 0) + 80}`);
  projSt = null; projVisto = 0;
  if (!projWin) $('#dj-aberta-tx').innerHTML = '<span style="color:#F0A35E">O navegador bloqueou a janela. Permita pop-ups para este site (ícone na barra de endereço) e clique em “Abrir de novo”.</span>';
  atualizaDuas();
}
function projNaOutraTela() {
  if (!projSt) return false;
  const cx = projSt.wx + projSt.ww / 2, cy = projSt.wy + projSt.wh / 2;
  const L = screen.availLeft || 0, T = screen.availTop || 0;
  return cx < L || cx > L + screen.width || cy < T || cy > T + screen.height;
}
function marca(id, ok, chip) { const li = $('#' + id); if (!li) return; li.classList.toggle('feito', !!ok); if (chip != null) $('#' + id + '-chip').textContent = chip; }
function atualizaDuas() {
  if (!$('#et-duas')) return;
  const aberta = !!projWin && !projWin.closed, viva = aberta && Date.now() - projVisto < 4000;
  marca('dj-aberta', viva, aberta ? (viva ? 'aberta ✓' : 'abrindo…') : 'fechada');
  $('#dj-reabrir').hidden = aberta;
  const outra = viva && projNaOutraTela(), cheia = viva && projSt.cheia;
  marca('dj-outra', outra || (cheia && !('isExtended' in screen)), outra ? 'na outra tela ✓' : 'nesta tela');
  marca('dj-cheia', cheia, cheia ? 'tela cheia ✓' : 'janela comum');
  const esta = cheiaAqui();
  marca('dj-esta', esta, esta ? 'tela cheia ✓' : 'janela comum');
  $('#dj-esta-bt').hidden = esta;
  const falta = [!viva && 'a projeção não está aberta', viva && !cheia && 'a projeção ainda não está em tela cheia', !esta && 'esta janela não está em tela cheia'].filter(Boolean);
  $('#dj-aviso').textContent = falta.length ? 'Ainda falta: ' + falta.join(' · ') + '.' : '';
}
function entraPainel() {
  modoPainel = true; document.body.classList.add('modo-painel');
  const pr = $('#prep'); if (pr) pr.classList.add('oculta');
  atualizaMidias();
  painelFrame = document.createElement('iframe');
  painelFrame.id = 'painel-ap'; painelFrame.src = 'apresentador.html#embutido'; painelFrame.allow = 'fullscreen';
  painelFrame.addEventListener('load', () => { try { painelFrame.contentWindow.focus(); } catch (e) {} });
  document.body.appendChild(painelFrame);
}
/* no modo painel, teclas apertadas fora do roteiro (ex.: clicker) vão para a projeção */
function teclaPainel(e) {
  const k = e.key, m = { ArrowRight: 'next', ArrowDown: 'next', PageDown: 'next', ' ': 'next', Enter: 'next', ArrowLeft: 'prev', ArrowUp: 'prev', PageUp: 'prev', Backspace: 'prev', Escape: 'visao', o: 'visao', O: 'visao', b: 'preto', B: 'preto', '.': 'preto', m: 'mudo', M: 'mudo' };
  if (k === 'F11') { e.preventDefault(); telaCheia(); return; }
  if (m[k] && projWin && !projWin.closed) { e.preventDefault(); projWin.postMessage({ t: 'cmd', a: m[k] }, '*'); }
}
if (!MINI && !PROJ && $('#op-duas')) {
  textoTelas();
  try { if (window.screen && screen.addEventListener) screen.addEventListener('change', textoTelas); } catch (e) {}
  $('#op-uma').onclick = () => { if (!document.fullscreenElement) telaCheia(); $('#prep').classList.add('oculta'); mostraEspera(true); };
  $('#op-duas').onclick = () => { etapa('duas'); abreProjecao(); };
  // pergunta "duas telas ou uma": setas (ou clicker) escolhem o botão, Enter confirma
  document.addEventListener('keydown', e => {
    const d = $('#descanso');
    if ((d && !d.classList.contains('fora')) || $('#prep').classList.contains('oculta') || !$('#et-pergunta').classList.contains('on')) return;
    if ($('#pp-app-dlg').classList.contains('on') || !$('#ajuda').classList.contains('oculta')) return;
    const ops = [$('#op-duas'), $('#op-uma')], i = ops.indexOf(document.activeElement);
    const passo = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (passo) ops[i < 0 ? 0 : (i + passo + 2) % 2].focus({ preventScroll: true });
    else if (e.key === 'Enter' && i >= 0) { if (!e.repeat) ops[i].click(); }
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  $('#dj-reabrir').onclick = abreProjecao;
  $('#dj-esta-bt').onclick = telaCheia;
  $('#dj-voltar').onclick = () => { if (projWin && !projWin.closed) projWin.close(); projWin = null; etapa('pergunta'); };
  $('#dj-avancar').onclick = entraPainel;
  $('#pp-abre-app').onclick = () => $('#pp-app-dlg').classList.add('on');
  $('#pp-app-fecha').onclick = () => $('#pp-app-dlg').classList.remove('on');
  $('#pp-app-dlg').addEventListener('click', e => { if (e.target.id === 'pp-app-dlg') e.currentTarget.classList.remove('on'); });
  setInterval(atualizaDuas, 700);
  document.addEventListener('fullscreenchange', atualizaDuas); addEventListener('resize', atualizaDuas);
}
/* janela de projeção: instruções até ficar em tela cheia; depois, tela de espera */
if (PROJ) {
  const pr = $('#prep'); if (pr) pr.remove();
  document.title = 'Projeção — ' + document.title;
  mostraEspera(true);
  const gp = $('#guia-proj');
  const guia = () => gp.classList.toggle('on', !iniciado && !cheiaAqui());
  $('#gp-cheia').onclick = e => { e.stopPropagation(); telaCheia(); };
  const avisa = () => { if (window.opener && !window.opener.closed) try { window.opener.postMessage({ t: 'proj', cheia: cheiaAqui(), wx: screenX, wy: screenY, ww: outerWidth, wh: outerHeight, iniciado }, '*'); } catch (e) {} };
  document.addEventListener('fullscreenchange', () => { guia(); avisa(); });
  addEventListener('resize', () => { guia(); avisa(); });
  setInterval(avisa, 1000); guia(); avisa();
}

addEventListener('message', e => {
  const d = e.data || {};
  if (!MINI && !PROJ) {
    if (painelFrame && e.source === painelFrame.contentWindow) {        // painel → projeção
      if (d.t === 'telaPainel') return telaCheia();
      if (d.t === 'reabrirProj') return abreProjecao();
      if (projWin && !projWin.closed) projWin.postMessage(d, '*');
      return;
    }
    if (projWin && e.source === projWin) {                               // projeção → painel
      if (d.t === 'fechar') return fechaApresentacao();
      if (d.t === 'proj') { projSt = d; projVisto = Date.now(); atualizaDuas(); return; }
      if (painelFrame) painelFrame.contentWindow.postMessage(d, '*');
      return;
    }
  }
  if (MINI) {
    if (d.t === 'mostrar') {
      if (d.pos != null) pos = d.pos;
      explorando = !!d.explorando; preto = !!d.preto;
      document.body.classList.toggle('esperando', d.iniciado === false);
      mostra(d.c, d.s, { instant: true, forca: true, zoom: d.zoom });
      if (d.visao) abreVisao(); else fechaVisao();
    }
    return;
  }
  if (d.t === 'ola') { apWin = e.source; atualizaEstadoAp(); enviaEstado(); }
  else if (d.t === 'cmd') { apWin = e.source; executa(d.a, d.i); }
});

/* =====================================================================
   PWA: "Instalar como aplicativo" = baixar TUDO + conferir + instalar.
   - nada é baixado sem a pessoa aceitar o aviso;
   - o manifest (que torna o site instalável) só é ligado depois que todos os
     arquivos estão salvos e conferidos — assim não dá para instalar pela metade;
   - "Remover app e arquivos" apaga tudo e mostra como tirar o ícone, por sistema.
   ===================================================================== */
(function pwa() {
  if (MINI) return;
  const est = $('#pwa-estado'), det = $('#pwa-det'), prog = $('#pwa-prog'), bInst = $('#pwa-instalar'), bAtual = $('#pwa-atualizar'), bRem = $('#pwa-remover');
  if (!est) return;
  const V = window.VERSAO || { numero: '?', data: '' };
  const MB = n => (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' MB';
  const quando = iso => { if (!iso) return '—'; const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  $('#pwa-num').textContent = V.numero;
  const resumo = t => { const r = $('#pp-app-resumo'); if (r) r.textContent = t; };
  resumo(V.numero);
  $('#pwa-pub').textContent = 'publicada em ' + quando(V.data);
  const noApp = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;
  const estado = (t, cls) => { est.innerHTML = t; est.className = cls || ''; };
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const lsDel = k => { try { localStorage.removeItem(k); } catch (e) {} };

  /* sistema e navegador, para as instruções certas */
  const ua = navigator.userAgent, plat = (navigator.userAgentData && navigator.userAgentData.platform) || '';
  const SO = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/.test(ua) ? 'android' : /CrOS/.test(ua) ? 'chromeos' : /Windows/.test(ua + plat) ? 'windows'
    : /Mac/.test(ua + plat) ? 'mac' : 'linux';
  const NAV = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'navegador';
  const instalavel = 'onbeforeinstallprompt' in window;   // Chrome, Edge, Opera, Samsung Internet (Android/PC)

  /* caixa de aviso dentro da tela de preparação (sem os pop-ups do navegador) */
  const modal = $('#pwa-modal');
  function pergunta(tit, html, botoes) {
    return new Promise(res => {
      $('#pm-tit').textContent = tit; $('#pm-txt').innerHTML = html;
      const bx = $('#pm-bts'); bx.innerHTML = '';
      botoes.forEach(([rot, val, cls]) => {
        const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = rot;
        b.onclick = e => { e.stopPropagation(); modal.classList.remove('on'); res(val); }; bx.appendChild(b);
      });
      modal.classList.add('on');
    });
  }

  if (!HTTP || !('serviceWorker' in navigator) || !window.caches) {
    estado('Aberto direto do arquivo: a apresentação funciona normalmente, mas instalar como aplicativo não está disponível assim.', 'aviso');
    det.innerHTML = 'Aberto pelo index.html, tudo já está neste computador e funciona sem internet. Para instalar como aplicativo (PC ou celular), abra pelo endereço <b>https</b> do site.';
    return;
  }

  /* ---------- situação dos arquivos salvos neste aparelho ---------- */
  const chave = u => new URL(u, location.href).href;
  const IDX = chave('__indice_offline');
  let lista = null;
  async function pegaLista() {
    try { const r = await fetch('arquivos.json', { cache: 'no-store' }); if (r.ok) return lista = await r.json(); } catch (e) {}
    return lista = (await listaPronta) || lista;
  }
  async function situacao(conferir) {
    const L = lista || await pegaLista(); if (!L) return null;
    // não cria caches vazios só para olhar: nada é guardado antes de a pessoa aceitar
    const existe = (await caches.has('cbu-midia-v1')) && (await caches.has('cbu-nucleo-v1'));
    const c = existe || conferir === 'criar' ? await caches.open('cbu-midia-v1') : null, n = c ? await caches.open('cbu-nucleo-v1') : null;
    const idxR = c ? await c.match(IDX) : null, idx = idxR ? await idxR.json() : {};
    let ok = 0, okB = 0, tot = 0;
    for (const a of L.arquivos) {
      tot += a.tam;
      if (idx[a.url] !== a.h) continue;
      if (!c) continue;
      const r = await (/^midia\//.test(a.url) ? c : n).match(chave(a.url)); if (!r) continue;
      if (conferir === true) { const t = (await r.blob()).size; if (t !== a.tam) { delete idx[a.url]; continue; } }
      ok++; okB += a.tam;
    }
    return { L, idx, c, n, ok, okB, tot, falta: L.arquivos.length - ok, nunca: !idx.__meta && ok === 0 };
  }
  const completo = s => s && s.falta === 0;

  /* o manifest só entra quando está tudo salvo (ou já rodando como aplicativo) */
  function ligaManifest() {
    if (document.querySelector('link[rel="manifest"]')) return;
    const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l);
  }
  async function registraSW() { try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; } catch (e) {} }

  /* ---------- instalação ---------- */
  let pedido = null, baixando = false, cancelar = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; mostra(); });
  addEventListener('appinstalled', () => { lsSet('cbu-instalado-em', new Date().toISOString()); pedido = null; mostra(); });

  async function baixar() {
    baixando = true; cancelar = false; mostraBotoes(null);
    await registraSW();
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
    await pegaLista();
    const s = await situacao('criar'); if (!s) { baixando = false; estado('Sem conexão com o site: não foi possível baixar agora.', 'aviso'); return mostra(); }
    let feito = s.okB, erros = 0;
    for (const a of s.L.arquivos) {
      if (cancelar) break;
      const cache = /^midia\//.test(a.url) ? s.c : s.n;
      if (s.idx[a.url] === a.h && (await cache.match(chave(a.url)))) continue;
      estado(`Baixando ${a.url.split('/').pop()}… <span class="pwa-pct">${Math.round(100 * feito / s.tot)}%</span>`);
      try {
        const r = await fetch(a.url, { cache: 'no-store' });
        if (!r.ok) throw new Error(r.status);
        await cache.put(chave(a.url), r);
        s.idx[a.url] = a.h; await s.c.put(IDX, new Response(JSON.stringify(s.idx)));
        feito += a.tam; prog.style.width = (100 * feito / s.tot) + '%';
      } catch (e) { erros++; }
    }
    if (!cancelar) {
      estado('Conferindo os arquivos salvos…');
      const v = await situacao(true);
      await v.c.put(IDX, new Response(JSON.stringify(v.idx)));
      if (completo(v)) {
        v.idx.__meta = { numero: v.L.numero || V.numero, data: v.L.data || V.data, versao: v.L.versao, baixadoEm: new Date().toISOString() };
        await v.c.put(IDX, new Response(JSON.stringify(v.idx)));
        lsSet('cbu-offline', '1');
      } else erros = Math.max(erros, v.falta);
    }
    baixando = false;
    await mostra();
    if (cancelar) estado('Download cancelado. O aplicativo não foi instalado.', 'aviso');
    else if (erros) estado(`${erros} arquivo(s) não baixaram ou vieram incompletos — verifique a conexão e clique de novo.`, 'aviso');
  }

  const TXT_IOS = 'No iPhone/iPad a instalação é feita pelo Safari: toque em <b>Compartilhar</b> <span class="pm-ico">⬆︎</span> → <b>Adicionar à Tela de Início</b>. Depois <b>abra o aplicativo pelo ícone</b>: ele pede para baixar os arquivos (o app da tela de início tem armazenamento próprio).';
  async function clicaInstalar() {
    const s = await situacao(false);
    // já está tudo salvo: só falta a janela de instalação do navegador
    if (completo(s) && pedido) { pedido.prompt(); const r = await pedido.userChoice.catch(() => ({})); pedido = null; if (r && r.outcome === 'accepted') lsSet('cbu-instalado-em', new Date().toISOString()); return mostra(); }
    if (completo(s) && !noApp) {
      if (SO === 'ios') return pergunta('Instalar no iPhone/iPad', TXT_IOS, [['Entendi', 1, 'grande']]);
      return pergunta('Quase lá', `Os arquivos já estão salvos. Se a janela de instalação não abrir, use o ícone de instalar na barra de endereço do ${NAV} (⊕ ou 🖥︎) ou o menu ⋮ → <b>Instalar</b>.`, [['Ok', 1, 'grande']]);
    }
    if (SO === 'ios' && !noApp) return pergunta('Instalar no iPhone/iPad', TXT_IOS, [['Entendi', 1, 'grande']]);
    const tam = s ? MB(s.tot - s.okB) : 'todos os arquivos';
    let aviso = `Para funcionar <b>100% sem internet</b>, ${noApp ? 'o aplicativo' : 'a instalação'} vai baixar <b>todos os arquivos da apresentação (${tam})</b>, incluindo vídeos e imagens, e guardar neste aparelho.<br><br>Se você não aceitar, nada é baixado${noApp ? '' : ' e o aplicativo não é instalado'}.`;
    if (!instalavel && !noApp) aviso += `<br><br><span class="pm-alerta">O ${NAV} não instala sites como aplicativo. Os arquivos ficam salvos e a apresentação funciona sem internet <b>neste navegador</b>. Para ter o ícone de aplicativo, use Chrome ou Edge.</span>`;
    const c = navigator.connection; if (c && (c.type === 'cellular' || c.saveData)) aviso += '<br><br><span class="pm-alerta">Você parece estar nos dados móveis.</span>';
    const ok = await pergunta(noApp ? 'Baixar para uso offline' : 'Instalar como aplicativo', aviso, [['Cancelar', 0], [noApp || !instalavel ? `Baixar (${tam})` : `Baixar e instalar (${tam})`, 1, 'grande']]);
    if (!ok) return;
    await baixar();
    if (completo(await situacao(false))) {
      ligaManifest();
      if (!noApp && instalavel) estado('✓ Tudo salvo e conferido. Clique em <b>Concluir instalação</b>.', 'ok');
    }
  }
  bInst.onclick = () => { if (baixando) { cancelar = true; return; } clicaInstalar(); };

  /* ---------- remover tudo + instruções para tirar o ícone ---------- */
  const PASSOS_REMOVER = {
    windows: `<ol><li>Abra o aplicativo <b>CBU 2026</b>.</li><li>No topo da janela, clique no menu <b>⋮</b> (ou <b>⋯</b> no Edge) → <b>Desinstalar</b>.</li></ol><p>Ou: <b>Configurações do Windows → Aplicativos → Aplicativos instalados</b> → procure <b>CBU 2026</b> → <b>Desinstalar</b>.</p>`,
    mac: `<ol><li>Abra o aplicativo <b>CBU 2026</b>.</li><li>No topo da janela, clique no menu <b>⋮</b> → <b>Desinstalar</b>.</li></ol><p>Ou, no Finder: pasta <b>Aplicativos → Aplicativos do ${NAV === 'Edge' ? 'Edge' : 'Chrome'}</b> → arraste <b>CBU 2026</b> para o Lixo.</p>`,
    android: `<ol><li>Na tela inicial, <b>toque e segure</b> o ícone <b>CBU 2026</b>.</li><li>Toque em <b>Desinstalar</b> (ou arraste o ícone até <b>Desinstalar</b>).</li></ol>`,
    ios: `<ol><li>Na Tela de Início, <b>toque e segure</b> o ícone <b>CBU 2026</b>.</li><li>Toque em <b>Remover App</b> → <b>Apagar da Tela de Início</b>.</li></ol>`,
    chromeos: `<ol><li>Abra o <b>Inicializador</b> (tecla de busca).</li><li>Clique com o botão direito em <b>CBU 2026</b> → <b>Desinstalar</b>.</li></ol>`,
    linux: `<ol><li>Abra o aplicativo <b>CBU 2026</b>.</li><li>No topo da janela, clique no menu <b>⋮</b> → <b>Desinstalar</b>.</li></ol>`
  };
  const NOME_SO = { windows: 'Windows', mac: 'macOS', android: 'Android', ios: 'iPhone/iPad', chromeos: 'Chromebook', linux: 'Linux' };
  bRem.onclick = async () => {
    const s = await situacao(false);
    const ok = await pergunta('Remover aplicativo e arquivos', `Isso apaga <b>todos os arquivos da apresentação salvos neste aparelho</b>${s && s.okB ? ` (${MB(s.okB)})` : ''}. Depois disso ela só funciona com internet.<br><br>Em seguida mostramos como tirar o ícone do aplicativo — por segurança, nenhum site consegue desinstalar um aplicativo sozinho.`, [['Cancelar', 0], ['Apagar tudo', 1, 'perigo']]);
    if (!ok) return;
    estado('Apagando…');
    for (const k of await caches.keys()) await caches.delete(k);
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    ['cbu-offline', 'cbu-instalado-em'].forEach(lsDel);
    prog.style.width = '0%';
    await pergunta(`Arquivos apagados ✓ — agora tire o ícone (${NOME_SO[SO]})`, PASSOS_REMOVER[SO] + `<p class="pm-nota">Se o aplicativo nunca foi instalado neste aparelho, não há mais nada a fazer.</p>`, [['Recarregar a página', 1, 'grande']]);
    location.reload();
  };

  /* ---------- forçar atualização: apaga a cópia salva e baixa tudo de novo ---------- */
  bAtual.onclick = async () => {
    try { const r = await fetch('arquivos.json', { cache: 'no-store' }); if (!r.ok) throw 0; }
    catch (e) { estado('Sem conexão com o site: não dá para atualizar agora. A cópia salva continua funcionando.', 'aviso'); return; }
    const ok = await pergunta('Forçar atualização', 'Apaga a cópia salva neste aparelho e baixa <b>tudo de novo</b> da versão publicada. Use se algo parecer desatualizado.', [['Cancelar', 0], ['Atualizar agora', 1, 'grande']]);
    if (!ok) return;
    estado('Apagando a cópia salva e recarregando…');
    for (const k of await caches.keys()) await caches.delete(k);
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    try { sessionStorage.setItem('cbu-rebaixar', '1'); } catch (e) {}
    location.reload();
  };

  /* ---------- tela ---------- */
  function mostraBotoes(s) {
    const temAlgo = s && s.okB > 0;
    bAtual.disabled = baixando || !temAlgo; bRem.disabled = baixando || !(temAlgo || noApp || lsGet('cbu-instalado-em'));
    bInst.disabled = false; bInst.classList.toggle('grande', false);
    if (baixando) { bInst.textContent = '✕ Cancelar download'; return; }
    if (noApp) { bInst.textContent = completo(s) ? '✓ Aplicativo instalado' : `⬇ Baixar para uso offline (${MB(s.tot - s.okB)})`; bInst.disabled = completo(s); return; }
    if (completo(s)) {
      if (lsGet('cbu-instalado-em') && !pedido) { bInst.textContent = '✓ Instalado neste aparelho'; bInst.disabled = true; }
      else { bInst.textContent = '✔ Concluir instalação'; bInst.classList.add('grande'); }
      return;
    }
    if (s && !s.nunca) { bInst.textContent = `⬇ Atualizar o aplicativo (${MB(s.tot - s.okB)})`; return; }
    bInst.textContent = '📲 Instalar como aplicativo';
  }
  async function mostra() {
    const s = await situacao(false);
    if (!s) { estado('Não foi possível ler a lista de arquivos.', 'aviso'); return; }
    if (baixando) return;
    const meta = s.idx.__meta;
    $('#pwa-baixado').textContent = completo(s) ? `${s.ok}/${s.L.arquivos.length} · ${quando(meta && meta.baixadoEm)}` : s.ok ? `${s.ok}/${s.L.arquivos.length} (incompleto)` : 'nenhum';
    const inst = lsGet('cbu-instalado-em');
    $('#pwa-instalado').textContent = noApp ? 'sim (aberto como aplicativo)' : inst ? quando(inst) : 'não';
    if (s.L.numero && s.L.numero !== V.numero) $('#pwa-pub').innerHTML = `publicada em ${quando(V.data)} · <span class="nova">versão mais nova disponível: ${s.L.numero}</span>`;
    prog.style.width = (100 * s.okB / s.tot) + '%';
    resumo(completo(s) ? `${V.numero} · 100% offline ✓` : s.ok ? `${V.numero} · atualização disponível` : `${V.numero} · instalar`);
    if (completo(s)) { ligaManifest(); estado(`✓ 100% offline — ${s.L.arquivos.length} arquivos (${MB(s.tot)}) salvos e conferidos neste aparelho.`, 'ok'); }
    else if (s.nunca) estado(noApp ? `Para funcionar sem internet, falta baixar ${MB(s.tot)}.` : `Instale como aplicativo para usar <b>100% sem internet</b> (${MB(s.tot)}).`, noApp ? 'aviso' : '');
    else estado(`Há ${s.falta} arquivo(s) novos ou alterados (${MB(s.tot - s.okB)}). Atualize para continuar 100% offline.`, 'aviso');
    det.innerHTML = SO === 'ios' && !noApp ? 'No iPhone/iPad: Compartilhar → <b>Adicionar à Tela de Início</b>, depois abra pelo ícone.' : '';
    mostraBotoes(s);
  }

  (async () => {
    // só usa o service worker se a pessoa já aceitou baixar antes (ou se está aberto como aplicativo)
    const jaReg = (await navigator.serviceWorker.getRegistrations()).length > 0;
    if (jaReg || noApp || lsGet('cbu-offline')) registraSW();
    await mostra();
    let rebaixar = null; try { rebaixar = sessionStorage.getItem('cbu-rebaixar'); sessionStorage.removeItem('cbu-rebaixar'); } catch (e) {}
    if (rebaixar) { await baixar(); if (completo(await situacao(false))) ligaManifest(); return; }
    // aberto como aplicativo e faltando arquivos (ex.: iPhone, ou atalho criado sem passar pelo botão): oferece baixar
    const s = await situacao(false);
    if (noApp && s && !completo(s)) clicaInstalar();
  })();
})();

/* ---------------- tela de descanso ---------------- */
(function descanso() {
  const d = $('#descanso'); if (!d) return;
  if (MINI || PROJ || APRES_DIRETO) { d.remove(); return; }
  let saiu = false;
  const sai = () => {
    if (saiu) return; saiu = true;
    d.classList.add('fora');
    document.removeEventListener('keydown', tecla, true);
    setTimeout(() => d.remove(), 700);
    const q = $('#op-duas'); if (q) setTimeout(() => q.focus({ preventScroll: true }), 50);
  };
  const tecla = e => { if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; if (e.key !== 'F11') { e.preventDefault(); e.stopPropagation(); } sai(); };
  d.addEventListener('click', e => { e.stopPropagation(); sai(); });
  document.addEventListener('keydown', tecla, true);
  d.focus({ preventScroll: true });
})();

/* ---------------- selo Kupim Digital ---------------- */
(function selo() {
  const wrap = $('#kupim-badge-wrap'), badge = $('#kupim-badge'); if (!wrap || !badge) return;
  if (MINI) { wrap.remove(); return; }
  document.querySelectorAll('.kupim-year').forEach(el => { el.textContent = new Date().getFullYear(); });
  const shift = () => wrap.style.setProperty('--k-shift', Math.max(badge.scrollWidth - 44, 0) + 'px');
  shift(); addEventListener('load', shift); addEventListener('resize', shift);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(shift);
  requestAnimationFrame(() => requestAnimationFrame(shift));
  const toque = matchMedia('(hover: none)').matches;
  if (!toque) {   /* mouse: ao passar por cima, solta o "aberto à força" e vale o comportamento normal (abre em cima, fecha ao sair) */
    wrap.addEventListener('mouseenter', () => { if (wrap.dataset.forcado && !creditos) seloFecha(); });
    return;
  }
  /* toque: aberto à força, o toque fecha; fechado, o 1º toque abre e o 2º segue o link */
  badge.addEventListener('click', e => {
    if (creditos) return;   /* nos créditos o selo fica aberto e o toque vai direto ao site */
    if (wrap.dataset.forcado) { e.preventDefault(); seloFecha(); return; }
    if (wrap.classList.contains('is-open')) return;
    e.preventDefault(); wrap.classList.add('is-open');
    document.addEventListener('click', function fechar(ev) { if (!wrap.contains(ev.target)) { wrap.classList.remove('is-open'); document.removeEventListener('click', fechar); } });
  });
})();

/* ---------------- início ---------------- */
mostra(0, 0, { instant: true, forca: true });
if (MINI) { ['#prep', '#ajuda', '#barra'].forEach(s => { const x = $(s); if (x) x.remove(); }); }
if (APRES_DIRETO) {
  comecar();   /* esconde a Preparação e vai ao slide 1 */
  /* botão de tela cheia no canto inferior esquerdo: discreto (20%) no computador, evidente (60%, com rótulo) no celular */
  if (document.documentElement.requestFullscreen) {
    const ICO_ENTRA = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    const ICO_SAI = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
    const fs = document.createElement('button');
    fs.id = 'fs-discreto'; fs.type = 'button'; if (CELULAR) fs.classList.add('celular');
    const poe = on => { fs.innerHTML = (on ? ICO_SAI : ICO_ENTRA) + (CELULAR ? '<span>' + (on ? 'Sair da tela cheia' : 'Tela cheia') + '</span>' : ''); fs.title = fs.ariaLabel = on ? 'Sair da tela cheia' : 'Tela cheia'; };
    poe(false);
    fs.addEventListener('click', e => { e.stopPropagation(); fs.blur(); telaCheia(); });
    document.addEventListener('fullscreenchange', () => { poe(!!document.fullscreenElement); if (!document.fullscreenElement) travado = false; avisoGire(); });
    document.body.appendChild(fs);
  }
  /* celular: deslizar para a esquerda avança, para a direita volta */
  let tx0 = 0, ty0 = 0, tt0 = 0;
  palco.addEventListener('touchstart', e => { const t = e.changedTouches[0]; tx0 = t.clientX; ty0 = t.clientY; tt0 = Date.now(); }, { passive: true });
  palco.addEventListener('touchend', e => {
    const t = e.changedTouches[0], dx = t.clientX - tx0, dy = t.clientY - ty0;
    if (Date.now() - tt0 < 800 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { dx < 0 ? proximo() : anterior(); }
  }, { passive: true });
  if (CELULAR) montaAvisoGire();
}
/* celular na vertical (ou fora da tela cheia): tela pedindo para girar e abrir em tela cheia */
function montaAvisoGire() {
  const temFS = !!document.documentElement.requestFullscreen;
  avisoEl = document.createElement('div'); avisoEl.id = 'gire';
  avisoEl.innerHTML =
    '<img class="g-logo" src="assets/logo_cbu.png" alt="CBU">' +
    '<div class="g-fone" aria-hidden="true"><svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18.5h2"/></svg></div>' +
    '<div class="g-tit">Gire o celular</div>' +
    '<p class="g-txt">Esta apresentação foi feita para ser vista <b>na horizontal</b> e em <b>tela cheia</b>.</p>' +
    (temFS ? '<button type="button" class="g-bt" id="g-bt">Toque aqui para abrir em tela cheia</button>' +
             '<p class="g-dica">Se não girar sozinho, desbloqueie a rotação do celular e gire-o de lado.</p>'
           : '<p class="g-dica"><b>Para ver em tela cheia no iPhone:</b> toque em <b>Compartilhar</b> (o quadrado com a seta) → <b>Adicionar à Tela de Início</b> e abra a apresentação pelo ícone. Ou apenas gire o celular para a horizontal.</p>');
  document.body.appendChild(avisoEl);
  const bt = avisoEl.querySelector('#g-bt');
  if (bt) bt.addEventListener('click', e => { e.stopPropagation(); telaCheia(); });
  addEventListener('resize', avisoGire); addEventListener('orientationchange', avisoGire);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', avisoGire);
  avisoGire();
}
/* aparece quando o celular está na vertical, a menos que já esteja em tela cheia e travado na horizontal */
function avisoGire() {
  if (!avisoEl) return;
  const vertical = innerHeight > innerWidth;
  const ok = !!document.fullscreenElement && travado;
  avisoEl.classList.toggle('on', vertical && !ok);
  document.body.classList.toggle('gire-on', vertical && !ok);
}
window.__apres = { irPara, mostra, explorar, abreVisao, fechaVisao, comecar, estado: () => ({ pos, view, explorando, N }) };

/* ---------------- botão de tela cheia no primeiro e no último slide ---------------- */
(function botaoTelaCheiaSlides() {
  if (MINI || $('#fs-discreto') || !document.documentElement.requestFullscreen) return;
  const ico = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
  const b = document.createElement('button'); b.id = 'fs-slide'; b.type = 'button';
  const poe = () => { const on = !!document.fullscreenElement;
    b.innerHTML = ico(on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    b.title = on ? 'Sair da tela cheia' : 'Tela cheia'; b.setAttribute('aria-label', b.title); };
  b.addEventListener('click', e => { e.stopPropagation(); b.blur(); telaCheia(); });
  document.addEventListener('fullscreenchange', poe); poe();
  document.body.appendChild(b);
})();

})();

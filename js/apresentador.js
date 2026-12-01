/* TELA DO APRESENTADOR — roteiro com marcas clicáveis, miniaturas, relógio */
(function () {
'use strict';
const A = window.APRES, CENAS = A.CENAS, PASSOS = A.PASSOS, N = PASSOS.length;
const $ = s => document.querySelector(s);
const proj = window.opener;
let est = { pos: 0, view: { c: 0, s: 0 }, explorando: false, preto: false, mudo: false, iniciado: false, inicioTs: 0 };
let ultimoEstado = 0, zeroLocal = 0, rolagemManual = 0;

function cmd(a, i) { if (proj && !proj.closed) proj.postMessage({ t: 'cmd', a, i }, '*'); }

/* ---------- roteiro ---------- */
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(function monta() {
  let h = `<div class="ajuda-ap" id="ajuda-ap"><button onclick="this.parentNode.remove()">✕</button>
    <b>Como usar.</b> Cada <mark style="cursor:default">trecho amarelo</mark> é um clique: ao chegar nele na fala, avance (clicker, seta ou botão).
    A marca com <b>borda branca</b> é onde o projetor está. A marca <b>tracejada piscando</b> é o próximo clique.
    <b>Clique em qualquer marca</b> para levar o projetor direto àquele momento. As teclas do clicker funcionam com esta janela ou com a do projetor em foco.
    Trechos em <span class="pend">cinza</span> ainda serão escritos.</div>`;
  let secAnt = 0;
  CENAS.forEach((c, ci) => {
    if (c.sec !== secAnt) { h += `<div class="sec-tit" id="sec-${c.sec}">${c.sec}. ${A.SECOES[c.sec]}</div>`; secAnt = c.sec; }
    let k = 0;
    const corpo = c.roteiro.split('\n').map(par => '<p>' + esc(par)
      .replace(/\[\[(.+?)\]\]/g, (m, t) => { const i = c.inicio + k++; return `<mark data-i="${i}"><sup>${i + 1}</sup>${t}</mark>`; })
      .replace(/\{\{(.+?)\}\}/g, '<span class="pend">‹$1›</span>') + '</p>').join('');
    h += `<div class="bloco" id="b-${ci}"><h3 data-i="${c.inicio}"><span>${c.id}</span>${esc(c.nome)}</h3>${corpo}</div>`;
  });
  $('#rot').innerHTML = h;
  $('#secoes').innerHTML = Object.keys(A.SECOES).map(s => `<button data-sec="${s}"><b>${s}</b>${A.SECOES[s]}</button>`).join('');
})();

/* marca amarela = vai àquele clique; título da cena = início da cena;
   qualquer outro texto do bloco (clicado ou selecionado) = cena inteira, com tudo revelado */
$('#rot').addEventListener('mouseup', e => {
  if (e.button !== 0) return;
  const sel = window.getSelection(), temSel = sel && !sel.isCollapsed && sel.toString().trim() !== '';
  const m = e.target.closest('mark[data-i],h3[data-i]');
  if (m && !temSel) { rolagemManual = 0; cmd('ir', +m.dataset.i); return; }
  let no = temSel ? sel.anchorNode : e.target;
  if (no && no.nodeType === 3) no = no.parentElement;
  const b = no && no.closest && no.closest('.bloco'); if (!b) return;
  const ci = +b.id.slice(2), c = CENAS[ci];
  rolagemManual = Date.now();
  cmd('ir', c.inicio + c.nPassos - 1);
  b.classList.remove('pisca'); void b.offsetWidth; b.classList.add('pisca');
  if (temSel) setTimeout(() => sel.removeAllRanges(), 400);
});
$('#secoes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ci = CENAS.findIndex(c => c.sec === +b.dataset.sec); rolagemManual = 0; cmd('ir', CENAS[ci].inicio);
});
['wheel', 'touchmove'].forEach(ev => $('#rot').addEventListener(ev, () => rolagemManual = Date.now(), { passive: true }));
document.querySelectorAll('.controles [data-a]').forEach(b => b.addEventListener('click', () => { b.blur(); cmd(b.dataset.a); }));
let fs = 24;
$('#mais').onclick = () => { fs = Math.min(40, fs + 2); document.body.style.setProperty('--fs', fs + 'px'); };
$('#menos').onclick = () => { fs = Math.max(16, fs - 2); document.body.style.setProperty('--fs', fs + 'px'); };
$('#zera').onclick = () => { zeroLocal = Date.now(); };
$('#b-tela').onclick = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen(); };
document.addEventListener('fullscreenchange', () => { $('#b-tela').textContent = document.fullscreenElement ? '⛶ Sair da tela cheia' : '⛶ Tela cheia'; });

/* miniatura "na tela agora": clique nela = clique na tela do projetor */
const toque = $('#toque');
function pontoMini(e) { const r = toque.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1920, y: (e.clientY - r.top) / r.height * 1080, px: e.clientX - r.left, py: e.clientY - r.top }; }
function marcaToque(p) { const a = $('#alvo'); a.style.left = p.px + 'px'; a.style.top = p.py + 'px'; a.classList.remove('on'); void a.offsetWidth; a.classList.add('on'); }
toque.addEventListener('click', e => { const p = pontoMini(e); marcaToque(p); cmd('clique', { x: p.x, y: p.y }); });
toque.addEventListener('contextmenu', e => { e.preventDefault(); const p = pontoMini(e); marcaToque(p); cmd('clique', { x: p.x, y: p.y, b: 2 }); });

/* ---------- teclado / clicker ---------- */
document.addEventListener('keydown', e => {
  const k = e.key; let h = true;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) cmd('next');
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) cmd('prev');
  else if (['Escape', 'o', 'O', 'Tab'].includes(k)) cmd('visao');
  else if (['b', 'B', '.', ','].includes(k)) cmd('preto');
  else if (['m', 'M'].includes(k)) cmd('mudo');
  else if (k === 'Home') cmd('ir', 0);
  else if (k === 'End') cmd('ir', N - 1);
  else if (k === 'F5') { }
  else if (k === 'F11') { e.preventDefault(); $('#b-tela').click(); }
  else h = false;
  if (h) e.preventDefault();
});

/* ---------- miniaturas ---------- */
const fAgora = $('#f-agora'), fProx = $('#f-prox');
function mostraMini(f, p) { try { f.contentWindow.postMessage(Object.assign({ t: 'mostrar' }, p), '*'); } catch (e) {} }
[fAgora, fProx].forEach(f => f.addEventListener('load', () => setTimeout(desenha, 300)));

/* ---------- desenha estado ---------- */
function desenha() {
  const { pos, view, explorando } = est;
  document.querySelectorAll('mark[data-i]').forEach(m => {
    const i = +m.dataset.i;
    m.classList.toggle('passado', i < pos); m.classList.toggle('atual', i === pos); m.classList.toggle('proximo', i === pos + 1);
  });
  const cAtual = PASSOS[pos].c;
  document.querySelectorAll('.bloco').forEach(b => b.classList.toggle('atual', +b.id.slice(2) === cAtual));
  document.querySelectorAll('#secoes button').forEach(b => b.classList.toggle('atual', +b.dataset.sec === CENAS[cAtual].sec));
  const c = CENAS[cAtual];
  $('#onde').innerHTML = `${c.id} · ${esc(c.nome)}<small>clique ${PASSOS[pos].s + 1} de ${c.nPassos} · total ${pos + 1}/${N}</small>`;
  const prox = PASSOS[pos + 1];
  $('#prox-txt').innerHTML = explorando
    ? `<small>o projetor está explorando — o próximo clique</small>volta ao roteiro em ${c.id}`
    : prox ? `<small>${CENAS[prox.c].id} · ${esc(CENAS[prox.c].nome)}</small>${esc(prox.txt)}` : 'fim da apresentação';
  mostraMini(fAgora, { c: view.c, s: view.s, pos, explorando, preto: est.preto, visao: est.visao, zoom: est.zoom });
  mostraMini(fProx, explorando ? PASSOS[pos] : (prox || PASSOS[pos]));
  const al = $('#alerta');
  if (explorando) {
    const cv = CENAS[view.c];
    al.innerHTML = `<b>Fora do roteiro.</b> O projetor está mostrando <b>${cv.id} · ${esc(cv.nome)}</b>. O roteiro continua parado em ${c.id}.<br>
      <button id="al-volta">Voltar ao roteiro</button><button class="sec" id="al-adota">Seguir o roteiro daqui</button>`;
    al.classList.add('on'); $('#al-volta').onclick = () => cmd('retomar'); $('#al-adota').onclick = () => cmd('adotar');
  } else al.classList.remove('on');
  $('#b-preto').classList.toggle('on', est.preto); $('#b-preto').textContent = est.preto ? 'Tela preta: ligada' : 'Tela preta';
  $('#b-mudo').classList.toggle('on', est.mudo); $('#b-mudo').textContent = est.mudo ? 'Som desligado' : 'Som ligado';
  $('#b-visao').classList.toggle('on', !!est.visao);
  if (Date.now() - rolagemManual > 6000) {
    const m = document.querySelector('mark.atual'), rot = $('#rot');
    if (m) rot.scrollTo({ top: m.offsetTop - rot.clientHeight * .3 - rot.offsetTop, behavior: 'smooth' });
  }
}

/* ---------- comunicação ---------- */
addEventListener('message', e => {
  const d = e.data || {};
  if (d.t === 'estado') { est = d; ultimoEstado = Date.now(); desenha(); }
});
function ola() { if (proj && !proj.closed) proj.postMessage({ t: 'ola' }, '*'); }
setInterval(() => {
  ola();
  const ok = proj && !proj.closed && Date.now() - ultimoEstado < 7000;
  const c = $('#con'); c.textContent = ok ? 'conectada ao projetor ✓' : 'sem conexão com o projetor'; c.classList.toggle('ok', ok);
}, 2500);
if (!proj) $('#sem').classList.add('on');
ola();

/* ---------- relógios ---------- */
const dois = n => String(n).padStart(2, '0');
setInterval(() => {
  const d = new Date(); $('#hora').textContent = `${dois(d.getHours())}:${dois(d.getMinutes())}`;
  const base = Math.max(zeroLocal, est.inicioTs || 0);
  if (!est.iniciado || !base) { $('#cron').textContent = '00:00'; return; }
  const s = Math.floor((Date.now() - base) / 1000);
  $('#cron').textContent = `${dois(Math.floor(s / 60))}:${dois(s % 60)}`;
}, 500);
desenha();
})();

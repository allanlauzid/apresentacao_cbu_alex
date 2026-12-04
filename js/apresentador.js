/* TELA DO APRESENTADOR — roteiro com marcas clicáveis, miniaturas, relógio */
(function () {
'use strict';
const A = window.APRES, CENAS = A.CENAS, PASSOS = A.PASSOS, N = PASSOS.length;
const $ = s => document.querySelector(s);
const EMB = location.hash.indexOf('embutido') >= 0;   // dentro da janela 1 (assistente "duas telas")
const proj = EMB ? window.parent : window.opener;
let est = { pos: 0, view: { c: 0, s: 0 }, explorando: false, preto: false, mudo: false, iniciado: false, inicioTs: 0 };
let ultimoEstado = 0, zeroLocal = 0, rolagemManual = 0;

function cmd(a, i) { if (proj && !proj.closed) proj.postMessage({ t: 'cmd', a, i }, '*'); }

/* ---------- roteiro ---------- */
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(function monta() {
  let h = `<div class="ajuda-ap" id="ajuda-ap"><button onclick="this.parentNode.remove()">✕</button>
    <b>Como usar.</b> Cada <mark style="cursor:default">trecho amarelo</mark> é um clique: ao chegar nele na fala, avance (clicker, seta ou botão).
    A marca com <b>borda verde</b> é onde o projetor está. A marca <b>tracejada piscando</b> é o próximo clique.
    <b>Clique em qualquer marca</b> para levar o projetor direto àquele momento. As teclas do clicker funcionam com esta janela ou com a do projetor em foco.
    Trechos em <span class="pend">cinza</span> ainda serão escritos.</div>`;
  let secAnt = 0;
  CENAS.forEach((c, ci) => {
    if (c.sec !== secAnt) { h += `<div class="sec-tit" id="sec-${c.sec}">${c.sec}. ${A.SECOES[c.sec]}</div>`; secAnt = c.sec; }
    let k = 0;
    const corpo = c.roteiro.split('\n').map(par => '<p>' + esc(par)
      .replace(/\[\[(.+?)\]\]/g, (m, t) => { const i = c.inicio + k++; return `<mark data-i="${i}"><sup>${i + 1}</sup>${t}</mark>`; })
      .replace(/⟪(.+?)⟫/g, (m, t) => window.MARCAR_DOSSIE === false ? t : `<span class="rev" title="Alexandre Lauzid, revisar">${t}<i class="rever-t"></i></span>`)
      .replace(/\{\{(.+?)\}\}/g, '<span class="pend">‹$1›</span>') + '</p>').join('');
    h += `<div class="bloco" id="b-${ci}"><h3 data-i="${c.inicio}"><span>${c.id}</span>${esc(c.nome)}</h3>${corpo}</div>`;
  });
  $('#rot').innerHTML = h;
  $('#secoes').innerHTML = Object.keys(A.SECOES).map(s => `<button data-sec="${s}" title="${s}. ${A.SECOES[s]}"><b>${s}</b>${A.SECOES[s]}</button>`).join('');
})();

/* marca amarela = vai àquele clique; título da cena = início da cena;
   qualquer outro texto do bloco (clicado ou selecionado) = cena inteira, com tudo revelado */
$('#rot').addEventListener('mouseup', e => {
  if (e.button !== 0) return;
  const sel = window.getSelection(), temSel = sel && !sel.isCollapsed && sel.toString().trim() !== '';
  const m = e.target.closest('mark[data-i],h3[data-i]');
  if (m && !temSel) { rolagemManual = 0; cmd('ir', +m.dataset.i); entraFoco(); return; }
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
document.querySelectorAll('.controles [data-a]').forEach(b => b.addEventListener('click', () => { b.blur(); cmd(b.dataset.a); if (b.dataset.a === 'next' || b.dataset.a === 'prev') entraFoco(); else acorda(); }));
let fs = 26;
$('#mais').onclick = () => { fs = Math.min(40, fs + 2); document.body.style.setProperty('--fs', fs + 'px'); };
$('#menos').onclick = () => { fs = Math.max(16, fs - 2); document.body.style.setProperty('--fs', fs + 'px'); };
$('#zera').onclick = () => { zeroLocal = Date.now(); };
$('#b-tela').onclick = () => {
  if (EMB) { proj.postMessage({ t: 'telaPainel' }, '*'); return; }   // a tela cheia é da janela de fora
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen();
};
/* ícones do rodapé */
const ICO = {
  cheia: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  preto: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
  pretoOn: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5" fill="currentColor"/><path d="M8 20h8M12 16v4M3 3l18 18"/></svg>',
  som: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  mudo: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
};
$('#b-tela').innerHTML = ICO.cheia;

/* miniatura "na tela agora": clique nela = clique na tela do projetor */
const toque = $('#toque');
function pontoMini(e) { const r = toque.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1920, y: (e.clientY - r.top) / r.height * 1080, px: e.clientX - r.left, py: e.clientY - r.top }; }
function marcaToque(p) { const a = $('#alvo'); a.style.left = p.px + 'px'; a.style.top = p.py + 'px'; a.classList.remove('on'); void a.offsetWidth; a.classList.add('on'); }
toque.addEventListener('click', e => { const p = pontoMini(e); marcaToque(p); cmd('clique', { x: p.x, y: p.y }); entraFoco(); });
toque.addEventListener('contextmenu', e => { e.preventDefault(); const p = pontoMini(e); marcaToque(p); cmd('clique', { x: p.x, y: p.y, b: 2 }); });

/* ---------- teclado / clicker ---------- */
document.addEventListener('keydown', e => {
  const k = e.key; let h = true;
  const nav = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k);
  if (nav) entraFoco(); else if (!['Shift', 'Control', 'Alt', 'Meta'].includes(k)) acorda();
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

/* ---------- MODO FOCO ----------
   durante a apresentação, avançar/voltar (botão, teclas, clicker) ou 5 s sem mexer o mouse
   escurecem o que não é roteiro nem miniatura. Mexer o mouse de verdade (> 40 px), passar
   sobre algo escurecido ou usar outra tecla/botão traz tudo de volta.
   Relógios, Voltar/Avançar e os avisos importantes nunca escurecem. */
let foco = false, mouse = null, ancora = null, tParado = 0;
const ESCURECIDOS = '.cab-centro,.secoes,.rp-esq,.rp-dir,.ajuda-ap';
function poeFoco(v) { if (v && !est.iniciado) v = false; if (v === foco) return; foco = v; document.body.classList.toggle('foco', v); }
function entraFoco() { poeFoco(true); ancora = mouse; agendaFoco(); }
function acorda() { poeFoco(false); agendaFoco(); }
function agendaFoco() { clearTimeout(tParado); tParado = setTimeout(() => { if (est.iniciado) entraFoco(); }, 5000); }
addEventListener('mousemove', e => {
  mouse = { x: e.clientX, y: e.clientY };
  if (!foco) { agendaFoco(); return; }
  if (!ancora) { ancora = mouse; return; }
  const longe = Math.hypot(mouse.x - ancora.x, mouse.y - ancora.y) > 40;
  if (longe || (e.target.closest && e.target.closest(ESCURECIDOS))) acorda();
});
addEventListener('mousedown', e => { if (foco && e.target.closest && e.target.closest(ESCURECIDOS)) acorda(); }, true);
agendaFoco();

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
  const prox = PASSOS[pos + 1];
  $('#prox-txt').innerHTML = explorando
    ? `<small>o projetor está explorando — o próximo clique</small>volta ao roteiro em ${c.id}`
    : prox ? `<small>${CENAS[prox.c].id} · ${esc(CENAS[prox.c].nome)}</small>${esc(prox.txt)}` : 'fim da apresentação';
  mostraMini(fAgora, { c: view.c, s: view.s, pos, explorando, preto: est.preto, visao: est.visao, zoom: est.zoom, iniciado: !!est.iniciado });
  mostraMini(fProx, explorando ? PASSOS[pos] : (prox || PASSOS[pos]));
  const al = $('#alerta');
  if (explorando) {
    const cv = CENAS[view.c];
    al.innerHTML = `<b>Fora do roteiro.</b> O projetor está mostrando <b>${cv.id} · ${esc(cv.nome)}</b>. O roteiro continua parado em ${c.id}.<br>
      <button id="al-volta">Voltar ao roteiro</button><button class="sec" id="al-adota">Seguir o roteiro daqui</button>`;
    al.classList.add('on'); $('#al-volta').onclick = () => cmd('retomar'); $('#al-adota').onclick = () => cmd('adotar');
  } else al.classList.remove('on');
  faixa();
  const bp = $('#b-preto'), bm = $('#b-mudo');
  bp.classList.toggle('on', !!est.preto); bp.innerHTML = est.preto ? ICO.pretoOn : ICO.preto; bp.setAttribute('aria-pressed', !!est.preto);
  bp.title = bp.ariaLabel = est.preto ? 'Tela preta LIGADA (clique para voltar)' : 'Tela preta (B)';
  bm.classList.toggle('on', !!est.mudo); bm.innerHTML = est.mudo ? ICO.mudo : ICO.som; bm.setAttribute('aria-pressed', !!est.mudo);
  bm.title = bm.ariaLabel = est.mudo ? 'Som DESLIGADO (clique para ligar)' : 'Som ligado (M para desligar)';
  $('#b-visao').classList.toggle('on', !!est.visao);
  if (Date.now() - rolagemManual > 6000) {
    const m = document.querySelector('mark.atual'), rot = $('#rot');
    if (m) rot.scrollTo({ top: m.offsetTop - rot.clientHeight * .3 - rot.offsetTop, behavior: 'smooth' });
  }
}

/* faixa no alto: projeção em espera (botão Iniciar) ou projeção perdida (botão Reabrir) */
let conectado = false;
function faixa() {
  const f = $('#faixa'); if (!f) return;
  if (!conectado && EMB) {
    f.className = 'faixa on perdida';
    f.innerHTML = '<span><b>Projeção desconectada.</b> A janela do projetor foi fechada ou não responde.</span><button id="fx-reabrir">Reabrir projeção</button>';
    $('#fx-reabrir').onclick = () => proj.postMessage({ t: 'reabrirProj' }, '*');
  } else if (conectado && !est.iniciado) {
    f.className = 'faixa on espera';
    f.innerHTML = '<span><b>Projeção em espera.</b> O público vê “Aguardando o início da apresentação”.</span><button id="fx-iniciar">▶ Iniciar apresentação</button><small>ou aperte o clicker</small>';
    $('#fx-iniciar').onclick = () => cmd('iniciar');
  } else if (conectado && est.iniciado && est.creditos === 'logo') {
    f.className = 'faixa on espera';
    f.innerHTML = '<span><b>Créditos concluídos.</b> O próximo clique <b>fecha</b> a apresentação.</span><small>voltar um slide cancela</small>';
  } else if (conectado && est.iniciado && est.saida > 0) {
    f.className = 'faixa on espera';
    f.innerHTML = `<span><b>${est.creditos ? 'Créditos na tela.' : 'Fim da apresentação.'}</b> Faltam <b>${est.saida}</b> ${est.saida === 1 ? 'clique' : 'cliques'} para ${est.creditos ? 'sair da tela cheia' : 'começar os créditos'}.</span><small>Esc ou F sai agora · voltar um slide cancela</small>`;
  } else { f.className = 'faixa'; f.innerHTML = ''; }
}

/* ---------- botão ▶ (vídeo que não toca na tela do projetor) ---------- */
let vidVisto = 0;
function desenhaPlay(d) {
  const b = $('#ap-play'); if (!b) return;
  b.classList.toggle('on', !!d.falta);   // 3 bolinhas girando enquanto o vídeo do projetor não toca
}
setInterval(() => { if (vidVisto && Date.now() - vidVisto > 4000) { vidVisto = 0; desenhaPlay({ falta: false }); } }, 1000);

/* ---------- comunicação ---------- */
addEventListener('message', e => {
  const d = e.data || {};
  if (d.t === 'vid') { vidVisto = Date.now(); desenhaPlay(d); return; }
  if (d.t === 'estado') { const antes = est.iniciado; est = d; ultimoEstado = Date.now(); desenha(); if (!est.iniciado) poeFoco(false); else if (!antes) agendaFoco(); }
});
function ola() { if (proj && !proj.closed) proj.postMessage({ t: 'ola' }, '*'); }
setInterval(() => {
  ola();
  const ok = proj && !proj.closed && Date.now() - ultimoEstado < 7000;
  if (ok !== conectado) { conectado = ok; faixa(); }
  const c = $('#con'); c.textContent = ok ? 'conectada ao projetor ✓' : 'sem conexão com o projetor'; c.classList.toggle('ok', ok);
}, 2500);
if (!proj || (proj === window && !EMB)) $('#sem').classList.add('on');
ola();

/* ---------- coluna da direita: as miniaturas se ajustam à altura, sem rolagem ---------- */
/* largura escolhida pelo apresentador (arrastando o divisor), guardada como fração da tela */
let limitesLado = [240, 900], larguraEscolhida = null;
try { const v = parseFloat(localStorage.getItem('cbu-painel-lado')); if (v > 0 && v < 1) larguraEscolhida = v; } catch (e) {}
function ajustaLado() {
  const lado = $('#lado'), main = document.querySelector('main'); if (!lado || !main) return;
  const cs = getComputedStyle(lado), gap = parseFloat(cs.rowGap) || 8;
  const titulos = [...lado.querySelectorAll('h4')].reduce((t, x) => t + x.offsetHeight, 0);
  const fixos = titulos + 3 * gap + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 4;
  const P = 0.5;                                                     // "próximo clique" = metade da largura
  // altura disponível = W·9/16 (na tela agora) + P·W·9/16 (próximo); a coluna fica o mais larga possível
  const Walt = Math.floor((main.clientHeight - fixos) / ((1 + P) * 9 / 16));   // maior largura que cabe na altura
  const Wmax = Math.max(260, Math.min(Walt, Math.floor(innerWidth * 0.6)));
  const Wmin = Math.min(Wmax, Math.max(240, Math.floor(innerWidth * 0.18)));
  limitesLado = [Wmin, Wmax];
  // padrão: "Na tela agora" com 37,5% da largura da janela (posição combinada com o apresentador)
  let W = (larguraEscolhida || 0.375) * innerWidth;
  W = Math.round(Math.max(Wmin, Math.min(W, Wmax)));
  aplicaLado(W, P, cs);
  const sobra = lado.scrollHeight - lado.clientHeight;                // corrige arredondamentos: nada de rolagem
  if (sobra > 0) aplicaLado(W - Math.ceil(sobra / ((1 + P) * 9 / 16)) - 1, P, cs);
  ajustaSecoes();
}
function aplicaLado(W, P, cs) {
  const raiz = document.documentElement.style, lado = $('#lado'), main = document.querySelector('main');
  raiz.setProperty('--lado', (W + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2) + 'px');
  /* texto do próximo clique: diminui junto com a coluna (de 18 até 12 px) */
  const fp = Math.max(12, Math.min(18, Math.round(W * 0.03 * 2) / 2));
  raiz.setProperty('--fprox', fp + 'px');
  /* com a coluna estreita sobra altura: o "próximo clique" cresce (até a largura da tela agora)
     e o texto vai para baixo dele; com a coluna larga, fica lado a lado */
  const gap = parseFloat(cs.rowGap) || 8;
  const titulos = [...lado.querySelectorAll('h4')].reduce((t, x) => t + x.offsetHeight, 0);
  const livre = main.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - titulos - 3 * gap - (W * 9 / 16 + 2);
  const textoH = Math.ceil(fp * 1.35 * 3 + fp * 0.75 * 1.5 + 20);
  const pwLado = Math.round(W * P);
  const pwPilha = Math.min(W, Math.floor((livre - 10 - textoH - 6) * 16 / 9));
  const pilha = pwPilha > pwLado;
  lado.classList.toggle('empilhado', pilha);
  const pw = pilha ? pwPilha : pwLado;
  raiz.setProperty('--pw', pw + 'px');
  raiz.setProperty('--ptxt', pilha ? Math.max(textoH, Math.floor(livre - 10 - (pw * 9 / 16 + 2) - 3)) + 'px' : 'auto');
  const ma = $('#m-agora'), mp = $('#m-prox');
  raiz.setProperty('--esc-a', ((ma ? ma.clientWidth : W) / 1920).toFixed(4));
  raiz.setProperty('--esc-p', ((mp ? mp.clientWidth : pw) / 1920).toFixed(4));
}
/* seções: diminui a letra até todos os nomes caberem inteiros numa linha */
function ajustaSecoes() {
  const n = $('#secoes'); if (!n) return;
  let f = 17; n.style.setProperty('--fsec', f + 'px');
  const cabe = () => [...n.children].every(b => b.scrollWidth <= b.clientWidth + 1) && n.scrollWidth <= n.clientWidth + 1;
  while (!cabe() && f > 10) { f -= 0.5; n.style.setProperty('--fsec', f + 'px'); }
}
addEventListener('resize', ajustaLado); ajustaLado();

/* ---------- divisor arrastável ---------- */
(function divisor() {
  const d = $('#divisor'); if (!d) return;
  const lado = $('#lado');
  const guarda = () => { try { localStorage.setItem('cbu-painel-lado', String(larguraEscolhida)); } catch (e) {} };
  const larguraPara = x => {
    const cs = getComputedStyle(lado), extra = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2;
    const W = innerWidth - x - d.offsetWidth / 2 - extra;                  // o divisor segue o mouse
    return Math.max(limitesLado[0], Math.min(W, limitesLado[1]));
  };
  const define = W => { larguraEscolhida = W / innerWidth; ajustaLado(); };
  let arrastando = false;
  d.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); arrastando = true; d.setPointerCapture(e.pointerId);
    document.body.classList.add('arrastando'); if (typeof acorda === 'function') acorda();
  });
  d.addEventListener('pointermove', e => { if (arrastando) define(larguraPara(e.clientX)); });
  const solta = e => { if (!arrastando) return; arrastando = false; document.body.classList.remove('arrastando'); try { d.releasePointerCapture(e.pointerId); } catch (x) {} guarda(); };
  d.addEventListener('pointerup', solta); d.addEventListener('pointercancel', solta);
  d.addEventListener('dblclick', () => { larguraEscolhida = null; try { localStorage.removeItem('cbu-painel-lado'); } catch (e) {} ajustaLado(); });
  d.addEventListener('mousedown', e => e.preventDefault());   // não deixa a alça com o foco (as setas do clicker continuam avançando)
})();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustaLado);
addEventListener('load', ajustaLado);
/* a faixa de aviso aparece/some e muda a altura disponível: reajusta a coluna */
if (window.ResizeObserver) { let ult = 0; new ResizeObserver(() => { const h = document.querySelector('main').clientHeight; if (h !== ult) { ult = h; ajustaLado(); } }).observe(document.querySelector('main')); }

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

/* =====================================================================
   CONTEÚDO DA APRESENTAÇÃO
   Cada cena tem:
     - html: o que aparece na tela. data-s="n" = aparece no clique n
             data-e="n" = some no clique n   data-c="n classe" = ganha classe no clique n
     - roteiro: a fala. Cada [[trecho]] é um CLIQUE (marca amarela).
               O 1º [[ ]] de cada cena é o clique que ENTRA na cena.
               {{texto}} = trecho ainda a receber (aparece em cinza).
     - fundo: 'estrelas' | 'mapa' | { slot:'V0x...', veu:0.4 }
     - mapa(passo): estado do mapa (quando a cena usa o mapa)
   ===================================================================== */
(function () {
const NORTE = ['AC','AM','RR','RO','PA','AP','TO'];
const NORDESTE = ['MA','PI','CE','RN','PB','PE','AL','SE','BA'];
const SULSUDESTE = ['SP','RJ','MG','ES','PR','SC','RS'];
const UFNOME = {PA:'Pará',PI:'Piauí',CE:'Ceará',PB:'Paraíba',PE:'Pernambuco',AL:'Alagoas',BA:'Bahia'};

const ESTAGIOS = {
  oficial:      { nome: 'Documento oficial',            cor: '#E2C67F' },
  video:        { nome: 'Registro em vídeo',            cor: '#7FB2FF' },
  campo:        { nome: 'Investigação de campo Braufonet', cor: '#8FD3A8' },
  investigacao: { nome: 'Em investigação',              cor: '#F0A35E' },
  literatura:   { nome: 'Relato / literatura',          cor: '#C9CED6' },
};

/* Ordem regional-cronológica: PA → PI → CE → PB → PE → AL → BA */
const CASOS = [
  { id:'C01', uf:'PA', cidade:'Colares', cid:'colares', titulo:'Operação Prato', data:'set.–nov. 1977', estagio:'oficial', slot:'C01_operacao_prato',
    itens:[{ tipo:'colagem', imgs:[
        { src:'midia/C01_jornal_1.webp', pos:[60, 50, 900, 509], rot:-2.5 },
        { src:'midia/C01_jornal_2.webp', pos:[1130, 50, 700, 599], rot:2.5 },
        { src:'midia/C01_jornal_3.webp', pos:[330, 585, 560, 479], rot:-2 },
        { src:'midia/C01_jornal_4.webp', pos:[1200, 590, 390, 476], rot:1.5 }] },
      { slot:'C01_operacao_prato', rotulo:'foto da Operação Prato', entraSuave:true }],
    fala:'[[Começamos pelo Pará, em Colares]]: a Operação Prato, entre setembro e novembro de 1977, que acabamos de ver em detalhe. [[Ela é o ponto de partida]] deste mapa. ⟪Há documentos oficiais dessa operação disponíveis para consulta, como o Relatório nº 01, de 25 de novembro de 1977, e o Fundo de Objetos Voadores Não Identificados do Arquivo Nacional.⟫' },
  { id:'C02', uf:'PA', cidade:'Colares', cid:'colares', titulo:'Newton Cardoso', data:'14 set. 2024', estagio:'campo', slot:'C02_newton_colares',
    itens:[{ slot:'C02_newton_visita', rotulo:'foto de Newton Cardoso' },
           { slot:'C02_newton_colares', rotulo:'vídeo', pulaCheia:true, analise:{ t:6.466, still:'midia/C02_newton_colares_analise.jpg', dim:[864,1920], marcas:[[509,606],[576,684]], zoom:4 } }],
    fala:'[[Ainda em Colares, em 14 de setembro de 2024]], a Braufonet esteve com Newton Cardoso. {{detalhes do caso a receber}} [[▶ abrir registro]]' },
  { id:'C03', uf:'PI', cidade:'Barras', cid:'barras', titulo:'Luzes de Barras', data:'dez. 2025', rev:true, estagio:'literatura', slot:'C03_barras', itens:[{ slot:'C03_barras', iniPausado:true }],
    fala:'[[Seguindo para o Piauí, em Barras]], temos as Luzes de Barras, ⟪em dezembro de 2025⟫. ⟪Moradores da zona rural, em localidades como Cajazeiras, Lameirão e Malhada de Pedra, relataram luzes recorrentes, e a imprensa já noticiava os relatos em 12 de dezembro. Uma análise técnica publicada em 20 de dezembro associou uma das gravações a satélites Starlink, o que vale para aquela gravação, não necessariamente para os demais relatos.⟫ [[▶ vejam a reportagem]]' },
  { id:'C04', uf:'CE', cidade:'Quixadá', cid:'quixada', titulo:'Caso Luís Barroso', data:'3 abr. 1976', rev:true, estagio:'literatura', slot:'C04_quixada_02',
    itens:[{ slot:'C04_quixada_02', rotulo:'foto relacionada ao caso' }],
    fala:'[[Em Quixadá, no Ceará]], encontramos o caso atribuído a Luís Barroso, em 3 de abril de 1976 ⟪(a data mais sustentada pelas fontes; uma reportagem de 2026 indica 26 de abril)⟫. [[É importante reconstruir a cronologia]], identificar os locais e procurar as fontes originais. ⟪Luís Barroso era comerciante e tinha uma propriedade rural na região; o relato fala de um objeto luminoso durante o deslocamento até lá. Ainda falta localizar o recorte original de abril de 1976.⟫' },
  { id:'C05', uf:'PB', cidade:'Guarabira', cid:'guarabira', titulo:'Onda de avistamentos', data:'final de 1995 – 1997', rev:true, estagio:'literatura', slot:'C05_guarabira', itens:[{ slot:'C05_guarabira', iniPausado:true }],
    fala:'[[Em Guarabira, na Paraíba]], ⟪do final de 1995 a 1997⟫, temos uma onda de avistamentos [[que merece um levantamento organizado]] de datas, locais, testemunhos e possíveis explicações convencionais. ⟪Em abril de 1996, os relatos chegaram à Assembleia Legislativa da Paraíba, e uma pesquisa presencial foi feita em janeiro de 1997. O início e o último avistamento ainda não estão datados com certeza.⟫' },
  { id:'C06', uf:'PE', cidade:'Garanhuns', cid:'garanhuns', titulo:'Caso Antônio Pau Ferro', data:'10 set. 1965', rev:true, estagio:'literatura', slot:'C06_garanhuns',
    itens:[{ slot:'C06_garanhuns_01', rotulo:'foto na plantação' }, { slot:'C06_garanhuns_02', rotulo:'retrato com o tomate' }, { slot:'C06_garanhuns_03', rotulo:'recorte de jornal da época' }],
    fala:'[[Em Pernambuco, começamos por Garanhuns]]: o caso Antônio Pau Ferro, em 10 de setembro de 1965. ⟪Antônio Pau Ferro, tratorista da Prefeitura de Garanhuns, relatou ter visto dois objetos circulares e seres de pequena estatura enquanto trabalhava em sua plantação. Segundo a SBEDV, a data é 10 de setembro; outros catálogos indicam 11, e o município também varia entre as compilações.⟫ [[▶ abrir registro]]' },
  { id:'C07', uf:'PE', cidade:'Vale do Catimbau', cid:'catimbau', titulo:'Investigação Braufonet', data:'3 nov. 2024', estagio:'campo', slot:'C07_catimbau_2024', itens:[{ slot:'C07_catimbau_2024' }],
    fala:'[[No Vale do Catimbau, em 3 de novembro de 2024]], a Braufonet realizou uma investigação de campo. {{detalhes a receber}} [[▶ abrir registro]]' },
  { id:'C09', uf:'PE', cidade:'Vale do Catimbau', cid:'catimbau', titulo:'Pesquisa de campo', data:'10–12 out. 2026', estagio:'campo', slot:'C09_catimbau_2026',
    itens:[{ slot:'C09_catimbau_2026_01', rotulo:'foto com luz normal', cartao:'Luz normal', tag:'Luz normal · foto' }, { slot:'C09_catimbau_2026_02', rotulo:'vídeo com luz normal', tag:'Luz normal · vídeo', pulaCheia:true, analise:{ t:7.675, still:'midia/C09_catimbau_2026_02_analise.webp', dim:[1080,1920], marcas:[[509,738]], zoom:4.5, dir:165 } }, { slot:'C09_catimbau_2026_03', rotulo:'foto com luz ultravioleta', cartao:'Com ultravioleta #1', tag:'Ultravioleta A · foto' }, { slot:'C09_catimbau_2026_04', rotulo:'vídeo 1 com luz ultravioleta', tag:'Ultravioleta A · vídeo', pulaCheia:true, analise:{ t:2.14, still:'midia/C09_catimbau_2026_04_analise.webp', dim:[1080,1920], marcas:[[543,727]], zoom:4.5, dir:10 } }, { slot:'C09_catimbau_2026_05_quadro', rotulo:'quadro do vídeo 2', cartao:'Com ultravioleta #2', tag:'Ultravioleta B · quadro do vídeo' }, { slot:'C09_catimbau_2026_05', rotulo:'vídeo 2 com luz ultravioleta', tag:'Ultravioleta B · vídeo', pulaCheia:true, analise:{ t:6.44, still:'midia/C09_catimbau_2026_05_analise.webp', dim:[1080,1920], marcas:[[481,319]], zoom:4.5, dir:45 } }],
    fala:'[[De volta ao Vale do Catimbau, de 10 a 12 de outubro de 2026]], uma nova pesquisa de campo, com dois casos ainda em investigação. {{detalhes a receber}} [[▶ abrir registro]]' },
  { id:'C08', uf:'PE', cidade:'Arcoverde', cid:'arcoverde', titulo:'Filmagem de UAP — Marlon Tenório', data:'jun. 2026', estagio:'video', slot:'C08_arcoverde', itens:[{ slot:'C08_arcoverde_01', pulaCheia:true, foco:{ x:0.54, y:0.66, k:2.5 } },
      { slot:'C08_arcoverde_02', rotulo:'foto do cruzeiro novo', audio:'midia/C08_arcoverde_02.m4a', info:[['Data','04/04/2025'],['Hora','18h30'],['Local','Cruzeiro Novo, Arcoverde'],['Celular','Moto Edge 60'],['Exposição','longa, 15 segundos'],['ISO','1800']] },
      { slot:'C08_arcoverde_03', rotulo:'segunda foto do cruzeiro novo', audio:'midia/C08_arcoverde_03.m4a', info:[['Data','04/04/2025'],['Hora','19h'],['Local','Cruzeiro Novo, Arcoverde'],['Celular','Moto Edge 60'],['Exposição','longa, 15 segundos'],['ISO','1800']] }],
    fala:'[[Em Arcoverde, em junho de 2026]], o astrônomo Marlon Tenório filmou um UAP durante uma noite de observação astronômica. [[▶ vejam a filmagem]] {{detalhes a receber}}' },
  { id:'C10', uf:'PE', cidade:'Olinda', cid:'olinda', titulo:'Filmagem de UAP na praia — Water Veríssimo*', nota:'* Water Veríssimo é membro da Braufonet — Rede Brasileira de Ufologia', data:'26 out. 2026 · 19h43', estagio:'video', slot:'C10_olinda', itens:[{ slot:'C10_olinda_01' }, { slot:'C10_olinda_02', rotulo:'vídeo 2' }],
    fala:'[[Em Olinda, no dia 26 de outubro de 2026]], às 19h43, Water Veríssimo, membro da Braufonet, filmou um fenômeno aéreo não identificado numa praia. [[▶ vejam a filmagem]] {{detalhes a receber}}' },
  { id:'C11', uf:'AL', cidade:'Maceió', cid:'maceio', titulo:'UAPs em Maceió', data:'9 nov. 1957', estagio:'literatura', slot:'C11_maceio',
    itens:[{ tipo:'aviso' },
           { tipo:'materia', rotulo:'matéria da Gazeta de Alagoas', img:'midia/C11_maceio_materia.webp', tam:[1620,6040],
             fonte:'Fonte: Gazeta de Alagoas · Jamylle Bezerra · 30/05/2026',
             tarja:[60,867,1174,813],
             vistas:{ pagina:[0,0,1620,1760], rosa:[40,2690,1580,800], gazeta:[40,3490,1580,460], fausto:[40,3960,1580,500], juiz:[40,4480,1580,450] },
             grifos:[
               { id:'rosa',   cor:'amarelo', tag:'Testemunho direto', quem:'Dona Rosa Calheiros', rets:[[55, 2992, 1123, 41], [55, 3036, 1140, 40], [57, 3078, 1150, 40], [55, 3121, 229, 40], [55, 3337, 1114, 41], [56, 3381, 1027, 40], [56, 3422, 382, 41]] },
               { id:'gazeta', cor:'azul',    tag:'Registro de época', quem:'Gazeta de Alagoas, 1957', rets:[[55, 3767, 1115, 41], [57, 3811, 1149, 40], [56, 3852, 810, 41]] },
               { id:'fausto', cor:'amarelo', tag:'Testemunho direto', quem:'Fausto', rets:[[763, 4026, 430, 40], [55, 4067, 1135, 41], [55, 4110, 1112, 41], [55, 4152, 1042, 41], [56, 4195, 1101, 41], [56, 4237, 1115, 41], [55, 4281, 1043, 40], [54, 4322, 1110, 41], [55, 4365, 1181, 41], [55, 4408, 642, 40]] },
               { id:'juiz',   cor:'laranja', tag:'Relato indireto',   quem:'Juiz Claudemiro Avelino', rets:[[55, 4667, 1077, 41], [55, 4710, 1142, 39], [55, 4753, 1086, 40], [55, 4796, 1155, 40], [55, 4838, 1116, 40], [55, 4880, 207, 39]] } ] }],
    fala:'[[Em Alagoas, em Maceió]], temos o registro de UAPs em 9 de novembro de 1957. [[Deste caso não existem fotos nem vídeos]]: o que existe são os relatos das testemunhas, e é exatamente aí que o método faz diferença. {{detalhes a receber}}' },
  { id:'C12', uf:'BA', cidade:'Feira de Santana', cid:'feira', titulo:'Queda de objeto — Beto Lima', data:'12 jan. 1995', rev:true, estagio:'literatura', slot:'C12_feira',
    itens:[{ tipo:'aviso' },
           { tipo:'materia', rotulo:'matéria do g1', img:'midia/C12_feira_materia.webp', tam:[1400,10742], tagx:1030,
             fonte:'Fonte: g1 Feira de Santana · Maylla Nunes · 18/09/2026',
             legenda:[['roxo','Ilustração'],['amarelo','Testemunho'],['laranja','Relato indireto'],['azul','Registro em livro'],['verde','Situação atual']],
             vistas:{"pagina":[0,0,1400,1446],"ilu1":[0,3106,1400,826],"livro":[0,6135,1400,720],"ilu2":[0,4514,1400,824],"dias":[0,2323,1400,720],"exercito":[0,9025,1400,720],"g1":[0,9688,1400,822]},
             grifos:[{"id":"ilu1","cor":"roxo","tag":"Ilustração","quem":"Alberto Romero","texto":"Representação artística ligada ao relato: um ser peludo em primeiro plano e, ao fundo, a lagoa com duas pessoas.","rets":[[66,3236,902,566]],"ilustra":true},{"id":"livro","cor":"amarelo","tag":"Testemunho","quem":"Seu Beto, no livro de Romero","texto":"Algo luminoso na lagoa, do tamanho de um Fusca, de onde saíram duas criaturas.","rets":[[328,6338,556,30],[136,6370,748,30],[136,6400,748,30],[136,6432,748,30],[136,6462,748,30],[136,6496,748,30],[136,6526,748,30],[136,6558,748,30],[136,6590,748,30],[136,6622,748,30]]},{"id":"ilu2","cor":"roxo","tag":"Ilustração","quem":"Alberto Romero","texto":"A cena descrita: o objeto aberto na água, um ser peludo e outro de aparência humana na margem.","rets":[[66,4644,902,564]],"ilustra":true},{"id":"dias","cor":"laranja","tag":"Relato indireto","quem":"João Dias, ambientalista","texto":"Diz ter ouvido a história de Seu Beto e ido à fazenda dois dias depois.","rets":[[64,2464,884,38],[64,2502,884,38],[64,2542,884,38],[64,2708,884,38],[64,2748,884,38],[64,2786,884,38],[64,2826,884,38],[64,2864,884,38]]},{"id":"exercito","cor":"azul","tag":"Exército","quem":"Livro de Alberto Romero","texto":"Blecaute na noite de 12/01/1995 e três caminhões saindo do 35º BI.","rets":[[416,9250,534,38],[74,9288,876,38],[74,9328,876,38],[74,9366,876,38],[74,9404,876,38],[74,9444,876,38],[74,9482,876,38]]},{"id":"g1","cor":"verde","tag":"Situação atual","quem":"Reportagem do g1","texto":"Sem comprovação das principais evidências. O 35º BI informa desconhecer o assunto.","rets":[[628,9818,332,38],[64,9856,480,38],[64,10224,884,38],[64,10264,884,38],[64,10302,884,38],[64,10342,884,38]]}] }],
    fala:'[[Na Bahia, em Feira de Santana]], temos o relato de queda de objeto associado a Beto Lima, o Seu Beto, em 12 de janeiro de 1995, na Lagoa da Berreca. [[Deste caso não existem fotos nem vídeos]]: o que existe são relatos, um registro em livro e ilustrações.' },
  { id:'C13', uf:'BA', cidade:'Igatu · Chapada Diamantina', cid:'igatu', titulo:'Investigação de campo Braufonet', data:'17 set. 2025', estagio:'campo', slot:'C13_igatu', itens:[{ slot:'C13_igatu' }, { slot:'C13_igatu_capa', rotulo:'imagem de quem aparece no vídeo' }, { slot:'C13_igatu_02', rotulo:'vídeo de Igatu' }, { slot:'C13_chiquinho', rotulo:'entrevista com o guia Chiquinho' }],
    fala:'[[E fechamos em Igatu, na Chapada Diamantina]], com a investigação de campo da Braufonet em 17 de setembro de 2025. {{detalhes a receber}} [[▶ abrir registro]]' }
];

/* Mídias de cada caso (foto, vídeo, aviso, matéria): cada item entra no painel; o clique seguinte
   (ou clicar nele) põe em tela cheia; o próximo troca direto para o item seguinte, ainda em tela cheia
   (só aviso/matéria passam pelo painel) e, depois do último, volta ao tamanho original. Vídeo com "analise": pausa no close → zoom → setas → conclui.
   Vídeo com "foco": depois da tela cheia, um clique a mais recomeça o vídeo com zoom no ponto de interesse. */
const ROT_GRIFO = { amarelo:'🟨', azul:'🟦', laranja:'🟧', verde:'🟩', roxo:'🟪' };
CASOS.forEach(k => {
  k.itens = k.itens || [{ slot: k.slot }];
  const seq = [{ i: -1, e: 'ficha' }], marcas = [];
  k.itens.forEach((it, i) => {
    const ant = k.itens[i - 1], seguido = i > 0 && ant && !['aviso', 'materia'].includes(ant.tipo) && !['aviso', 'materia'].includes(it.tipo);
    const rot = it.rotulo || 'item ' + (i + 1);
    if (it.tipo === 'colagem') {   // vários recortes na tela: um novo a cada clique (o 1º usa a marca da fala)
      it.imgs.forEach((g, n) => { seq.push({ i, e: 'jn' + (n + 1) }); if (i > 0 || n > 0) marcas.push(`[[📰 ${n + 1}º recorte de jornal]]`); });
      return;
    }
    if (seguido) { if (!it.pulaCheia) marcas.push(`[[▶ ${rot} em tela cheia]]`); }   // continua em tela cheia: troca direto, sem voltar ao painel
    else { seq.push({ i, e: 'painel' }); if (i > 0) marcas.push(`[[▶ ${rot}]]`); }
    if (it.cartao) { seq.push({ i, e: 'cartao' }); marcas.push(`[[▮ cartão: ${it.cartao}]]`); }
    if (it.tipo === 'aviso') return;                       // o aviso fica só no painel
    if (it.tipo === 'materia') {
      seq.push({ i, e: 'pagina' }); marcas.push('[[📰 página da matéria]]');
      // cada trecho: 1º clique desloca até a região, 2º clique passa o marca-texto
      it.grifos.forEach(g => {
        seq.push({ i, e: 'ir-' + g.id }); marcas.push(`[[↓ ir até: ${g.quem}]]`);
        seq.push({ i, e: g.id }); marcas.push(`[[${ROT_GRIFO[g.cor]} ${g.ilustra ? 'explicar' : 'grifar'} ${g.tag.toLowerCase()}]]`);
      });
      return;
    }
    if (!it.pulaCheia) { seq.push({ i, e: 'cheia' }); if (!seguido) marcas.push('[[⛶ tela cheia]]'); }   // pulaCheia: do painel vai direto à tela cheia já no zoom
    if (it.audio) { seq.push({ i, e: 'audio' }); marcas.push('[[🔊 áudio que acompanha a foto]]'); }
    if (it.foco) { seq.push({ i, e: 'foco' }); marcas.push('[[🔍 zoom no foco — o vídeo recomeça]]'); }
    if (it.analise) ['pausa', 'zoom', 'setas', 'conclui'].forEach((e, j) => { seq.push({ i, e }); marcas.push(['[[⏸ o vídeo recomeça e pausa no close]]', '[[🔍 zoom no pescoço]]', '[[➘ setas nas marcas]]', '[[▶ sai do zoom e conclui o vídeo]]'][j]); });
  });
  // o último clique já segue para a próxima parte (sem voltar ao tamanho pequeno); só a matéria de jornal mantém o passo final
  if (k.itens[k.itens.length - 1].tipo === 'materia') { seq.push({ i: k.itens.length - 1, e: 'painel2' }); marcas.push('[[↩ tamanho original]]'); }
  k.seq = seq; k.fala += '\n' + marcas.join(' ');
});

/* ---------- pequenos ajudantes de HTML ---------- */
const P = (x, y, w, h) => `left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}${h ? `height:${h}px;` : ''}`;
const RET = (cls = '') => `<svg class="ret ${cls}" viewBox="-50 -50 100 100"><circle r="46"/><circle r="30"/><path d="M0-50V-34M0 34V50M-50 0H-34M34 0H50"/></svg>`;
const kicker = (t, s = 0, extra = '') => `<div class="abs kicker" data-s="${s}" style="${P(110, 90)}${extra}">${RET('mini')}<span>${t}</span></div>`;
const midia = (slot, cls = '', extra = '') => `<div class="midia ${cls}" data-slot="${slot}" ${extra}></div>`;

/* Brasil inteiro, centralizado e discreto, com Norte e Nordeste em destaque (fica atrás do título) */
function brasilFundo() {
  const M = window.MAPA; if (!M) return '';
  const us = Object.keys(M.estados), reg = NORTE.concat(NORDESTE);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  us.forEach(u => { const b = M.estados[u].b; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[0] + b[2]); y1 = Math.max(y1, b[1] + b[3]); });
  const h = 960, w = Math.round(h * (x1 - x0) / (y1 - y0));
  return `<svg class="abs brasil-fundo" style="${P(Math.round(960 - w / 2), 60, w, h)}" viewBox="${x0 - 4} ${y0 - 4} ${x1 - x0 + 8} ${y1 - y0 + 8}">` +
    us.map(u => `<path d="${M.estados[u].d}" class="${reg.includes(u) ? 'r' : ''}"/>`).join('') + `</svg>`;
}
function miniMapa(uf, cid) {
  const M = window.MAPA; if (!M) return '';
  const ufs = NORTE.concat(NORDESTE);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  ufs.forEach(u => { const b = M.estados[u].b; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[0] + b[2]); y1 = Math.max(y1, b[1] + b[3]); });
  const c = M.cidades[cid];
  return `<svg class="minimapa" viewBox="${x0 - 10} ${y0 - 10} ${x1 - x0 + 20} ${y1 - y0 + 20}">` +
    ufs.map(u => `<path d="${M.estados[u].d}" class="${u === uf ? 'r' : ''}"/>`).join('') +
    (c ? `<circle cx="${c[0]}" cy="${c[1]}" r="9" class="p"/><circle cx="${c[0]}" cy="${c[1]}" r="20" class="pa"/>` : '') + `</svg>`;
}

/* foto com dados da câmera (janela embaixo) e player de áudio que aparece e já toca */
const extraFoto = (it, j) => `<div class="cx-info" data-item="${j}"><b>Dados do registro</b>${it.info.map(([a, b]) => `<div><span>${a}</span>${b}</div>`).join('')}</div>
  <div class="cx-audio" data-item="${j}"><audio preload="auto" src="${it.audio}"></audio><button class="ca-btn" type="button" aria-label="Pausar ou tocar">❚❚</button>
    <div class="ca-meio"><b>🔊 Áudio que acompanha a foto</b><div class="ca-barra"><i></i></div></div><span class="ca-t">0:00</span></div>`;
const itemHTML = (it, j) => {
  if (it.tipo === 'colagem') return `<div class="item-painel colagem">${it.imgs.map(g => `<img class="jn" src="${g.src}" alt="" style="${P(...g.pos)}--r:${g.rot}deg">`).join('')}</div>`;
  if (it.tipo === 'aviso') return `<div class="item-painel aviso"><svg class="av-ico" viewBox="0 0 64 64"><rect x="8" y="18" width="48" height="34" rx="5"/><circle cx="32" cy="35" r="10"/><path d="M22 18l4-7h12l4 7"/><path class="corte" d="M6 58L58 6"/></svg>
    <div class="av-t">Sem registro de imagem ou vídeo</div>
    <div class="av-d">O que existe deste caso são <b>relatos de testemunhas</b>.</div>
    <div class="av-m">Por isso o método importa: documentar · corroborar · preservar</div></div>`;
  if (it.tipo === 'materia') return `<div class="item-painel materia"><div class="mt-pag" style="width:${it.tam[0]}px;height:${it.tam[1]}px">
    <img src="${it.img}" alt="">
    ${it.tarja ? `<div class="mt-tarja" style="${P(...it.tarja)}"><b>Imagem ilustrativa</b><span>não é registro do caso de 1957</span></div>` : ''}
    ${it.grifos.map(g => `<div class="mt-grifo g-${g.cor}${g.ilustra ? ' mt-ilu' : ''}" data-g="${g.id}">${g.rets.map((r, n) => `<i style="${P(...r)}transition-delay:${n * .12}s"></i>`).join('')}
      <div class="mt-tag" style="${P(it.tagx || 1250, g.rets[0][1] - 4, 340)}"><b>${g.tag}</b>${g.quem}${g.texto ? `<p>${g.texto}</p>` : ''}</div></div>`).join('')}
    </div>
    <div class="mt-legenda">${(it.legenda || [['amarelo','Testemunho direto'],['azul','Registro de época'],['laranja','Relato indireto']]).map(([c, t]) => `<span class="g-${c}">${t}</span>`).join('')}</div>
    <div class="mt-fonte">${it.fonte}</div></div>`;
  return midia(it.slot, 'cobre item-painel' + (it.entraSuave ? ' entra-suave' : ''), `data-item="${j}"`);
};
const ficha = (k) => {
  const e = ESTAGIOS[k.estagio];
  return `<div class="ficha-uf">${k.uf} · ${UFNOME[k.uf]}</div>
    <div class="ficha-tit">${k.titulo}</div>
    <div class="ficha-cid">${k.cidade}</div>
    <div class="ficha-data">${k.data}${k.rev && window.MARCAR_DOSSIE !== false ? '<i class="rever-t" title="Alexandre Lauzid, revisar"></i>' : ''}</div>
    <div class="selo-est" style="--c:${e.cor}"><i></i>${e.nome}</div>${k.nota ? `<div class="ficha-nota">${k.nota}</div>` : ''}`;
};

/* ---------- componentes repetidos ---------- */
const OBST = [
  ['Localização', 'Quais órgãos? Quais fundos documentais?'],
  ['Acesso', 'Procedimentos, classificações e prazos'],
  ['Fragmentação', 'Instituições, arquivos pessoais e imprensa'],
  ['Preservação', 'Papel, fotos, gravações e mídias digitais'],
  ['Transparência', 'Respostas fundamentadas, mesmo na negativa']
];
const PASSOS = [
  ['Pedido objetivo', 'Período · órgão responsável · tipo de material'],
  ['Protocolo e prazos', 'Número de protocolo e acompanhamento'],
  ['Base de dados', 'Origem · data · autoria · acesso · referência'],
  ['Cópias e custódia', 'Cópias digitais e cadeia de custódia'],
  ['Compartilhar', 'Com responsabilidade']
];
const pasta = (i, t, d, s, modo) => `<div class="abs pasta ${modo}" ${s != null ? `data-s="${s}"` : ''} style="${P(110 + i * 348, 300, 320, 400)}">
   <div class="pasta-aba">${String(i + 1).padStart(2, '0')}</div>
   <div class="pasta-ico">${modo === 'passo' ? '✓' : '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</div>
   <div class="pasta-t">${t}</div><div class="pasta-d">${d}</div></div>`;

const progresso = (ativo) => `<div class="abs progresso" style="${P(560, 50, 800)}">` +
  ['Documentar', 'Corroborar', 'Testar hipóteses', 'Preservar'].map((t, i) =>
    `<div class="pg ${i === ativo ? 'ativo' : i < ativo ? 'feito' : ''}"><b>${String(i + 1).padStart(2, '0')}</b>${t}</div>`).join('') + `</div>`;

const triade = (cheio) => `<div class="abs triade" style="${P(260, 230, 1400)}">` +
  ['Memória', 'Documento', 'Transparência'].map((t, i) =>
    `<div class="tri ${i < cheio ? 'cheio' : ''} ${i === cheio - 1 ? 'agora' : ''}">${RET()}<span>${i < cheio ? t : ''}</span></div>`).join('') + `</div>`;

/* ===================================================================== */
const CENAS = [];
const C = (o) => CENAS.push(o);

/* ---------------- 1. ABERTURA ---------------- */
C({ id:'1.0', sec:1, nome:'Abertura', fundo:'estrelas',
  html: `
  <div class="abs logo-abertura" data-c="1 menor">
    <div class="logo-halo">${RET('gira')}</div>
    <img src="assets/logo_cbu.png" alt="CBU">
  </div>
  <div class="abs centro evento" data-e="1" style="${P(0, 690, 1920)}">
    <div class="ev1">I Congresso Nacional de Ufologia da CBU</div>
    <div class="ev2">Comissão Brasileira de Ufólogos · São Paulo · 5 de dezembro de 2026</div>
  </div>
  <div class="abs centro" data-s="1" data-a="sobe" style="${P(0, 470, 1920)}">
    <div class="tit-xl">Norte e Nordeste</div>
    <div class="tit-l">no mapa ufológico brasileiro</div>
    <div class="linha-ouro"></div>
    <div class="sub">Evidências de campo e o desafio da abertura dos arquivos</div>
    <div class="autor">Alexandre Lauzid <span>·</span> Braufonet — Rede Brasileira de Ufologia</div>
  </div>`,
  roteiro: `[[Bom dia a todos!]] É uma satisfação estar aqui em São Paulo, participando deste encontro da comunidade ufológica brasileira.
Quero agradecer à organização do I Congresso Nacional de Ufologia da CBU pela oportunidade de apresentar um tema que considero muito importante para a história e o desenvolvimento da ufologia no nosso país.
A minha palestra tem como título: [[«Norte e Nordeste no mapa ufológico brasileiro]] – evidências de campo e o desafio da abertura dos arquivos».`
});

C({ id:'1.1', sec:1, nome:'Mapa: Norte e Nordeste', fundo:'mapa',
  mapa: s => s === 0
    ? { vista:'brasil', rect:[560,60,1260,960], prata:SULSUDESTE, pinos:[] }
    : { vista:'brasil', rect:[560,60,1260,960], regiao:NORTE.concat(NORDESTE), apagar:true, pinos:[],
        rotulos:[{t:'NORTE', uf:'AM', dx:120, dy:-20}, {t:'NORDESTE', uf:'PI', dx:60, dy:10}] },
  html: `
  <div class="abs bloco-esq" data-e="1" style="${P(110, 420, 520)}">
    <div class="tit-m prata">Alguns casos e regiões</div><div class="tit-m prata">recebem mais atenção…</div></div>
  <div class="abs bloco-esq" data-s="1" style="${P(110, 380, 560)}">
    <div class="kick-ouro">Entretanto</div>
    <div class="tit-l">Norte e Nordeste</div>
    <div class="lista-pontos" data-cascata><span>Relatos</span><span>Testemunhos</span><span>Ocorrências</span><span>Investigações</span></div>
  </div>`,
  roteiro: `[[Quando falamos de ufologia brasileira]], frequentemente alguns casos e regiões recebem maior atenção. [[Entretanto, o Norte e o Nordeste]] possuem uma história muito rica de relatos, testemunhos, ocorrências e investigações que merecem ser mais conhecidos e estudados.`
});

C({ id:'1.2', sec:1, nome:'Relatos e memórias', fundo:{ slot:'V01_memoria_pessoa', veu:.25, veuPasso:{1:.65} },
  html: `
  <div class="abs bolha-grupo" data-e="1" data-a="zoom" style="${P(1130, 70, 600, 600)}">
    <div class="bolha">${midia('V01b_memoria_luzes', 'cobre')}</div>
    <i class="b1"></i><i class="b2"></i><i class="b3"></i>
  </div>
  <div class="abs centro trio" data-s="1" data-cascata style="${P(0, 400, 1920)}">
    <span>Método</span><span class="sep">✦</span><span>Documentação</span><span class="sep">✦</span><span>Transparência</span>
  </div>
  <div class="abs centro" data-s="1" style="${P(0, 600, 1920)}"><div class="sub">Não basta ter relatos interessantes.</div></div>`,
  roteiro: `[[A minha intenção hoje]] é chamar a atenção para esse patrimônio de informações e, principalmente, discutir como podemos transformar relatos e memórias em documentação organizada, verificável e acessível.
Quero destacar desde já uma ideia que acompanhará toda esta apresentação: não basta ter relatos interessantes. [[Precisamos de método, documentação e transparência.]]`
});

/* ---------------- 2. CONTEXTO ---------------- */
C({ id:'2.1', sec:2, nome:'Por que Norte e Nordeste?', fundo:{ slot:'V02_paisagem_nne', veu:.3, veuPasso:{2:.65} },
  html: `${kicker('Por que olhar para o Norte e o Nordeste?')}
  <div class="abs chips" data-s="1" data-e="2" data-cascata style="${P(110, 760, 1700)}">
    <span>Relatos históricos</span><span>Testemunhos de moradores</span><span>Memória local</span><span>Interesse de pesquisadores</span></div>
  <div class="abs centro" data-s="2" data-a="zoom" style="${P(160, 400, 1600)}">
    <div class="tit-l">Como devemos estudar</div><div class="tit-l ouro">esses acontecimentos?</div></div>`,
  roteiro: `[[O Norte e o Nordeste representam]] territórios fundamentais para a compreensão da história ufológica brasileira.
São regiões que reúnem [[relatos históricos, testemunhos de moradores]], ocorrências que passaram a integrar a memória local e episódios que despertaram o interesse de pesquisadores.
Mas existe uma questão importante: [[como devemos estudar esses acontecimentos?]]`
});

C({ id:'2.2', sec:2, nome:'Ir além das histórias', fundo:{ slot:'V03_mesa_investigador', veu:.45, veuPasso:{2:.7} },
  html: `
  <div class="abs riscavel" data-c="1 riscado" data-e="2" style="${P(110, 420)}"><div class="tit-l">Reprodução de histórias</div></div>
  <div class="abs" data-s="2" style="${P(110, 200, 900)}"><div class="kick-ouro">Ir além</div></div>
  <div class="abs acoes" data-s="2" data-cascata style="${P(110, 290, 1100)}">
    <div><b>01</b>Conhecer os locais</div><div><b>02</b>Conversar com as testemunhas</div><div><b>03</b>Reconstruir cronologias</div>
    <div><b>04</b>Procurar documentos</div><div><b>05</b>Compreender as condições</div></div>`,
  roteiro: `[[Precisamos ir além]] da simples [[reprodução de histórias]].
É necessário [[conhecer os locais, conversar com as testemunhas]], reconstruir cronologias, procurar documentos e compreender as condições em que os relatos aconteceram.`
});

C({ id:'2.3', sec:2, nome:'Quatro elementos', fundo:'estrelas',
  html: `${kicker('Uma distinção fundamental')}
  <div class="abs tit-m" style="${P(110, 160)}">Quatro elementos</div>
  <div class="abs seta-escala" data-s="1" style="${P(110, 760, 1700)}"><span>do relato</span><i></i><span>à verificação</span></div>
  ${[['Testemunho','Quem afirma ter observado um fenômeno'],['Registro','O que ficou documentado da ocorrência'],['Hipótese','Como interpretamos o acontecimento'],['Evidência','O que outros pesquisadores podem verificar']]
    .map((c, i) => `<div class="abs card4" data-s="${i + 1}" style="${P(110 + i * 432, 330, 400, 380)}"><b>${String(i + 1).padStart(2, '0')}</b><div class="card4-t">${c[0]}</div><div class="card4-d">${c[1]}</div></div>`).join('')}
  <div class="abs centro frase-ouro" data-s="5" style="${P(0, 880, 1920)}">Investigar, não antecipar conclusões.</div>`,
  roteiro: `[[Também precisamos estabelecer]] uma distinção fundamental entre quatro elementos:
[[O testemunho]] de quem afirma ter observado um fenômeno.
[[O registro documental]] de uma ocorrência.
[[A hipótese]] utilizada para interpretar o acontecimento.
[[A evidência]] que pode ser verificada e confrontada por outros pesquisadores.
Essas distinções são essenciais para que a pesquisa ufológica tenha credibilidade.
[[O nosso compromisso deve ser investigar]], não antecipar conclusões.`
});

/* ---------------- 3. MAPA DO BRASIL → COLARES ---------------- */
C({ id:'3', sec:3, nome:'Do Brasil a Colares', fundo:'mapa',
  mapa: s => s === 0
    ? { vista:'brasil', rect:[560,60,1260,960], pinos:[] }
    : { vista:'cid:colares', rect:[200,100,1520,880], regiao:NORTE.concat(NORDESTE), apagar:true, realce:['PA'], pinos:['colares'], ativo:'colares', info:[110,170] },
  html: `
  <div class="abs bloco-esq" data-e="1" style="${P(110, 420, 520)}">
    <div class="tit-m prata">O Brasil inteiro,</div><div class="tit-m prata">um território de histórias</div></div>`,
  roteiro: `[[Para colocar esses princípios em prática]], vamos olhar para o mapa do Brasil inteiro. [[E começar pelo Pará, na região de Colares.]]`
});

/* ---------------- 4. OPERAÇÃO PRATO ---------------- */
C({ id:'4.1', sec:4, nome:'Operação Prato', fundo:{ slot:'V04_colares_1977', veu:.3, veuPasso:{1:.5} },
  html: `${kicker('Caso em destaque')}
  <div class="abs carimbo-grande" data-s="1" data-a="carimbo" style="${P(110, 360)}">
    <div class="tit-xxl">Operação Prato</div>
    <div class="meta">COLARES · PARÁ · 1977 &nbsp;&nbsp; 0°56′S 48°17′W</div></div>`,
  roteiro: `[[Este é um dos episódios mais conhecidos]] da ufologia brasileira: [[a Operação Prato]], realizada na região de Colares, no Pará, em 1977.`
});

C({ id:'4.2', sec:4, nome:'Relatos e investigação', fundo:{ slot:'F_prato_docs', veu:.55 },
  html: `${kicker('Operação Prato · 1977')}
  <div class="abs etiqueta" data-s="1" style="${P(110, 330)}"><b>01</b>Luzes e objetos no céu</div>
  <div class="abs etiqueta" data-s="2" style="${P(110, 450)}"><b>02</b>Preocupação da população</div>
  <div class="abs etiqueta" data-s="2" style="${P(110, 570)}"><b>03</b>Investigação conduzida por militares</div>
  <div class="abs carimbo vermelho" data-s="3" data-a="carimbo" style="${P(1120, 640)}">Documentação oficial</div>`,
  roteiro: `[[Naquele período]], moradores da região relataram a observação de [[luzes e objetos no céu]]. Esses acontecimentos despertaram preocupação na população e levaram a uma [[investigação conduzida por militares]].
Este episódio merece atenção especial não apenas pela dimensão dos relatos, mas também pela existência de [[documentação oficial]] relacionada à investigação.`
});

C({ id:'4.3', sec:4, nome:'Perguntas', fundo:{ slot:'F_prato_docs', veu:.75 },
  html: `
  <div class="abs" style="${P(110, 300, 520)}"><div class="kick-ouro">Entretanto</div><div class="tit-xl">Perguntas</div></div>
  <div class="abs tarjas" data-s="5" style="${P(0, 0, 1920, 1080)}"><i style="${P(150, 140, 520, 26)}"></i><i style="${P(220, 820, 380, 26)}"></i><i style="${P(90, 900, 640, 26)}"></i></div>
  ${['O que foi efetivamente registrado pelos militares?','Quais documentos estão disponíveis para consulta?','Como os testemunhos dos moradores foram coletados?','Que informações podem ser confrontadas com outras fontes?','Quais lacunas ainda permanecem nos arquivos?']
    .map((q, i) => `<div class="abs pergunta ${i === 4 ? 'forte' : ''}" data-s="${i + 1}" style="${P(800, 170 + i * 160, 1010)}"><b>?</b>${q}</div>`).join('')}`,
  roteiro: `[[Entretanto, precisamos fazer algumas perguntas.]]
[[O que foi efetivamente registrado pelos militares?]]
[[Quais documentos estão disponíveis para consulta?]]
[[Como os testemunhos dos moradores foram coletados?]]
[[Que informações podem ser confrontadas com outras fontes?]]
E, sobretudo, [[quais lacunas ainda permanecem nos arquivos?]]`
});

C({ id:'4.4', sec:4, nome:'Tipos de fontes', fundo:'estrelas',
  html: `${kicker('Para responder')}
  <div class="abs tit-m" style="${P(110, 160)}">Diferentes tipos de fontes</div>
  <div class="abs orbita" style="${P(560, 200, 800, 620)}">
    <div class="orb-centro">${RET('gira')}<span>O caso</span></div>
    <svg class="orb-linhas" data-s="1" viewBox="0 0 800 620"><path d="M400 310L400 40M400 310L700 200M400 310L640 540M400 310L160 540M400 310L100 200"/></svg>
    <div class="orb-nos" data-s="1" data-cascata>
      <span style="left:400px;top:40px">Documentos oficiais</span><span style="left:700px;top:200px">Depoimentos de moradores</span>
      <span style="left:640px;top:540px">Notícias da época</span><span style="left:160px;top:540px">Entrevistas posteriores</span>
      <span style="left:100px;top:200px">Estudos de pesquisadores</span></div>
  </div>
  <div class="abs caixa-frase" data-s="2" style="${P(360, 880, 1200)}"><b>Memória oral</b> tem valor histórico <i>→</i> precisa ser contextualizada e confrontada</div>`,
  roteiro: `[[Para responder a essas perguntas]], precisamos trabalhar com diferentes tipos de fontes: [[documentos oficiais, depoimentos de moradores]], notícias da época, entrevistas posteriores e estudos realizados por pesquisadores.
Aqui existe uma questão metodológica muito importante: [[a memória oral tem valor histórico]], mas precisa ser contextualizada e confrontada com outras fontes.`
});

C({ id:'4.5', sec:4, nome:'Analisar o documento', fundo:'estrelas',
  html: `
  <div class="abs doc-papel" style="${P(240, 110, 640, 860)}">${midia('F_prato_docs', 'cobre', 'data-um="1"')}</div>
  <div class="abs anotacoes" data-s="1" data-cascata style="${P(1000, 200, 760)}">
    <div><b>Origem</b>Quem produziu e onde</div><div><b>Finalidade</b>Para que foi feito</div>
    <div><b>Autoria</b>Quem assina, quem relata</div><div><b>Conteúdo</b>O que de fato diz</div></div>
  <div class="abs centro frase-ouro" data-s="2" style="${P(0, 990, 1920)}">Não defender uma interpretação — reconstruir os acontecimentos.</div>`,
  roteiro: `[[Da mesma forma]], um documento oficial deve ser analisado considerando [[a sua origem, finalidade, autoria e conteúdo]].
O objetivo não é defender antecipadamente uma interpretação, [[mas reconstruir os acontecimentos]] da maneira mais rigorosa possível.`
});

/* ---------------- 5. AMOSTRA (cinco referências) ---------------- */
const AMOSTRA = ['C01', 'C04', 'C05', 'C12', 'C10'];
C({ id:'5.0a', sec:5, nome:'Cinco referências', fundo:'escuro',
  html: `
  ${brasilFundo()}
  <div class="abs centro" data-e="1" style="${P(0, 400, 1920)}">
    <div class="kick-ouro">Uma amostra</div><div class="tit-xl">Cinco referências</div>
    <div class="sub">entre os casos do Norte e do Nordeste</div></div>
  ${AMOSTRA.map((id, i) => { const k = CASOS.find(c => c.id === id);
    return `<div class="tile interativo" data-tile="${i}" data-caso="${id}">${midia('T_ref_' + k.cid, 'cobre', 'data-mudo="1"')}
      <div class="tile-rot"><b>${k.cidade}, ${k.uf}</b><span>${k.data.replace(/^.*?(\d{4}).*$/, '$1')}</span></div></div>`; }).join('')}`,
  passo: (s, root) => {
    const G = 8, L = [
      [],
      [[0,0,1920,1080]],
      [[0,0,956,1080],[964,0,956,1080]],
      [[0,0,956,536],[0,544,956,536],[964,0,956,1080]],
      [[0,0,956,536],[0,544,956,536],[964,0,956,536],[964,544,956,536]],
      [[0,0,956,536],[0,544,956,536],[964,0,956,536],[964,544,956,536],[460,250,1000,580]]
    ][s] || [];
    root.querySelectorAll('.tile').forEach((t, i) => {
      const r = L[i];
      if (r) { t.style.cssText = `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;`; t.classList.add('on'); t.classList.toggle('destaque', i === 4); }
      else { t.style.cssText = `left:1960px;top:0;width:956px;height:1080px;`; t.classList.remove('on'); }
    });
  },
  roteiro: `[[Mas a Operação Prato não é o único caso. Selecionei cinco referências]], uma amostra dos casos que vamos percorrer, que ajudam a demonstrar a diversidade dos relatos ufológicos no Norte e no Nordeste.
[[O primeiro é a Operação Prato]], que acabamos de ver, em Colares, no Pará, em 1977.
[[O segundo é o caso Luís Barroso]], em Quixadá, no Ceará, em 1976.
[[O terceiro é a onda de avistamentos em Guarabira]], na Paraíba, entre 1995 e 1997.
[[O quarto é o relato de Feira de Santana]], na Bahia, em 1995, associado a Beto Lima.
[[E o quinto é a filmagem de um UAP feita em Olinda]] por um dos membros da Braufonet, Water Veríssimo, na segunda-feira, 26 de outubro de 2026, às 19h43.
É importante esclarecer que estes casos não estão todos no mesmo estágio de documentação. Alguns possuem maior presença na literatura ufológica, enquanto outros necessitam de investigação mais aprofundada.
Não estamos aqui para apresentar todos os acontecimentos como conclusões definitivas, mas para discutir como podemos aprofundar a investigação de cada um deles.`
});

/* ---------------- 5. MAPA DOS CASOS ---------------- */
const NNE = NORTE.concat(NORDESTE);
C({ id:'5.0b', sec:5, nome:'Ampliando o mapa', fundo:'mapa',
  mapa: s => ({ vista:'nne', rect:[560,80,1300,920], regiao:NNE, apagar:true, pinos:'todos', info:[110,170] }),
  html: `${kicker('Ampliando o mapa de investigação')}
  <div class="abs" style="${P(110, 330, 480)}">
    <div class="tit-xl">13 casos</div><div class="sub">7 estados · 1957 a 2026</div>
    <div class="legenda" data-s="1" data-cascata>${Object.keys(ESTAGIOS).filter(k => CASOS.some(c => c.estagio === k)).map(k => ESTAGIOS[k]).map(e => `<div class="selo-est" style="--c:${e.cor}"><i></i>${e.nome}</div>`).join('')}</div>
  </div>`,
  roteiro: `[[Essas cinco referências são apenas uma amostra]]: não podemos limitar a pesquisa ufológica do Norte e do Nordeste a um único episódio, como Colares, de setembro a novembro de 1977.
[[Temos outros episódios que precisam de atenção.]]`
});

CASOS.forEach((k, i) => {
  C({ id:`5.${i + 1}`, sec:5, nome:`${k.cidade} (${k.uf}) — ${k.titulo}`, fundo:'mapa', caso:k.id,
    mapa: s => ({ vista:k.uf, rect: s === 0 ? [120,140,1000,840] : [60,330,560,640], regiao:NNE, apagar:true, realce:[k.uf], pinos:'todos', ativo:k.cid, info: s === 0 ? [1180,830] : [680,800] }),
    html: `
    <div class="abs ficha grande" data-e="1" style="${P(1180, 300, 640)}">${ficha(k)}</div>
    <div class="abs ficha compacta" data-s="1" style="${P(80, 70, 560)}">${ficha(k)}</div>
    <div class="abs painel-midia" data-s="1" data-a="zoom" style="${P(680, 110, 1180, 664)}">${k.itens.map((it, j) => itemHTML(it, j)).join('')}${k.itens.map((it, j) => it.audio ? extraFoto(it, j) : '').join('')}${k.itens.some(it => it.cartao) ? '<div class="cx-fade"></div><div class="cx-tag"></div><div class="cx-cartao"></div>' : ''}</div>
    <div class="abs nav-caso interativo" style="${P(680, 840, 1180)}">
      <button data-ir-caso="${i - 1}" ${i === 0 ? 'disabled' : ''}>‹ caso anterior</button>
      <span>${i + 1} / ${CASOS.length}</span>
      <button data-ir-caso="${i + 1}" ${i === CASOS.length - 1 ? 'disabled' : ''}>próximo caso ›</button></div>`,
    roteiro: k.fala,
    passo: (s, root) => {
      const st = k.seq[s] || k.seq[k.seq.length - 1], i = Math.max(0, st.i), it = k.itens[i];
      const pm = root.querySelector('.painel-midia'), els = [...pm.querySelectorAll(':scope > .item-painel')], el = els[i];
      els.forEach((x, j) => x.classList.toggle('vis', j === i));
      pm.classList.toggle('cheia', !['ficha', 'painel', 'painel2'].includes(st.e));
      pm.classList.toggle('so-jornais', it.tipo === 'colagem');
      if (it.tipo === 'colagem') { const n = +(/^jn(\d)$/.exec(st.e) || [0, 0])[1]; el.querySelectorAll('.jn').forEach((x, q) => x.classList.toggle('on', q < n)); }
      if (it.iniPausado && el && window.__seguraVideo) window.__seguraVideo(el, ['ficha', 'painel', 'painel2'].includes(st.e));
      pm.querySelectorAll('.cx-info,.cx-audio').forEach(x => x.classList.remove('on'));
      const comInfo = !!it.audio && ['cheia', 'audio'].includes(st.e);
      pm.classList.toggle('com-info', comInfo);
      if (comInfo) pm.querySelector(`.cx-info[data-item="${i}"]`).classList.add('on');
      pm.querySelectorAll('.cx-audio').forEach(x => { const on = comInfo && st.e === 'audio' && +x.dataset.item === i; x.classList.toggle('on', on); if (window.__audioFoto) window.__audioFoto(x, on); });
      if (window.__itemAtivo) window.__itemAtivo(el);
      const cc = pm.querySelector('.cx-cartao');
      if (cc) {
        const tg = pm.querySelector('.cx-tag'), fd = pm.querySelector('.cx-fade'), cheia = pm.classList.contains('cheia');
        cc.textContent = it.cartao || ''; cc.classList.toggle('on', st.e === 'cartao');
        tg.textContent = it.tag || ''; tg.classList.toggle('on', cheia && !!it.tag && st.e !== 'cartao');
        if (pm._i !== i && cheia && st.e !== 'cartao') { fd.classList.remove('on'); void fd.offsetWidth; fd.classList.add('on'); }
        pm._i = i;
      }
      if (it.analise && window.__analise) window.__analise(el, st.e, it.analise);
      else pm.querySelectorAll('.analise').forEach(o => o.classList.remove('on'));
      if (it.foco && window.__foco) window.__foco(el, st.e === 'foco', it.foco);
      if (it.tipo === 'materia' && window.__materia) window.__materia(el, st.e, it);
    }
  });
});

C({ id:'5.14', sec:5, nome:'O que têm em comum', fundo:'mapa',
  mapa: s => ({ vista:'nne', rect:[60,80,1100,920], regiao:NNE, apagar:true, pinos:'todos', acesos:true, info:[1180,700] }),
  html: `
  <div class="abs" style="${P(1180, 330, 640)}"><div class="tit-m">O que esses episódios têm em comum?</div></div>
  <div class="abs" data-s="1" style="${P(1180, 520, 640)}"><div class="linha-ouro esq"></div><div class="tit-l ouro">Oportunidades de investigação</div></div>`,
  roteiro: `[[O que esses episódios têm em comum?]]
[[Todos representam oportunidades de investigação.]]
Precisamos sair da repetição dos relatos e avançar para a reconstrução histórica dos acontecimentos.`
});

/* ---------------- 6. PESQUISA DE CAMPO ---------------- */
C({ id:'6.1', sec:6, nome:'Pesquisa de campo', fundo:{ slot:'V05_equipe_campo', veu:.3, veuPasso:{1:.55} },
  html: `${kicker('Pesquisa de campo')}
  <div class="abs" data-s="1" style="${P(110, 380, 1200)}"><div class="tit-xl">O território</div><div class="tit-l ouro">como fonte de evidências</div>
  <div class="sub">Conhecer os lugares onde os episódios ocorreram.</div></div>`,
  roteiro: `[[Uma das questões que considero fundamentais é a pesquisa de campo.]]
Não podemos compreender plenamente determinados acontecimentos apenas através de documentos ou relatos reproduzidos ao longo dos anos.
[[É necessário conhecer os territórios onde os episódios ocorreram.]]`
});

/* fotos/vídeo centralizados por cima do slide (cada um aparece num clique e sai no seguinte); o 1º usa o passo 2 */
const fotosCentro = lista => `<div class="abs foto-blur" data-s="2" data-e="${lista.length + 2}" style="${P(0, 0, 1920, 1080)}"></div>` + lista.map(([slot, w0, h0], n) => {
  const k = Math.min(1500 / w0, 800 / h0), w = Math.round(w0 * k), h = Math.round(h0 * k);
  return `<div class="abs foto-cx" data-s="${n + 2}" data-e="${n + 3}" style="${P(Math.round(960 - w / 2), Math.round(540 - h / 2), w, h)}">${midia(slot, 'cobre')}</div>`;
}).join('');
[
  ['6.2','Colares (PA)','colares','PA','T_ref_colares','Colares · Pará',['Entrevistas','Recuperação da memória local','Reconstrução da cronologia','Documentação da Operação Prato'],
   `[[Na região de Colares, no Pará]], por exemplo, a investigação pode envolver [[entrevistas, recuperação da memória local]], reconstrução da cronologia e procura de documentação relacionada à Operação Prato. Aqui, um registro de uma dessas visitas. [[📷 registro de campo]]`,
   fotosCentro([['F_campo_colares', 1600, 740]])],
  ['6.3','Guarabira (PB)','guarabira','PB','F_campo_guarabira_estatua','Guarabira · Paraíba',['Datas e locais dos avistamentos','Testemunhos','Possíveis explicações convencionais'],
   `[[Em Guarabira, na Paraíba]], o trabalho de campo ajuda a organizar [[datas, locais e testemunhos]], e a examinar possíveis explicações convencionais. Aqui, a equipe no alto da cidade e em visita a moradores. [[📷 registro de campo]] [[📷 outro registro de campo]]`,
   fotosCentro([['F_guarabira_1', 991, 477], ['F_guarabira_2', 1599, 922]])],
  ['6.4','Vale do Catimbau (PE)','catimbau','PE','F_campo_catimbau','Vale do Catimbau · Pernambuco',['Levantamento de relatos','Características do local','Condições de observação','Registros fotográficos'],
   `[[No Vale do Catimbau, em Pernambuco]], o foco está [[nos relatos]], nas características do local, nas condições de observação e nos registros fotográficos.`],
  ['6.5','Chapada Diamantina (BA)','igatu','BA','F_campo_igatu_vila','Igatu • Chapada Diamantina',['Mapeamento de testemunhos','Locais de observação','Hipóteses × informações ambientais'],
   `[[Já na Chapada Diamantina, na Bahia]], trabalhamos com o [[mapeamento de testemunhos]], a identificação dos locais de observação e o confronto de hipóteses com as informações ambientais. Vejam alguns registros da equipe em campo. [[📷 registro de campo]] [[📷 outro registro]] [[📷 mais um registro]] [[▶ vejam o vídeo do campo]] [[▶ mais um vídeo do campo]]`,
   fotosCentro([['F_chapada_2', 1086, 1448], ['F_chapada_3', 1600, 900], ['F_chapada_4', 1448, 1086], ['C13_chapada_video', 848, 478], ['C13_chapada_video_02', 1280, 576]])]
].forEach(([id, nome, cid, uf, slot, lugar, acoes, fala, extra = '']) => C({ id, sec:6, nome, fundo:{ slot, veu:.35, veuPasso:{1:.55} },
  html: `
  <div class="abs mm-campo" style="${P(990, 270, 860, 700)}">${miniMapa(uf, cid)}</div>
  <div class="abs" style="${P(110, 110, 1200)}"><div class="kick-ouro">Pesquisa de campo</div><div class="tit-l">${lugar}</div></div>
  <div class="abs chips vert" data-s="1" data-cascata style="${P(110, 420, 900)}">${acoes.map(a => `<span>${a}</span>`).join('')}</div>${extra}`,
  roteiro: fala }));

C({ id:'6.6', sec:6, nome:'Planejar e preservar', fundo:'estrelas',
  html: `
  <div class="abs" style="${P(110, 110, 1700)}"><div class="tit-m">Uma pesquisa de campo precisa ser <span class="ouro">planejada</span></div></div>
  <div class="abs checklist" data-s="1" data-cascata style="${P(110, 290, 780)}"><h4>Planejar</h4>
    <div>Datas</div><div>Coordenadas geográficas</div><div>Roteiros</div><div>Autorizações</div><div>Protocolo padronizado de coleta</div></div>
  <div class="abs checklist" data-s="2" data-cascata style="${P(1010, 290, 780)}"><h4>Preservar</h4>
    <div>Fotografias</div><div>Áudios</div><div>Formulários de entrevista</div><div>Metadados</div></div>
  <div class="abs centro frase-ouro" data-s="3" style="${P(0, 930, 1920)}">Informação não registrada perde valor para futuras investigações.</div>`,
  roteiro: `[[Mas uma pesquisa de campo precisa ser planejada.]]
Precisamos definir [[datas, coordenadas geográficas, roteiros, autorizações]] e um protocolo padronizado de coleta de informações.
Também é fundamental [[preservar tudo o que for coletado]]: fotografias, áudios, formulários de entrevistas e metadados.
[[Uma informação que não é devidamente registrada]] pode perder grande parte do seu valor para futuras investigações.`
});

/* ---------------- 7. MÉTODO ---------------- */
C({ id:'7.1', sec:7, nome:'Método de investigação', fundo:'estrelas',
  html: `${kicker('Um dos pontos mais importantes')}
  <div class="abs centro" style="${P(0, 250, 1920)}"><div class="tit-xl">Método de investigação</div></div>
  <div class="abs etapas4" data-s="1" data-cascata style="${P(160, 520, 1600)}">
    ${['Documentar','Corroborar','Testar hipóteses','Preservar'].map((t, i) => `<div>${RET()}<b>${String(i + 1).padStart(2, '0')}</b><span>${t}</span></div>`).join('')}</div>`,
  roteiro: `[[Chegamos a um dos pontos mais importantes desta palestra]]: o método de investigação. Na minha visão, precisamos trabalhar com [[quatro etapas fundamentais]].`
});

C({ id:'7.2', sec:7, nome:'01 Documentar', fundo:{ slot:'V06_documentar', veu:.6 },
  html: `${progresso(0)}
  <div class="abs" style="${P(110, 260, 700)}"><div class="num-grande">01</div><div class="tit-xl">Documentar</div><div class="sub">Com o máximo de precisão possível</div></div>
  <div class="abs ficha-relato" data-s="1" style="${P(1000, 220, 800)}">
    <h4>Ficha de relato</h4>
    <div class="campos" data-cascata><div><b>Data</b><span>__ / __ / ____</span></div><div><b>Hora</b><span>__ : __</span></div>
      <div><b>Local</b><span>coordenadas · referência</span></div><div><b>Meteorologia</b><span>céu · vento · visibilidade</span></div></div>
    <div class="campo-aspas" data-s="2"><b>Descrição original</b><q>nas palavras da testemunha — sem alterar o conteúdo</q></div>
  </div>`,
  roteiro: `[[Primeira etapa: documentar.]]
Todo relato precisa ser registrado com o máximo de precisão possível.
Devemos procurar saber [[a data, a hora, o local, as condições meteorológicas]] e a descrição original do que foi observado. É importante [[preservar as palavras da testemunha]], evitando alterar o conteúdo do relato.`
});

C({ id:'7.3', sec:7, nome:'02 Corroborar', fundo:'estrelas',
  html: `${progresso(1)}
  <div class="abs" style="${P(110, 260, 600)}"><div class="num-grande">02</div><div class="tit-xl">Corroborar</div><div class="sub">Fontes independentes</div></div>
  <div class="abs convergencia" data-s="1" style="${P(760, 160, 1060, 800)}">
    <svg viewBox="0 0 1060 800"><path d="M530 400L120 110M530 400L530 60M530 400L940 110M530 400L120 690M530 400L530 740M530 400L940 690"/></svg>
    <div class="cv-centro">${RET('gira')}<span>Ocorrência</span></div>
    <div class="cv-nos" data-cascata><span style="left:120px;top:110px">Depoimento A</span><span style="left:530px;top:60px">Fotografia</span><span style="left:940px;top:110px">Depoimento B</span>
      <span style="left:120px;top:690px">Notícia</span><span style="left:530px;top:740px">Vídeo</span><span style="left:940px;top:690px">Documento</span></div>
  </div>`,
  roteiro: `[[Segunda etapa: corroborar.]]
Precisamos [[comparar depoimentos independentes]] e procurar fotografias, vídeos, notícias, documentos e outros registros que possam ajudar a confirmar ou contextualizar a ocorrência. Quanto mais fontes independentes conseguirmos reunir, melhor será a possibilidade de avaliar o caso.`
});

C({ id:'7.4', sec:7, nome:'03 Testar hipóteses', fundo:{ slot:'V07_ceu_telescopio', veu:.45 },
  html: `${progresso(2)}
  <div class="abs" style="${P(110, 260, 620)}"><div class="num-grande">03</div><div class="tit-xl">Testar hipóteses</div><div class="sub">Mais de uma explicação possível</div></div>
  <div class="abs alvo" style="${P(1180, 300, 240, 240)}">${RET('gira')}<i class="ponto"></i></div>
  <div class="abs hipoteses" data-s="1" data-cascata style="${P(1000, 600, 860)}">
    <div><b>Astronômica</b>planeta · estrela · meteoro</div><div><b>Atmosférica</b>balão · nuvem · efeito óptico</div>
    <div><b>Tecnológica</b>avião · satélite · drone</div><div><b>Outras</b>pertinentes ao caso</div></div>
  <div class="abs centro frase-ouro" data-s="2" style="${P(0, 960, 1920)}">Não ter medo de testar explicações alternativas.</div>`,
  roteiro: `[[Terceira etapa: testar hipóteses.]]
Não devemos trabalhar apenas com uma possibilidade de explicação.
É necessário avaliar [[hipóteses astronômicas, atmosféricas, tecnológicas]] e outras possibilidades que possam ser pertinentes.
[[Uma investigação séria não deve ter medo]] de testar explicações alternativas.`
});

C({ id:'7.5', sec:7, nome:'04 Preservar', fundo:{ slot:'V08_preservar', veu:.6 },
  html: `${progresso(3)}
  <div class="abs" style="${P(110, 260, 620)}"><div class="num-grande">04</div><div class="tit-xl">Preservar</div></div>
  <div class="abs caixas" data-s="1" data-cascata style="${P(900, 260, 920)}">
    <div>Documentos originais</div><div>Metadados</div><div>Consentimentos das testemunhas</div><div>Histórico de alterações</div></div>
  <div class="abs centro frase-ouro" data-s="2" style="${P(0, 930, 1920)}">Para que outros possam consultar, analisar e reproduzir o trabalho.</div>`,
  roteiro: `[[Quarta etapa: preservar.]]
Precisamos guardar [[os documentos originais, os metadados]], os consentimentos das testemunhas e o histórico de eventuais alterações.
[[A preservação garante]] que outros pesquisadores possam consultar, analisar e eventualmente reproduzir o trabalho.`
});

C({ id:'7.6', sec:7, nome:'O bom pesquisador', fundo:'estrelas',
  html: `<div class="abs citacao" style="${P(260, 300, 1400)}">
    <span class="aspa">“</span>Um bom pesquisador não é aquele que encontra rapidamente uma resposta, mas aquele que sabe <em>fazer as perguntas certas</em> e <em>documentar adequadamente</em> as informações.</div>`,
  roteiro: `[[Gostaria de destacar uma ideia]]: um bom pesquisador não é aquele que encontra rapidamente uma resposta, mas aquele que sabe fazer as perguntas certas e documentar adequadamente as informações.`
});

/* ---------------- 8. ARQUIVOS ---------------- */
C({ id:'8.1', sec:8, nome:'O desafio dos arquivos', fundo:{ slot:'V09_arquivo', veu:.3, veuPasso:{1:.55} },
  html: `${kicker('O desafio')}
  <div class="abs" data-s="1" style="${P(110, 380, 1300)}"><div class="tit-xl">Abertura e organização</div><div class="tit-l ouro">dos arquivos</div>
  <div class="sub">Sabemos que existem. Localizar e obter é outra tarefa.</div></div>`,
  roteiro: `[[Outro grande desafio da ufologia brasileira]] é [[a abertura e a organização dos arquivos]]. Muitas vezes, sabemos da existência de documentos, relatórios, registros ou informações relacionadas com determinados episódios, mas localizar e obter esses materiais pode ser uma tarefa complexa.`
});

C({ id:'8.2', sec:8, nome:'Cinco obstáculos', fundo:{ slot:'V09_arquivo', veu:.78, veuPasso:{6:.88} },
  html: `
  <div class="abs" style="${P(110, 110, 1700)}"><div class="tit-m">Cinco obstáculos centrais</div></div>
  <div class="abs grade-pastas" data-c="6 recua">${OBST.map((o, i) => pasta(i, o[0], o[1], i + 1, 'obst')).join('')}</div>
  <div class="abs centro" data-s="6" data-a="zoom" style="${P(160, 410, 1600)}"><div class="tit-l">Não presumir que todo arquivo</div><div class="tit-l">contém o extraordinário.</div></div>
  <div class="abs centro trio menor" data-s="7" data-cascata style="${P(0, 640, 1920)}"><span>Identificar</span><span>Preservar</span><span>Contextualizar</span><span>Disponibilizar</span></div>
  <div class="abs centro" data-s="7" style="${P(0, 760, 1920)}"><div class="sub">sempre que legalmente possível — independentemente do resultado</div></div>`,
  roteiro: `[[Identifico cinco obstáculos principais.]]
[[O primeiro é a localização]]: precisamos descobrir quais órgãos possuem os documentos, quais fundos documentais devemos consultar e quais são as referências disponíveis.
[[O segundo é o acesso]]: precisamos conhecer os procedimentos de solicitação, as classificações documentais e os prazos de resposta.
[[O terceiro é a fragmentação]]: os documentos podem estar distribuídos por diferentes instituições, arquivos pessoais e publicações da imprensa.
[[O quarto é a preservação]]: documentos físicos, fotografias antigas, gravações e suportes digitais podem se deteriorar ou perder informações importantes.
[[O quinto é a transparência]]: precisamos de respostas fundamentadas, inclusive quando existe uma negativa de acesso ou uma restrição legal.
Quero reforçar que [[o nosso objetivo não é presumir]] que todos os arquivos contenham informações extraordinárias.
[[O nosso objetivo é garantir]] que os documentos sejam identificados, preservados, contextualizados e disponibilizados sempre que legalmente possível.
A transparência documental é importante independentemente do resultado que os documentos venham a apresentar.`
});

/* ---- 8.3 a 8.5: acervo da Aeronáutica (material do Alexandre; PDF BR DFANBSB ARX.719 / COMDABRA) ---- */
C({ id:'8.3', sec:8, nome:'O acervo da Aeronáutica', fundo:{ slot:'V09_arquivo', veu:.84 },
  html: `${kicker('Um exemplo concreto')}
  <div class="abs" style="${P(110, 210, 740)}"><div class="kick-ouro">Arquivo Nacional</div>
    <div class="tit-m">Fundo “Objeto Voador Não Identificado”</div>
    <div class="sub">Código BR DFANBSB ARX</div></div>
  <div class="abs nota-sian" style="${P(110, 450, 740)}"><b>SIAN</b> · Sistema de Informações do Arquivo Nacional<span>Procurar o documento original, não apenas reproduções em sites de terceiros.</span></div>
  <div class="abs doc-ficha" data-s="1" data-e="2" style="${P(110, 680, 740)}"><b>COMDABRA · 9 fev. 2001</b>
    <span>“Resumo Estatístico de Ocorrências de OVNI”</span><span class="peq">ARX.719 · 178 páginas · informação desclassificada</span></div>
  <div class="abs stat-bloco" data-s="2" style="${P(110, 660, 740)}"><b>133</b><span>ocorrências no Pará</span><i>cerca de 20% das 662 do país · Pernambuco: 11</i></div>
  <div class="abs doc-quadro capa" data-s="1" data-e="2" style="${P(900, 140, 920, 713)}">${midia('F_comdabra_capa', 'cobre')}</div>
  <div class="abs cred-doc" data-s="1" data-e="2" style="${P(900, 866, 920)}">Fonte: Arquivo Nacional · BR DFANBSB ARX.719 (COMDABRA) · capa</div>
  <div class="abs doc-quadro tabela" data-s="2" style="${P(880, 250, 960, 527)}">${midia('F_comdabra_estados', 'cobre')}
    <i class="dest-linha" style="left:.4%;top:85%;width:45%;height:6.2%"></i>
    <i class="dest-linha suave" style="left:54%;top:16.5%;width:44%;height:6.4%"></i></div>
  <div class="abs cred-doc" data-s="2" style="${P(880, 790, 960)}">Fonte: Arquivo Nacional · BR DFANBSB ARX.719 (COMDABRA) · p. 6, recorte das tabelas</div>
  <div class="abs caixa-frase" data-s="3" style="${P(110, 930, 1700)}"><b>Registros</b> reunidos pelo COMDABRA <i>≠</i> casos confirmados</div>`,
  roteiro: `[[Um exemplo concreto está no Arquivo Nacional]], que guarda o fundo documental sobre fenômenos aéreos não identificados, sob o código BR DFANBSB ARX. Os documentos originais podem ser consultados no Sistema de Informações do Arquivo Nacional, o SIAN, e é lá que devemos procurar o original, e não apenas reproduções em sites de terceiros.
[[Um dos documentos mais relevantes é o Resumo Estatístico do COMDABRA]], produzido pela Aeronáutica em 9 de fevereiro de 2001 e hoje desclassificado. Ele reúne 662 ocorrências registradas no Brasil.
[[Nesse levantamento, o Pará aparece em primeiro lugar]], com 133 ocorrências, cerca de 20% do total. Pernambuco aparece com 11.
[[Mas são registros, não casos confirmados]]: o próprio documento informa que esses casos não foram submetidos a pesquisa científica.`
});

C({ id:'8.4', sec:8, nome:'Pernambuco nos registros oficiais', fundo:{ slot:'V09_arquivo', veu:.86 },
  html: `${kicker('Pernambuco · registros oficiais')}
  <div class="abs stat-bloco" style="${P(110, 190, 800)}"><b>11</b><span>ocorrências no COMDABRA</span><i>1,66% do total nacional · levantamento de 2001</i></div>
  <div class="abs stat-bloco" data-s="1" style="${P(1010, 190, 800)}"><b>18</b><span>registros no catálogo independente</span><i>fundo BR DFANBSB ARX · de 1971 a 2024</i></div>
  <div class="abs caixa-frase" data-s="2" style="${P(110, 510, 1700)}"><b>Contagens diferentes:</b> 18 registros <i>≠</i> 18 avistamentos confirmados pela FAB</div>
  ${[['ARX.0.0.132', '1971', 'Recife e Olinda', 'Telegramas, recortes de jornais e cópia do Livro do Oficial do Dia'],
     ['ARX.0.0.272', '4 jun. 1989', 'Recife', 'Luz azul relatada por um piloto, registrada no controle de área e enviada à defesa aeroespacial'],
     ['ARX.0.0.525', '1997 / 1998', 'Recife', 'Questionário padronizado do COMDABRA para registrar ocorrências']]
    .map((d, i) => `<div class="abs dossie" data-s="${i + 3}" style="${P(110 + i * 590, 650, 540, 360)}"><b>${d[0]}</b><div class="d-ano">${d[1]}</div><div class="d-loc">${d[2]}</div><div class="d-txt">${d[3]}</div></div>`).join('')}
  <div class="abs cred-doc" data-s="3" style="${P(110, 1024, 1700)};text-align:left">Descrição dos dossiês: segundo o catálogo independente · a conferir nos documentos originais, no SIAN</div>`,
  roteiro: `[[Em Pernambuco, o COMDABRA registra 11 ocorrências]], cerca de 1,66% do total nacional.
[[Um levantamento independente do mesmo fundo identificou 18 registros]] associados ao estado, entre 1971 e 2024.
[[Mas são contagens diferentes]]: os 18 registros não são 18 avistamentos confirmados pela FAB, porque alguns itens podem ser documentos administrativos ou complementares de uma mesma ocorrência.
[[O primeiro dossiê de destaque é de 1971]], segundo o catálogo independente, em Recife e Olinda, com telegramas, recortes de jornais e uma cópia do Livro do Oficial do Dia, reunindo relatos de objetos luminosos.
[[O segundo é de 4 de junho de 1989, em Recife]]: um piloto comunicou a observação de uma luz azul móvel, que acompanhava o sentido de deslocamento da aeronave. O relato foi registrado no Livro de Ocorrências do Centro de Controle de Área de Recife e formalizado pelo Serviço Regional de Proteção ao Voo. Em 8 de junho, foi encaminhado ao Núcleo do Comando de Defesa Aeroespacial Brasileiro. Isso não significa que o objeto tenha sido identificado como extraterrestre, mas mostra que a ocorrência foi formalmente registrada e comunicada no âmbito militar.
[[O terceiro, de 1997 ou 1998, também em Recife]], é um questionário padronizado do COMDABRA, com data, horário, localização, duração, formato, trajetória, condições meteorológicas, existência de fotos ou filmagens e a qualificação dos observadores. A data provável é 1997, embora esteja catalogado sob 1998. Esses detalhes vêm do catálogo independente e precisam ser conferidos nos documentos originais, no SIAN.`
});

C({ id:'8.5', sec:8, nome:'Outras fontes militares', fundo:{ slot:'V09_arquivo', veu:.86 },
  html: `${kicker('Outras fontes militares')}
  <div class="abs" style="${P(110, 170, 1700)}"><div class="tit-m">Além da Aeronáutica</div></div>
  <div class="abs dossie fonte" data-s="1" style="${P(110, 340, 830, 400)}"><b>Marinha do Brasil</b><div class="d-loc">Diretoria do Patrimônio Histórico e Documentação da Marinha</div><div class="d-txt">DPHDM · Rio de Janeiro<br>arquivo@dphdm.mar.mil.br</div></div>
  <div class="abs dossie fonte" data-s="2" style="${P(980, 340, 830, 400)}"><b>Exército Brasileiro</b><div class="d-loc">Sem relatórios históricos de casos</div><div class="d-txt">Segundo o Ministério da Defesa, por causa das antigas regras de destruição de documentos sigilosos</div></div>
  <div class="abs centro frase-ouro" data-s="3" style="${P(0, 850, 1920)}">Uma resposta negativa também precisa ser registrada.</div>`,
  roteiro: `[[Além da Aeronáutica]], outras instituições militares podem contribuir para a pesquisa histórica.
[[A Marinha do Brasil]] tem, segundo o Ministério da Defesa, a Diretoria do Patrimônio Histórico e Documentação da Marinha, no Rio de Janeiro, como instituição para consulta aos arquivos.
[[Já o Exército Brasileiro]], segundo o Ministério da Defesa, não possui relatórios históricos de casos disponíveis, em razão das antigas regras de destruição de documentos sigilosos.
[[Mesmo uma resposta negativa]] precisa ser registrada e documentada.`
});

/* ---------------- 9. TRANSPARÊNCIA ---------------- */
C({ id:'9.1', sec:9, nome:'Uma estratégia prática', fundo:{ slot:'V09_arquivo', veu:.85 },
  html: `
  <div class="abs grade-pastas apagadas">${OBST.map((o, i) => pasta(i, o[0], '', null, 'obst')).join('')}</div>
  <div class="abs centro" data-a="zoom" data-s="0" style="${P(160, 760, 1600)}"><div class="kick-ouro">Diante desses obstáculos</div><div class="tit-l">uma estratégia prática</div></div>`,
  roteiro: `[[Diante desses obstáculos]], precisamos desenvolver uma estratégia prática.`
});

C({ id:'9.2', sec:9, nome:'Cinco passos', fundo:{ slot:'V09_arquivo', veu:.85 },
  html: `
  <div class="abs" style="${P(110, 110, 1700)}"><div class="tit-m">Caminhos para a transparência</div></div>
  <div class="abs grade-pastas" data-c="5 recua">${PASSOS.map((p, i) => `<div class="vira" data-c="${i} virou">${pasta(i, OBST[i][0], '', null, 'obst apagada')}${pasta(i, p[0], p[1], null, 'passo')}</div>`).join('')}</div>
  <div class="abs tres-col" data-s="5" data-e="6" data-cascata style="${P(160, 400, 1600)}">
    <div><b>Encontrado</b>o que de fato se obteve</div><div><b>Limitações</b>o que a documentação não diz</div><div><b>Hipóteses</b>o que ainda é interpretação</div></div>
  <div class="abs centro" data-s="6" data-e="7" style="${P(160, 410, 1600)}"><div class="tit-xl ouro">Cooperação</div>
    <div class="sub">pesquisadores · grupos de investigação · instituições · comunidades</div></div>
  <div class="abs citacao menor" data-s="7" style="${P(260, 360, 1400)}"><span class="aspa">“</span>Não basta conseguir um documento. É preciso saber <em>de onde veio</em>, <em>em que contexto</em> foi produzido e <em>o que realmente permite concluir</em>.</div>`,
  roteiro: `[[O primeiro passo é formular pedidos de acesso à informação]] de maneira objetiva. É importante indicar o período pesquisado, o órgão responsável e o tipo de material que procuramos.
[[O segundo passo é solicitar um número de protocolo]] e acompanhar os prazos de resposta.
[[O terceiro é criar uma base de dados organizada]], contendo a origem, a data, a autoria, a situação de acesso e a referência de cada documento.
[[O quarto é preservar cópias digitais]] e registrar a cadeia de custódia dos materiais recebidos.
[[E o quinto é compartilhar os resultados com responsabilidade.]]
[[Precisamos apresentar o que foi efetivamente encontrado]], quais são as limitações da documentação e quais interpretações permanecem no campo das hipóteses.
Acredito que a pesquisa ufológica brasileira pode avançar muito através de [[uma maior cooperação]] entre pesquisadores, grupos de investigação, instituições e pessoas interessadas na preservação da memória histórica.
[[Não basta conseguir um documento.]] É necessário saber de onde veio, em que contexto foi produzido e o que realmente permite concluir.`
});

/* ---------------- 10. CONCLUSÃO ---------------- */
C({ id:'10.1', sec:10, nome:'Três palavras', fundo:'estrelas',
  html: `<div class="abs centro" style="${P(0, 120, 1920)}"><div class="kick-ouro">Para concluir</div><div class="tit-m">Três palavras</div></div>${triade(0)}`,
  roteiro: `[[Gostaria de concluir]] retomando três palavras que considero fundamentais para o futuro da pesquisa ufológica brasileira.`
});
[['10.2','Memória',{ slot:'V01_memoria_pessoa', veu:.7 },'Respeitar os testemunhos · valorizar as pessoas · preservar as histórias das comunidades',
  `[[A primeira é memória.]] Precisamos respeitar os testemunhos, valorizar as pessoas que vivenciaram os acontecimentos e preservar as histórias que fazem parte da memória das comunidades.`],
 ['10.3','Documento',{ slot:'V09_arquivo', veu:.72 },'Fontes verificáveis, devidamente preservadas e contextualizadas',
  `[[A segunda é documento.]] Precisamos de fontes verificáveis, devidamente preservadas e contextualizadas.`],
 ['10.4','Transparência',{ slot:'V10_transparencia', veu:.6 },'Acesso à informação · preservação dos arquivos · debate público responsável',
  `[[E a terceira é transparência.]] Precisamos defender o acesso à informação, a preservação dos arquivos e um debate público responsável.`]
].forEach(([id, nome, fundo, linha, fala], i) => C({ id, sec:10, nome, fundo,
  html: `${triade(i + 1)}<div class="abs centro" data-s="0" style="${P(160, 760, 1600)}"><div class="sub claro">${linha}</div></div>`, roteiro: fala }));

/* ---------------- 11. ENCERRAMENTO ---------------- */
C({ id:'11.1', sec:11, nome:'Trajetória', fundo:'estrelas',
  html: `
  <div class="abs bio" style="${P(260, 170, 1400, 740)}">
    <div class="bio-foto">${midia('F_alexandre', 'cobre')}</div>
    <div class="bio-txt"><div class="kick-ouro">Palestrante</div><div class="tit-l">Alexandre Lauzid</div>
      <ul data-s="0" data-cascata><li>Pesquisador de Fenômenos Anômalos Não Identificados (FANI/UAP) desde a década de 1970</li>
      <li>Presidente da Braufonet — Rede Brasileira de Ufologia</li><li>Membro da Comissão Brasileira de Ufólogos — CBU</li>
      <li>Organizador de mais de 15 eventos dedicados à ufologia</li></ul></div></div>`,
  roteiro: `[[Para finalizar, gostaria de deixar registrado um pouco da minha trajetória.]]
Sou pesquisador de Fenômenos Anômalos Não Identificados (FANI/UAP) desde a década de 1970.
Sou presidente da Rede Brasileira de Ufologia, a Braufonet, membro da Comissão Brasileira de Ufólogos – CBU e organizador de mais de 15 eventos dedicados à ufologia.
Ao longo dessa trajetória, tenho procurado incentivar a pesquisa, a troca de informações e a valorização da história ufológica brasileira.
Acredito que o futuro da ufologia depende da nossa capacidade de trabalhar com seriedade, responsabilidade e espírito de colaboração.`
});

C({ id:'11.2', sec:11, nome:'Mensagem final', fundo:'mapa',
  mapa: s => ({ vista:'nne', rect:[60,80,1100,920], regiao:NNE, apagar:true, pinos:'todos', acesos:true, info:[1160,880] }),
  html: `
  <div class="abs" style="${P(1160, 260, 680)}"><div class="tit-m">O Norte e o Nordeste não são apenas cenários de relatos.</div>
    <div class="sub">São territórios fundamentais para documentar, investigar e compreender os fenômenos aéreos anômalos no Brasil.</div></div>
  <div class="abs trio-vert" data-s="1" data-cascata style="${P(1160, 640, 680)}"><span>Investigar mais</span><span>Documentar melhor</span><span>Preservar</span></div>`,
  roteiro: `[[O Norte e o Nordeste não são apenas cenários de relatos ufológicos.]] São territórios fundamentais para documentar, investigar e compreender a história dos fenômenos aéreos anômalos no Brasil.
Acredito que existe um trabalho importante a realizar e que esse trabalho depende da colaboração de todos nós.
[[Precisamos investigar mais, documentar melhor]] e preservar aquilo que hoje ainda está disperso ou corre o risco de desaparecer.`
});

C({ id:'11.3', sec:11, nome:'Muito obrigado', fundo:'estrelas',
  html: `
  <div class="abs centro" style="${P(0, 30, 1920)}"><div class="tit-xxl">Muito obrigado</div></div>
  <div class="abs bio-mini" style="${P(280, 205, 1360)}">
    <div class="bio-foto">${midia('F_alexandre', 'cobre')}</div>
    <div><div class="tit-m">Alexandre Lauzid</div><div class="sub">Presidente da Braufonet<br>Membro da CBU</div><div class="contato"><svg class="ico-ig" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg><span>${window.CONTATO || ''}</span></div></div>
    <div class="qr-col"><svg class="ico-wa" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><g transform="translate(6.6 6.6) scale(.45)"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></g></svg><div class="qr">${midia('F_contato_qr', 'contem')}</div></div></div>
  <div class="abs logos" style="${P(0, 800, 1920)}"><img src="assets/logo_cbu.png" alt="CBU"><div class="logo-brf">${midia('F_logo_braufonet', 'contem')}</div></div>`,
  roteiro: `[[Muito obrigado a todos!]]`
});

/* ---------------- passos lineares (cliques) ---------------- */
const MARCA = /\[\[(.+?)\]\]/g;
const PASSOS_LIN = [];
CENAS.forEach((c, ci) => {
  c.marcas = [...c.roteiro.matchAll(MARCA)].map(m => m[1]);
  c.nPassos = c.marcas.length;
  c.inicio = PASSOS_LIN.length;
  for (let s = 0; s < c.nPassos; s++) PASSOS_LIN.push({ c: ci, s, txt: c.marcas[s] });
});

const SECOES = { 1:'Abertura', 2:'Contexto', 3:'Mapa do Brasil', 4:'Operação Prato', 5:'Amostra e mapa dos casos', 6:'Pesquisa de campo', 7:'Método', 8:'Arquivos', 9:'Transparência', 10:'Conclusão', 11:'Encerramento' };

window.APRES = { CENAS, PASSOS: PASSOS_LIN, SECOES, CASOS, ESTAGIOS, NORTE, NORDESTE, UFNOME };
})();

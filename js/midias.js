/* =====================================================================
   LISTA DE MÍDIAS
   ---------------------------------------------------------------------
   Coloque cada arquivo na pasta "midia" com o NOME exato do slot.
   Extensões aceitas: .mp4 .webm (vídeo) | .jpg .jpeg .png .webp (foto)
   Ex.: midia/V04_colares_1977.mp4   ou   midia/C10_olinda.mp4

   Qualquer slot aceita vários arquivos numerados (_01, _02...). Nos casos, cada
   vídeo numerado vira um clique a mais (painel → tela cheia → próximo).
   Slots com "varias: true" aceitam várias fotos numeradas:
        midia/F_prato_docs_01.jpg, midia/F_prato_docs_02.jpg ...

   Enquanto o arquivo não existir, a apresentação mostra um MOCK
   (painel com a descrição). Basta colocar o arquivo e recarregar.

   ia: true   -> vídeo gerado por IA: sem som + selo "ilustração"
   ia: false  -> registro real: toca com som (quando for vídeo)
   Se um caso não tiver mídia real e você gerar no Veo, troque ia para true.
   credito: texto pequeno que aparece no canto da mídia real.
   ===================================================================== */

window.MIDIAS = {
  /* ---------- Vídeos Veo (fundos, sempre sem som) ---------- */
  V01_memoria_pessoa:   { ia: true, desc: 'Pessoa idosa numa varanda simples à noite, no interior, contando uma lembrança. Câmera parada.' },
  V01b_memoria_luzes:   { ia: true, desc: 'A "memória": luzes no céu sobre um rio à noite. Entra dentro da nuvem acima da cabeça.' },
  V02_paisagem_nne:     { ia: true, desc: 'Drone lento ao entardecer: rio amazônico e sertão nordestino.' },
  V03_mesa_investigador:{ ia: true, desc: 'Mesa do investigador vista de cima: mapa, caderno, gravador, lanterna, fotos antigas.' },
  V04_colares_1977:     { ia: true, desc: 'Vila ribeirinha de Colares à noite, anos 1970, barcos, luz sobre a baía.' },
  V05_equipe_campo:     { ia: true, desc: 'Equipe à noite com lanternas de cabeça numa trilha (pode ser vídeo real da Braufonet).' },
  V06_documentar:       { ia: true, desc: 'Mãos anotando num caderno de campo, gravador ligado, lanterna.' },
  V07_ceu_telescopio:   { ia: true, desc: 'Céu noturno estrelado com um telescópio em primeiro plano.' },
  V08_preservar:        { ia: true, desc: 'Caixas de arquivo etiquetadas, digitalização e backup.' },
  V09_arquivo:          { ia: true, desc: 'Arquivo antigo: prateleiras, caixas, poeira num feixe de luz, câmera avançando devagar.' },
  V10_transparencia:    { ia: true, desc: 'Amanhecer sobre rio ou sertão: a luz entrando, abrindo a paisagem.' },

  /* ---------- Fotos e documentos reais ---------- */
  F_prato_docs:      { ia: false, varias: true, desc: 'Documentos e fotos reais da Operação Prato (várias: _01, _02...). A _01 é usada como "documento em destaque".', credito: 'Arquivo: Operação Prato' },
  F_campo_colares:   { ia: false, varias: true, desc: 'Fotos da equipe Braufonet em Colares (2024).', credito: 'Foto: Braufonet' },
  F_campo_catimbau:  { ia: false, varias: true, desc: 'Fotos da equipe Braufonet no Vale do Catimbau (2024/2026).', credito: 'Foto: Braufonet' },
  F_campo_chapada:   { ia: false, varias: true, desc: 'Fotos da equipe Braufonet em Igatu, Chapada Diamantina (2025).', credito: 'Foto: Braufonet' },
  F_alexandre:       { ia: false, desc: 'Foto do Alexandre Lauzid (retrato, de preferência fundo neutro).' },
  F_logo_braufonet:  { ia: false, desc: 'Logo da Braufonet (PNG com fundo transparente).' },
  F_contato_qr:      { ia: false, desc: 'QR code ou imagem de contato (Instagram/site).' },

  /* ---------- Casos (vídeo ou foto de cada caso) ---------- */
  C01_operacao_prato:  { ia: false, desc: 'Operação Prato — montagem de divulgação (envelope, relatório e foto da vítima).', credito: 'Montagem de divulgação: Curta e Curioso' },
  C02_newton_visita:   { ia: false, desc: 'Foto da visita da Braufonet a Newton Cardoso, Colares 2024.', credito: 'Foto: Braufonet' },
  C02_newton_colares:  { ia: false, desc: 'Newton Cardoso, Colares 2024 — vídeo com as marcas no pescoço.', credito: 'Braufonet' },
  C03_barras:          { ia: false, desc: 'Luzes de Barras (PI) 2025.', credito: '' },
  C04_quixada:         { ia: false, desc: 'Caso Luís Barroso, Quixadá 1976.', credito: '' },
  C05_guarabira:       { ia: false, desc: 'Onda de Guarabira 1995–1997.', credito: '' },
  C06_garanhuns:       { ia: false, desc: 'Caso Antônio Pau Ferro, Garanhuns 1965.', credito: '' },
  C07_catimbau_2024:   { ia: false, desc: 'Vale do Catimbau (Morro do Pititi), 03/11/2024 — vídeo de Kilma Barros, pesquisa e edição de Adri Castro. Telas de texto com fundo preto removidas; contém trecho em câmera lenta ×0,25.', credito: 'Vídeo: Kilma Barros · edição: Adri Castro · trecho em câmera lenta ×0,25' },
  C08_arcoverde_01:    { ia: false, desc: 'Filmagem de UAP — Marlon Tenório, Arcoverde 2026 (vídeo 1). Reproduzido a 80% da velocidade (voz e imagem), para a fala soar mais natural.', credito: 'Vídeo: Marlon Tenório · reproduzido a 80% da velocidade' },
  C08_arcoverde_02:    { ia: false, desc: 'Filmagem de UAP — Marlon Tenório, Arcoverde 2026 (vídeo 2). Reproduzido a 80% da velocidade (voz e imagem), para a fala soar mais natural.', credito: 'Vídeo: Marlon Tenório · reproduzido a 80% da velocidade' },
  C09_catimbau_2026:   { ia: false, desc: 'Pesquisa de campo no Vale do Catimbau, out. 2026.', credito: 'Braufonet' },
  C10_olinda_01:      { ia: false, desc: 'Filmagem em Olinda, 26/10/2026 19h43 — Water Veríssimo* (vídeo 1).', credito: 'Vídeo: Water Veríssimo* · *membro da Braufonet' },
  C10_olinda_02:      { ia: false, desc: 'Filmagem em Olinda, 26/10/2026 19h43 — Water Veríssimo* (vídeo 2).', credito: 'Vídeo: Water Veríssimo* · *membro da Braufonet' },
  C11_maceio:          { ia: false, desc: 'UAPs em Maceió, 1957 — sem imagem/vídeo; usa a matéria da Gazeta (C11_maceio_materia.webp).', credito: '' },
  C12_feira:           { ia: false, desc: 'Queda de objeto — Beto Lima, Feira de Santana 1995.', credito: '' },
  C13_igatu:           { ia: false, desc: 'Investigação em Igatu, Chapada Diamantina 2025 — Braufonet.', credito: 'Braufonet' }
};

/* Texto de contato que aparece na tela final */
window.CONTATO = 'braufonet  ·  @braufonet  (a confirmar)';

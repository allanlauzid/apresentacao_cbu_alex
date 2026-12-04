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
  F_prato_docs:      { ia: false, varias: true, rever: true, desc: 'Operação Prato: _01 Registro nº 067 (foto de 10/12/1977, ARX.0.0.184 p.77, Arquivo Nacional); _02 Relatório nº 01 (25/11/1977, Revista UFO); _03 foto atual do Campo do Luzío, Colares (Hélio Aniceto). A _01 é o "documento em destaque".', credito: 'Docs.: I COMAR / Arquivo Nacional e Revista UFO · foto do local: Hélio Aniceto, CC BY-SA 4.0' },
  F_campo_colares:   { ia: false, varias: true, desc: 'Fotos da equipe Braufonet em Colares (2024). Atual: foto da visita a Newton Cardoso.', credito: 'Foto: Braufonet' },
  F_campo_catimbau:  { ia: false, varias: true, desc: 'Fotos da equipe Braufonet no Vale do Catimbau (2024/2026).', credito: 'Foto: Braufonet' },
  F_campo_guarabira_estatua: { ia: false, desc: 'Guarabira (PB) — estátua e vista da cidade. Confirmar crédito.', credito: '' },
  F_campo_igatu_vila: { ia: false, desc: 'Igatu, Chapada Diamantina — vista aérea da vila. Confirmar crédito.', credito: '' },
  F_campo_chapada:   { ia: false, desc: 'Parque Nacional da Chapada Diamantina (BA) — paisagem (foto de Rafael Cristo Watanabe). Confirmar licença/crédito.', credito: 'Foto: Rafael Cristo Watanabe' },
  F_chapada_2:       { ia: false, desc: 'Equipe Braufonet na Chapada Diamantina — retrato à noite.', credito: 'Foto: Braufonet' },
  F_chapada_3:       { ia: false, desc: 'Equipe Braufonet na Chapada Diamantina — grupo à noite.', credito: 'Foto: Braufonet' },
  F_chapada_4:       { ia: false, desc: 'Equipe Braufonet na Chapada Diamantina — gruta/abrigo de pedra.', credito: 'Foto: Braufonet' },
  C13_chapada_video: { ia: false, desc: 'Chapada Diamantina — vídeo de campo da equipe (WhatsApp, 03/12/2026), ~68 s.', credito: '' },
  C13_chapada_video_02: { ia: false, desc: 'Chapada Diamantina, 18/09/2025 — vídeo de campo (20250918_175119.mp4), ~83 s.', credito: '' },
  F_alexandre:       { ia: false, desc: 'Foto do Alexandre Lauzid (retrato, de preferência fundo neutro).' },
  F_logo_braufonet:  { ia: false, desc: 'Logo da Braufonet (PNG com fundo transparente).' },
  F_contato_qr:      { ia: false, desc: 'QR code ou imagem de contato (Instagram/site).' },

  /* ---------- Imagens dos 5 quadros do slide "Cinco referências" (só desse slide; os casos usam as suas próprias) ---------- */
  T_ref_colares:     { ia: false, desc: 'Colares (PA) — vista aérea da cidade.', credito: '' },
  T_ref_quixada:     { ia: false, desc: 'Quixadá (CE) — Lago dos Monólitos, com vista da Pedra do Cruzeiro.', credito: '' },
  T_ref_guarabira:   { ia: false, desc: 'Guarabira (PB) — vista da cidade e do Memorial Frei Damião.', credito: '' },
  T_ref_feira:       { ia: false, desc: 'Feira de Santana (BA) — vista aérea da Catedral Metropolitana de Sant\'Ana.', credito: '' },
  T_ref_olinda:      { ia: false, desc: 'Olinda (PE) — orla.', credito: '' },

  /* ---------- Casos (vídeo ou foto de cada caso) ---------- */
  C01_operacao_prato:  { ia: false, desc: 'Operação Prato — montagem de divulgação (envelope, relatório e foto da vítima).', credito: 'Montagem de divulgação: Curta e Curioso' },
  C02_newton_visita:   { ia: false, desc: 'Retrato de Newton Cardoso, Colares (newton-cardoso.webp; origem a confirmar).', credito: '' },
  C02_newton_colares:  { ia: false, desc: 'Newton Cardoso, Colares 2024 — vídeo com as marcas no pescoço.', credito: 'Braufonet' },
  C03_barras:          { ia: false, desc: 'Luzes de Barras (PI) — reportagem de TV (Jornal do Piauí) sobre os relatos; vídeo reportagem_barra.mp4. Mostra "SUSPEITA DE OVNIS NO PIAUÍ" escrito na tela.', credito: '' },
  C04_quixada:         { ia: false, rever: true, desc: 'Caso Luís Barroso, Quixadá 1976 — foto do local (Pedra da Galinha Choca).', credito: 'Foto do local: Wikimedia Commons · domínio público' },
  F_campo_guarabira:   { ia: false, desc: 'Vista da cidade de Guarabira (PB) do alto.', credito: 'Foto: Braufonet' },
  F_guarabira_1:       { ia: false, desc: 'Equipe Braufonet em Guarabira (PB), no alto, com a cidade ao fundo.', credito: 'Foto: Braufonet' },
  F_guarabira_2:       { ia: false, desc: 'Equipe Braufonet em Guarabira (PB), com moradora e criança.', credito: 'Foto: Braufonet' },
  C08_arcoverde_02:    { ia: false, desc: 'Cruzeiro Novo, Arcoverde, 04/04/2025 18h30 — foto de longa exposição (15 s, ISO 1800, Moto Edge 60). Arquivo pequeno (293×322).', credito: '' },
  C08_arcoverde_03:    { ia: false, desc: 'Cruzeiro Novo, Arcoverde, 04/04/2025 19h — foto de longa exposição (15 s, ISO 1800, Moto Edge 60). Arquivo pequeno (576×508).', credito: '' },
  C05_guarabira:       { ia: false, rever: true, desc: 'Onda de Guarabira 1995–1997 — reportagem de TV (vídeo reportagem_guarabira.mp4).', credito: '' },
  C06_garanhuns:       { ia: false, desc: 'Caso Antônio Pau Ferro, Garanhuns 1965.', credito: '' },
  C04_quixada_02:      { ia: false, rever: true, desc: 'Caso Luís Barroso, Quixadá 1976 — foto relacionada ao caso (origem e crédito a confirmar).', credito: '' },
  C06_garanhuns_01:    { ia: false, desc: 'Antônio Pau Ferro mostra o tamanho dos tripulantes que encontrou em sua plantação.', credito: '' },
  C06_garanhuns_02:    { ia: false, desc: 'Antônio Pau Ferro mostra o tomate colhido pelos estranhos seres.', credito: '' },
  C06_garanhuns_03:    { ia: false, rever: true, desc: 'Recorte de jornal da época: "Discos voadores observam plantações agrícolas na localidade de Freixeira" (jornal e data a confirmar).', credito: '' },
  C07_catimbau_2024:   { ia: false, desc: 'Vale do Catimbau (Morro do Pititi), 03/11/2024 — vídeo de Kilma Barros, pesquisa e edição de Adri Castro. Telas de texto com fundo preto removidas; contém trecho em câmera lenta ×0,25.', credito: 'Vídeo: Kilma Barros · edição: Adri Castro · trecho em câmera lenta ×0,25' },
  C08_arcoverde_01:    { ia: false, desc: 'Filmagem de UAP — Marlon Tenório, Arcoverde 2026 (vídeo 1, quadro inteiro na vertical, com os prédios; marca @ apagada).', credito: 'Vídeo: Marlon Tenório' },
  C09_catimbau_2026:   { ia: false, desc: 'Pesquisa de campo no Vale do Catimbau, out. 2026.', credito: 'Braufonet' },
  C09_catimbau_2026_01: { ia: false, desc: 'Vale do Catimbau, out. 2026 — foto da marca na pele com luz normal.', credito: '' },
  C09_catimbau_2026_02: { ia: false, desc: 'Vale do Catimbau, out. 2026 — vídeo com luz normal (8 s), com zoom e seta no ponto de interesse.', credito: '' },
  C09_catimbau_2026_03: { ia: false, desc: 'Vale do Catimbau, out. 2026 — a mesma região sob luz ultravioleta (foto).', credito: '' },
  C09_catimbau_2026_04: { ia: false, desc: 'Vale do Catimbau, out. 2026 — vídeo 1 com luz ultravioleta (38 s), com zoom e seta.', credito: '' },
  C09_catimbau_2026_05_quadro: { ia: false, desc: 'Vale do Catimbau, out. 2026 — quadro do vídeo 2 com luz ultravioleta.', credito: '' },
  C09_catimbau_2026_05: { ia: false, desc: 'Vale do Catimbau, out. 2026 — vídeo 2 com luz ultravioleta (70 s), com zoom e seta.', credito: '' },
  C10_olinda_01:      { ia: false, desc: 'Filmagem em Olinda, 26/10/2026 19h43 — Water Veríssimo* (vídeo 1).', credito: 'Vídeo: Water Veríssimo* · *membro da Braufonet' },
  C10_olinda_02:      { ia: false, desc: 'Filmagem em Olinda, 26/10/2026 19h43 — Water Veríssimo* (vídeo 2).', credito: 'Vídeo: Water Veríssimo* · *membro da Braufonet' },
  C11_maceio:          { ia: false, desc: 'UAPs em Maceió, 1957 — sem imagem/vídeo; usa a matéria da Gazeta (C11_maceio_materia.webp).', credito: '' },
  C12_feira:           { ia: false, desc: 'Feira de Santana, 1995 — sem imagem/vídeo; usa a matéria do g1 (C12_feira_materia.webp).', credito: '' },
  F_comdabra_capa:    { ia: false, desc: 'COMDABRA — Resumo Estatístico de Ocorrências de OVNI, 9/02/2001 (capa, p. 1 de 178).', credito: 'Fonte: Arquivo Nacional · BR DFANBSB ARX.719 (COMDABRA)' },
  F_comdabra_estados: { ia: false, desc: 'COMDABRA — ocorrências por estado da federação (ARX.719, p. 6; recorte das tabelas).', credito: 'Fonte: Arquivo Nacional · BR DFANBSB ARX.719 (COMDABRA)' },
  C13_igatu:           { ia: false, desc: 'Investigação em Igatu, Chapada Diamantina 2025 — Braufonet.', credito: 'Braufonet' },
  C13_igatu_capa:    { ia: false, desc: 'Igatu — quadro do segundo vídeo, pessoa entrevistada.', credito: 'Imagem: Globoplay' },
  C13_igatu_02:        { ia: false, desc: 'Igatu, Chapada Diamantina — vídeo (igatu_.mp4), ~59 s; pessoa falando à câmera. Confirmar quem é e o crédito.', credito: 'Vídeo: Globoplay' },
  C13_chiquinho:       { ia: false, desc: 'Igatu — entrevista com o guia Chiquinho (Raimundo), versão resumida de 1 min.', credito: 'Vídeo: Braufonet' },
};

/* Texto de contato que aparece na tela final */
/* Pontinho vazado (∘) nos conteúdos que vieram da pesquisa do ChatGPT (dossiê): passar o mouse mostra "Alexandre Lauzid, revisar".
   Depois que o Alexandre revisar tudo, troque para false e todos os pontos somem de uma vez. */
window.MARCAR_DOSSIE = true;

window.CONTATO = '@braufonet';

'use strict';
/*
  Tabelas de referência do dimensionador.

  ATENÇÃO: os valores abaixo são indicativos. Confirme sempre no catálogo vigente
  do fabricante e nas normas (ABNT NBR 5410, IEC 60947) antes de especificar ou comprar.
  Para trocar de fabricante, atualizar modelos ou links, edite apenas este arquivo.
*/
const DADOS = {
  premissas: {
    // Folga sobre a corrente de partida para o disparo magnético não atuar na partida
    // (cobre a assimetria do primeiro semiciclo).
    margemAssimetria: 1.2,
    // NBR 5410, Tabela 47: seção mínima de condutor de cobre em circuitos de força.
    secaoMinima: 2.5,
  },

  // NBR 5410, Tabela 36: cobre, isolação PVC 70 °C, 3 condutores carregados, 30 °C ambiente.
  // Capacidade de condução (A) por método de instalação.
  cabos: [
    { s: 1.5, B1: 15.5, C: 17.5 },
    { s: 2.5, B1: 21, C: 24 },
    { s: 4, B1: 28, C: 32 },
    { s: 6, B1: 36, C: 41 },
    { s: 10, B1: 50, C: 57 },
    { s: 16, B1: 68, C: 76 },
    { s: 25, B1: 89, C: 101 },
    { s: 35, B1: 111, C: 125 },
    { s: 50, B1: 134, C: 151 },
    { s: 70, B1: 171, C: 192 },
    { s: 95, B1: 207, C: 232 },
    { s: 120, B1: 239, C: 269 },
    { s: 150, B1: 272, C: 309 },
    { s: 185, B1: 310, C: 353 },
    { s: 240, B1: 364, C: 415 },
    { s: 300, B1: 419, C: 477 },
  ],

  metodos: {
    B1: 'B1: condutores isolados em eletroduto',
    C: 'C: cabos sobre parede ou bandeja não perfurada',
  },

  disjuntores: {
    // Minidisjuntores tripolares (correntes nominais comerciais, A).
    mini: [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63],
    // Faixa de disparo magnético, em múltiplos da corrente nominal (IEC 60898).
    // Curva B não entra: não é indicada para partida de motores.
    curvas: {
      C: { min: 5, max: 10 },
      D: { min: 10, max: 20 },
    },
    // Disjuntores de caixa moldada (A), com disparo magnético regulável até magMax × In.
    caixaMoldada: [80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800],
    magMax: 10,
  },

  // Faixas de ajuste de relés de sobrecarga térmicos (A).
  rele: {
    classe: 10,
    faixas: [
      [0.1, 0.16], [0.16, 0.25], [0.25, 0.4], [0.4, 0.63], [0.63, 1], [1, 1.6],
      [1.6, 2.5], [2.5, 4], [4, 6.3], [6.3, 10], [10, 16], [16, 25], [25, 40],
      [40, 63], [63, 100], [100, 160], [160, 250], [250, 400], [400, 630],
    ],
    // Família indicativa pela corrente máxima da faixa.
    familias: [
      { ate: 25, nome: 'RW27' },
      { ate: 63, nome: 'RW67' },
      { ate: 112, nome: 'RW117' },
      { ate: 316, nome: 'RW317' },
    ],
  },

  // Contatores tripolares: corrente nominal em AC-3 (380 a 440 V).
  contatores: [
    { modelo: 'CWM9', ie: 9 },
    { modelo: 'CWM12', ie: 12 },
    { modelo: 'CWM18', ie: 18 },
    { modelo: 'CWM25', ie: 25 },
    { modelo: 'CWM32', ie: 32 },
    { modelo: 'CWM40', ie: 40 },
    { modelo: 'CWM50', ie: 50 },
    { modelo: 'CWM65', ie: 65 },
    { modelo: 'CWM80', ie: 80 },
    { modelo: 'CWM105', ie: 105 },
    { modelo: 'CWM150', ie: 150 },
    { modelo: 'CWM180', ie: 180 },
    { modelo: 'CWM250', ie: 250 },
    { modelo: 'CWM300', ie: 300 },
  ],

  links: {
    fabricante: 'WEG',
    minidisjuntor: {
      texto: 'Catálogo WEG: minidisjuntores (MDW)',
      url: 'https://static.weg.net/medias/downloadcenter/hec/h5f/WEG-solucoes-integradas-para-instalacoes-eletricas-50009824-pt.pdf',
    },
    caixaMoldada: {
      texto: 'Catálogo WEG: disjuntores de caixa moldada',
      url: 'https://static.weg.net/medias/downloadcenter/h5e/hea/WEG-circuitbreaker-brochure-50161418-pt.pdf',
    },
    rele: {
      texto: 'Catálogo WEG: manobra e proteção de motores (relés RW)',
      url: 'https://static.weg.net/medias/downloadcenter/h6d/h3a/WEG-manobra-e-protecao-de-motores-e-circuitos-eletricos-50107619-pt.pdf',
    },
    contator: {
      texto: 'Catálogo WEG: contatores CWM',
      url: 'https://static.weg.net/medias/downloadcenter/hac/hb5/WEG-CWM-50051271-catalogo-pt.pdf',
    },
    guiaSelecao: {
      texto: 'Guia WEG de seleção de partida direta',
      url: 'https://static.weg.net/medias/downloadcenter/hbe/h63/WEG-guia-de-selecao-de-partida-direta-918-catalogo-portugues-br.pdf',
    },
  },
};

if (typeof module !== 'undefined' && module.exports) module.exports = DADOS;
else window.DADOS = DADOS;

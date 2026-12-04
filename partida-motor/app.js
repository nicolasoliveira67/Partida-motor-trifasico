'use strict';
(function () {
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits: d });

  const saida = $('resultado');

  // Preenche o seletor de método de instalação a partir de data.js
  $('metodo').innerHTML = Object.entries(window.DADOS.metodos)
    .map(([chave, texto]) => `<option value="${chave}">${texto}</option>`)
    .join('');

  function ler() {
    return {
      corrente: $('corrente').valueAsNumber,
      fs: $('fs').valueAsNumber,
      k: $('k').valueAsNumber,
      partida: document.querySelector('input[name="partida"]:checked').value,
      metodo: $('metodo').value,
    };
  }

  const botao = (l) =>
    `<a class="botao" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.texto}</a>`;

  function cartao(titulo, valor, subtitulo, detalhes, links) {
    return `
      <section class="cartao">
        <h3>${titulo}</h3>
        <p class="valor">${valor}</p>
        ${subtitulo ? `<p class="sub">${subtitulo}</p>` : ''}
        ${detalhes.map((d) => `<p class="detalhe">${d}</p>`).join('')}
        ${links && links.length ? `<p class="acoes">${links.map(botao).join('')}</p>` : ''}
      </section>`;
  }

  function htmlDisjuntor(r) {
    const d = r.disjuntor;
    if (!d) return cartao('Disjuntor', 'Consultar fabricante', '', ['Corrente de partida fora das tabelas.'], [r.links.caixaMoldada]);
    if (d.tipo === 'mini') {
      return cartao(
        'Disjuntor',
        `${d.corrente} A · curva ${d.curva}`,
        'Minidisjuntor tripolar (3P)',
        [
          `Disparo magnético entre ${fmt(d.magMin, 0)} e ${fmt(d.magMax, 0)} A (${d.multiplos[0]} a ${d.multiplos[1]} × In). A partida exige pelo menos ${fmt(d.exigido, 0)} A: ${fmt(r.operacao.ipLinha)} A de partida na linha mais ${r.margemPercent} % de margem.`,
          `A corrente nominal fica acima dos ${fmt(r.operacao.ib)} A de operação.`,
        ],
        [r.links.minidisjuntor]
      );
    }
    return cartao(
      'Disjuntor',
      `${d.corrente} A · regulável`,
      'Disjuntor de caixa moldada tripolar',
      [
        `Ajuste o disparo magnético em pelo menos ${fmt(d.multMin)} × In (${fmt(d.magMin, 0)} A), abaixo da menor corrente de curto-circuito do circuito. A partida exige ${fmt(d.exigido, 0)} A (${fmt(r.operacao.ipLinha)} A mais ${r.margemPercent} % de margem).`,
      ],
      [r.links.caixaMoldada]
    );
  }

  function htmlCabo(r) {
    const c = r.cabo.linha;
    if (!c) return cartao('Cabo de força', 'Calcular caso a caso', '', ['Corrente acima de um cabo de 300 mm².'], []);
    const detalhes = [
      `Cobre, PVC 70 °C, método ${r.entrada.metodo}: suporta ${fmt(c.iz)} A para a corrente de operação de ${fmt(c.iref)} A.`,
    ];
    if (r.cabo.motor) {
      detalhes.push(
        `Entre os contatores e os 6 terminais do motor, cada condutor leva ${fmt(r.cabo.motor.iref)} A: use ${fmt(r.cabo.motor.secao)} mm².`
      );
    }
    return cartao('Cabo de força', `${fmt(c.secao)} mm²`, r.cabo.motor ? 'Alimentação até o contator K1' : 'Três fases, cobre', detalhes, []);
  }

  function htmlRele(r) {
    const x = r.rele;
    if (!x) return cartao('Relé de sobrecarga', 'Consultar fabricante', '', ['Ajuste fora das faixas das tabelas.'], [r.links.rele]);
    const yd = r.entrada.partida === 'yd';
    const detalhes = [
      `Faixa de ajuste de ${fmt(x.faixa[0], 2)} a ${fmt(x.faixa[1], 2)} A, classe de disparo ${x.classe}${x.familia ? `, família ${x.familia} (indicativa)` : ''}.`,
      yd
        ? `Instalado em série com os enrolamentos, o relé vê 0,58 × In × FS. Se for instalado antes dos contatores, ajuste em ${fmt(r.operacao.ib)} A.`
        : `Ajuste igual a In × FS. Para partida acima de 10 s, considere classe 20.`,
    ];
    return cartao('Relé de sobrecarga', `${fmt(x.ajuste, 1)} A`, 'Ajuste no relé térmico', detalhes, [r.links.rele]);
  }

  function htmlContatores(r) {
    const linhas = r.contatores
      .map(
        (c) => `
        <li>
          <span>${c.papel}</span>
          <strong>${c.modelo ? c.modelo.modelo : 'Consultar'}</strong>
          <span class="mudo">Ie ≥ ${fmt(c.exigido)} A (AC-3)</span>
        </li>`
      )
      .join('');
    return `
      <section class="cartao">
        <h3>Contatores</h3>
        <ul class="lista-contatores">${linhas}</ul>
        <p class="detalhe">${
          r.entrada.partida === 'yd'
            ? 'Estrela-triângulo usa três contatores: rede e triângulo levam a corrente de fase (In ÷ √3) e a estrela leva In ÷ 3. Inclua um relé temporizador para a troca.'
            : 'Partida direta usa um contator dimensionado para a corrente de operação.'
        } Escolha a tensão da bobina conforme o comando.</p>
        <p class="acoes">${botao(r.links.contator)}</p>
      </section>`;
  }

  function render() {
    const r = window.calcular(ler());

    if (r.erros.length) {
      saida.innerHTML = `<div class="avisos erro" role="alert"><ul>${r.erros.map((e) => `<li>${e}</li>`).join('')}</ul></div>`;
      return;
    }

    const yd = r.entrada.partida === 'yd';
    const avisos = r.avisos.length
      ? `<div class="avisos" role="note"><strong>Atenção</strong><ul>${r.avisos.map((a) => `<li>${a}</li>`).join('')}</ul></div>`
      : '';

    saida.innerHTML = `
      ${avisos}
      <div class="resumo">
        <div class="metrica">
          <span class="rotulo">Corrente consumida em operação</span>
          <span class="num">${fmt(r.operacao.ib)} A</span>
          <span class="mudo">In × FS = ${fmt(r.entrada.corrente)} × ${fmt(r.entrada.fs, 2)}</span>
        </div>
        <div class="metrica">
          <span class="rotulo">Corrente de partida na linha</span>
          <span class="num">${fmt(r.operacao.ipLinha)} A</span>
          <span class="mudo">${yd ? `(In × Ip/In) ÷ 3, contra ${fmt(r.operacao.ipDireta)} A na partida direta` : 'In × Ip/In'}</span>
        </div>
      </div>
      <div class="grade">
        ${htmlDisjuntor(r)}
        ${htmlCabo(r)}
        ${htmlRele(r)}
        ${htmlContatores(r)}
      </div>
      <p class="ref">Referência: ${botao(r.links.guiaSelecao)}</p>`;
  }

  $('form').addEventListener('input', render);
  $('form').addEventListener('submit', (e) => e.preventDefault());
  render();
})();

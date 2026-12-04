'use strict';
/*
  Lógica de dimensionamento (sem acesso ao DOM, pode ser testada no Node).

  Critérios adotados:
  - Corrente de operação (projeto): Ib = In × FS.
  - Corrente de partida na linha: direta = In × k; estrela-triângulo = (In × k) ÷ 3.
  - Disjuntor: In_disj ≥ Ib e disparo magnético mínimo ≥ margem × corrente de partida na linha.
  - Cabo: capacidade de condução (NBR 5410, Tabela 36) ≥ Ib, com seção mínima de 2,5 mm².
    A sobrecarga é coberta pelo relé, ajustado em Ib.
  - Relé: ajuste = Ib (direta) ou Ib ÷ √3 (Y/D, relé em série com os enrolamentos).
  - Contatores (AC-3): direta: Ie ≥ Ib.
    Y/D: rede (K1) e triângulo (K2): Ie ≥ Ib ÷ √3; estrela (K3): Ie ≥ Ib ÷ 3.
*/
(function () {
  const D = typeof module !== 'undefined' && module.exports ? require('./data.js') : window.DADOS;
  const RAIZ3 = Math.sqrt(3);

  function validar(e) {
    const erros = [];
    if (!(e.corrente > 0)) erros.push('Informe a corrente nominal do motor (maior que zero).');
    if (!(e.fs >= 1)) erros.push('O fator de serviço deve ser 1,00 ou maior.');
    if (!(e.k >= 1)) erros.push('Informe o fator de multiplicação da corrente de partida (Ip/In), por exemplo 7.');
    if (e.partida !== 'direta' && e.partida !== 'yd') erros.push('Escolha o tipo de partida.');
    if (!D.metodos[e.metodo]) erros.push('Escolha o método de instalação dos cabos.');
    return erros;
  }

  function escolherDisjuntor(ib, ipLinha) {
    const exigido = D.premissas.margemAssimetria * ipLinha;
    for (const corrente of D.disjuntores.mini) {
      if (corrente < ib) continue;
      for (const [curva, f] of Object.entries(D.disjuntores.curvas)) {
        if (f.min * corrente >= exigido) {
          return { tipo: 'mini', corrente, curva, multiplos: [f.min, f.max], magMin: f.min * corrente, magMax: f.max * corrente, exigido };
        }
      }
    }
    for (const corrente of D.disjuntores.caixaMoldada) {
      if (corrente < ib) continue;
      const mult = exigido / corrente;
      if (mult <= D.disjuntores.magMax) {
        return { tipo: 'caixa', corrente, multMin: Math.ceil(mult * 10) / 10, magMin: mult * corrente, exigido };
      }
    }
    return null;
  }

  function escolherCabo(iref, metodo) {
    for (const c of D.cabos) {
      if (c.s < D.premissas.secaoMinima) continue;
      if (c[metodo] >= iref) return { secao: c.s, iz: c[metodo], iref };
    }
    return null;
  }

  function escolherRele(ajuste) {
    const candidatas = D.rele.faixas.filter(([a, b]) => ajuste >= a && ajuste <= b);
    if (!candidatas.length) return null;
    // Prefere a faixa em que o ajuste fica mais perto de 60 % do curso (nem no início, nem no fim).
    const pos = ([a, b]) => (ajuste - a) / (b - a);
    candidatas.sort((x, y) => Math.abs(pos(x) - 0.6) - Math.abs(pos(y) - 0.6));
    const faixa = candidatas[0];
    const fam = D.rele.familias.find((f) => faixa[1] <= f.ate);
    return { ajuste, faixa, classe: D.rele.classe, familia: fam ? fam.nome : null };
  }

  function escolherContator(ieMin) {
    return D.contatores.find((c) => c.ie >= ieMin - 1e-9) || null;
  }

  function calcular(entrada) {
    const erros = validar(entrada);
    if (erros.length) return { erros };

    const { corrente: inom, fs, k, partida, metodo } = entrada;
    const yd = partida === 'yd';
    const avisos = [];

    const ib = inom * fs;
    const ipDireta = inom * k;
    const ipLinha = yd ? ipDireta / 3 : ipDireta;

    if (fs > 1.25) avisos.push('Fator de serviço acima de 1,25 é incomum. Confira a plaqueta do motor.');
    if (k < 4 || k > 10) avisos.push('A relação Ip/In fora da faixa típica de 4 a 10 merece conferência na plaqueta ou no catálogo do motor.');
    if (yd) {
      avisos.push('A partida estrela-triângulo reduz o torque de partida a cerca de 1/3. Use com carga leve na partida. O motor precisa ter 6 terminais e tensão de triângulo igual à tensão da rede.');
      avisos.push('Na troca de estrela para triângulo ocorre um pico transitório de corrente. Se o disjuntor atuar nessa troca, aumente a corrente nominal ou use a curva D.');
    }

    const disjuntor = escolherDisjuntor(ib, ipLinha);
    if (!disjuntor) avisos.push('A corrente de partida está acima do alcance das tabelas de disjuntores. Consulte o catálogo do fabricante.');

    const caboLinha = escolherCabo(ib, metodo);
    if (!caboLinha) avisos.push('Corrente acima da capacidade de um cabo de 300 mm². Use cabos em paralelo e calcule o circuito caso a caso.');
    const caboMotor = yd ? escolherCabo(ib / RAIZ3, metodo) : null;

    const rele = escolherRele(yd ? ib / RAIZ3 : ib);
    if (!rele) avisos.push('O ajuste do relé está fora das faixas das tabelas. Consulte o catálogo do fabricante.');

    const contatores = [];
    if (yd) {
      contatores.push({ papel: 'K1 (rede)', exigido: ib / RAIZ3, modelo: escolherContator(ib / RAIZ3) });
      contatores.push({ papel: 'K2 (triângulo)', exigido: ib / RAIZ3, modelo: escolherContator(ib / RAIZ3) });
      contatores.push({ papel: 'K3 (estrela)', exigido: ib / 3, modelo: escolherContator(ib / 3) });
    } else {
      contatores.push({ papel: 'K1 (principal)', exigido: ib, modelo: escolherContator(ib) });
    }
    if (contatores.some((c) => !c.modelo)) avisos.push('Corrente acima do maior contator das tabelas. Consulte o catálogo do fabricante.');

    return {
      erros: [],
      entrada,
      avisos,
      operacao: { ib, ipDireta, ipLinha },
      disjuntor,
      cabo: { linha: caboLinha, motor: caboMotor },
      rele,
      contatores,
      links: D.links,
      margemPercent: Math.round((D.premissas.margemAssimetria - 1) * 100),
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { calcular };
  else window.calcular = calcular;
})();

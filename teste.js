'use strict';
// Testes rápidos da lógica. Rode com: node teste.js
const assert = require('node:assert/strict');
const { calcular } = require('./calc.js');

// Partida direta: 10 A, FS 1,15, Ip/In = 7
let r = calcular({ corrente: 10, fs: 1.15, k: 7, partida: 'direta', metodo: 'B1' });
assert.equal(r.erros.length, 0);
assert.ok(Math.abs(r.operacao.ib - 11.5) < 1e-9);
assert.ok(Math.abs(r.operacao.ipLinha - 70) < 1e-9);
assert.deepEqual([r.disjuntor.tipo, r.disjuntor.corrente, r.disjuntor.curva], ['mini', 16, 'D']);
assert.equal(r.cabo.linha.secao, 2.5);
assert.deepEqual(r.rele.faixa, [10, 16]);
assert.equal(r.contatores.length, 1);
assert.equal(r.contatores[0].modelo.modelo, 'CWM12');

// Estrela-triângulo: 30 A, FS 1,15, Ip/In = 7
r = calcular({ corrente: 30, fs: 1.15, k: 7, partida: 'yd', metodo: 'B1' });
assert.ok(Math.abs(r.operacao.ipLinha - 70) < 1e-9);
assert.deepEqual([r.disjuntor.corrente, r.disjuntor.curva], [40, 'C']);
assert.equal(r.cabo.linha.secao, 6);
assert.equal(r.cabo.motor.secao, 2.5);
assert.deepEqual(r.contatores.map((c) => c.modelo.modelo), ['CWM25', 'CWM25', 'CWM12']);

// Motor grande: cai em caixa moldada
r = calcular({ corrente: 120, fs: 1.0, k: 7, partida: 'direta', metodo: 'C' });
assert.equal(r.disjuntor.tipo, 'caixa');
assert.ok(r.disjuntor.corrente >= 120);
assert.equal(r.cabo.linha.secao, 35); // 35 mm² suporta 125 A no método C

// Entradas inválidas
assert.ok(calcular({ corrente: 0, fs: 1, k: 7, partida: 'direta', metodo: 'B1' }).erros.length > 0);
assert.ok(calcular({ corrente: 10, fs: 0.9, k: 7, partida: 'direta', metodo: 'B1' }).erros.length > 0);

console.log('Todos os testes passaram.');

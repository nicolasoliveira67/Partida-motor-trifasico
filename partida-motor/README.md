# Partida de motor trifásico

Calculadora de dimensionamento para partida direta e estrela-triângulo (Y/D).

**Entradas:** corrente nominal, fator de serviço, multiplicador da corrente de partida (Ip/In) e tipo de partida.

**Saídas:** corrente de operação e de partida, disjuntor (corrente nominal e curva), cabo de força, relé de sobrecarga, contatores e links de catálogo (WEG).

## Como abrir no VS Code

1. `Arquivo > Abrir Pasta...` e escolha a pasta `partida-motor`.
2. Abra o `index.html` com a extensão **Live Server** (clique direito > *Open with Live Server*).
   Sem a extensão, basta abrir o `index.html` no navegador: o projeto não usa módulos nem dependências.
3. Para rodar os testes da lógica: `node teste.js` no terminal do VS Code.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Formulário e estrutura da página |
| `style.css` | Estilo (claro e escuro automático) |
| `app.js` | Lê o formulário e desenha o resultado |
| `calc.js` | Regras de dimensionamento (sem DOM) |
| `data.js` | Tabelas: cabos, disjuntores, relés, contatores e links |
| `teste.js` | Testes da lógica |

Para trocar de fabricante, atualizar modelos, faixas ou links, edite somente o `data.js`.

## Critérios de cálculo

- **Corrente de operação:** `Ib = In × FS`.
- **Corrente de partida na linha:** direta = `In × k`; Y/D = `(In × k) ÷ 3`.
- **Disjuntor:** corrente nominal ≥ `Ib` e disparo magnético mínimo ≥ 1,2 × corrente de partida na linha (curvas C e D; acima de 63 A, caixa moldada com disparo regulável).
- **Cabo:** NBR 5410, Tabela 36 (cobre, PVC 70 °C, métodos B1 e C), capacidade ≥ `Ib`, mínimo de 2,5 mm². Em Y/D, os 6 condutores do motor levam `Ib ÷ √3`.
- **Relé:** ajuste em `Ib` (direta) ou `Ib ÷ √3` (Y/D, relé em série com os enrolamentos), classe 10.
- **Contatores (AC-3):** direta: `Ie ≥ Ib`. Y/D: rede e triângulo `Ie ≥ Ib ÷ √3`; estrela `Ie ≥ Ib ÷ 3`.

## Limites

Não considera queda de tensão, agrupamento de circuitos, temperatura ambiente diferente de 30 °C, comprimento do circuito, corrente de curto-circuito do local nem coordenação tipo 2. Modelos e faixas de relés são indicativos: confira o código de pedido no catálogo. O dimensionamento final é responsabilidade de profissional habilitado.

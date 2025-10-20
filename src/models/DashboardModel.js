// import pool from '../config/database.js';

// const DashboardModel = {
//   async getRelatorioFinanceiro(data_inicio, data_fim) {
//     try {
//       // Query 1: Agrega os dados da tabela de vendas
//       const vendasSql = `
//         SELECT
//           COUNT(*) AS numero_de_vendas,
//           SUM(valor_bruto) AS faturamento_bruto,
//           SUM(valor_liquido) AS faturamento_liquido
//         FROM vendas
//         WHERE status = 'Concluída' AND data_venda BETWEEN ? AND ?;
//       `;
      
//       // Query 2: Agrega o custo dos produtos vendidos a partir de 'venda_itens'
//       const custosSql = `
//         SELECT
//           SUM(vi.custo_unitario * vi.quantidade) AS custo_mercadorias
//         FROM venda_itens AS vi
//         JOIN vendas AS v ON vi.venda_id = v.id
//         WHERE v.status = 'Concluída' AND v.data_venda BETWEEN ? AND ?;
//       `;
      
//       // Query 3: Agrega os dados da tabela de despesas
//       const despesasSql = `
//         SELECT
//           SUM(valor) AS total_despesas
//         FROM despesas
//         WHERE data_competencia BETWEEN ? AND ?;
//       `;

//       // Executa todas as queries em paralelo para melhor performance
//       const [vendasResult, custosResult, despesasResult] = await Promise.all([
//         pool.query(vendasSql, [data_inicio, data_fim]),
//         pool.query(custosSql, [data_inicio, data_fim]),
//         pool.query(despesasSql, [data_inicio, data_fim]),
//       ]);

//       // Extrai os valores e trata casos onde não há registros (resultando em null)
//       const dadosVendas = vendasResult[0][0];
//       const dadosCustos = custosResult[0][0];
//       const dadosDespesas = despesasResult[0][0];

//       return {
//         numero_de_vendas: parseInt(dadosVendas.numero_de_vendas) || 0,
//         faturamento_bruto: parseFloat(dadosVendas.faturamento_bruto) || 0,
//         custo_mercadorias: parseFloat(dadosCustos.custo_mercadorias) || 0,
//         total_despesas: parseFloat(dadosDespesas.total_despesas) || 0,
//       };

//     } catch (error) {
//       console.error("Erro ao gerar relatório financeiro:", error);
//       throw error;
//     }
//   }
// };

// export default DashboardModel;

import db from '../config/database.js'; // Importa a conexão SQLite

const DashboardModel = {
  async getRelatorioFinanceiro(data_inicio, data_fim) {
    try {
      // Query 1: Vendas (SQLite usa CURRENT_TIMESTAMP ou funções como date(), datetime())
      // Usamos COALESCE para garantir 0 em vez de NULL se não houver resultados.
      const vendasSql = `
        SELECT
          COALESCE(COUNT(*), 0) AS numero_de_vendas,
          COALESCE(SUM(valor_bruto), 0.0) AS faturamento_bruto,
          COALESCE(SUM(valor_liquido), 0.0) AS faturamento_liquido
        FROM vendas
        WHERE status = 'Concluída' AND date(data_venda) BETWEEN date(?) AND date(?);
      `;
      
      // Query 2: Custos (JOIN funciona igual)
      const custosSql = `
        SELECT
          COALESCE(SUM(vi.custo_unitario * vi.quantidade), 0.0) AS custo_mercadorias
        FROM venda_itens AS vi
        JOIN vendas AS v ON vi.venda_id = v.id
        WHERE v.status = 'Concluída' AND date(v.data_venda) BETWEEN date(?) AND date(?);
      `;
      
      // Query 3: Despesas (data_competencia deve ser comparada como data)
      const despesasSql = `
        SELECT
          COALESCE(SUM(valor), 0.0) AS total_despesas
        FROM despesas
        WHERE date(data_competencia) BETWEEN date(?) AND date(?);
      `;

      // Prepara os statements
      const stmtVendas = db.prepare(vendasSql);
      const stmtCustos = db.prepare(custosSql);
      const stmtDespesas = db.prepare(despesasSql);

      // Executa as queries com os parâmetros
      // .get() é usado aqui porque esperamos sempre uma única linha de resultado agregado
      const dadosVendas = stmtVendas.get(data_inicio, data_fim);
      const dadosCustos = stmtCustos.get(data_inicio, data_fim);
      const dadosDespesas = stmtDespesas.get(data_inicio, data_fim);

      // Os valores já virão como números (ou 0.0 devido ao COALESCE)
      return {
        numero_de_vendas: dadosVendas.numero_de_vendas,
        faturamento_bruto: dadosVendas.faturamento_bruto,
        custo_mercadorias: dadosCustos.custo_mercadorias,
        total_despesas: dadosDespesas.total_despesas,
        // Você pode calcular o lucro aqui se desejar
        // lucro_bruto: (dadosVendas.faturamento_bruto || 0) - (dadosCustos.custo_mercadorias || 0),
        // lucro_liquido: (dadosVendas.faturamento_liquido || 0) - (dadosCustos.custo_mercadorias || 0) - (dadosDespesas.total_despesas || 0)
      };

    } catch (error) {
      console.error("Erro ao gerar relatório financeiro:", error);
      throw error;
    }
  }
};

export default DashboardModel;
import pool from '../config/database.js';

const DashboardModel = {
  async getRelatorioFinanceiro(data_inicio, data_fim) {
    try {
      // Query 1: Agrega os dados da tabela de vendas
      const vendasSql = `
        SELECT
          COUNT(*) AS numero_de_vendas,
          SUM(valor_bruto) AS faturamento_bruto,
          SUM(valor_liquido) AS faturamento_liquido
        FROM vendas
        WHERE status = 'Concluída' AND data_venda BETWEEN ? AND ?;
      `;
      
      // Query 2: Agrega o custo dos produtos vendidos a partir de 'venda_itens'
      const custosSql = `
        SELECT
          SUM(vi.custo_unitario * vi.quantidade) AS custo_mercadorias
        FROM venda_itens AS vi
        JOIN vendas AS v ON vi.venda_id = v.id
        WHERE v.status = 'Concluída' AND v.data_venda BETWEEN ? AND ?;
      `;
      
      // Query 3: Agrega os dados da tabela de despesas
      const despesasSql = `
        SELECT
          SUM(valor) AS total_despesas
        FROM despesas
        WHERE data_competencia BETWEEN ? AND ?;
      `;

      // Executa todas as queries em paralelo para melhor performance
      const [vendasResult, custosResult, despesasResult] = await Promise.all([
        pool.query(vendasSql, [data_inicio, data_fim]),
        pool.query(custosSql, [data_inicio, data_fim]),
        pool.query(despesasSql, [data_inicio, data_fim]),
      ]);

      // Extrai os valores e trata casos onde não há registros (resultando em null)
      const dadosVendas = vendasResult[0][0];
      const dadosCustos = custosResult[0][0];
      const dadosDespesas = despesasResult[0][0];

      return {
        numero_de_vendas: parseInt(dadosVendas.numero_de_vendas) || 0,
        faturamento_bruto: parseFloat(dadosVendas.faturamento_bruto) || 0,
        custo_mercadorias: parseFloat(dadosCustos.custo_mercadorias) || 0,
        total_despesas: parseFloat(dadosDespesas.total_despesas) || 0,
      };

    } catch (error) {
      console.error("Erro ao gerar relatório financeiro:", error);
      throw error;
    }
  }
};

export default DashboardModel;
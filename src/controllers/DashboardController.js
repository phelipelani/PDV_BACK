import DashboardModel from '../models/DashboardModel.js';

const DashboardController = {
  async getRelatorio(req, res) {
    try {
      // Define o período padrão como o mês atual se não for fornecido
      let { data_inicio, data_fim } = req.query;
      if (!data_inicio || !data_fim) {
        const hoje = new Date();
        data_inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().slice(0, 10);
        data_fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().slice(0, 10);
      }

      const dadosBrutos = await DashboardModel.getRelatorioFinanceiro(data_inicio, data_fim);

      // --- Cálculos Finais ---
      const lucro_bruto = dadosBrutos.faturamento_bruto - dadosBrutos.custo_mercadorias;
      const lucro_liquido = lucro_bruto - dadosBrutos.total_despesas;
      
      const ticket_medio = dadosBrutos.numero_de_vendas > 0 
        ? dadosBrutos.faturamento_bruto / dadosBrutos.numero_de_vendas 
        : 0;

      const margem_lucro_liquido = dadosBrutos.faturamento_bruto > 0 
        ? (lucro_liquido / dadosBrutos.faturamento_bruto) * 100 
        : 0;
      
      const relatorioFinal = {
        periodo: {
          inicio: data_inicio,
          fim: data_fim,
        },
        resumo: {
          faturamento_bruto: dadosBrutos.faturamento_bruto,
          custo_mercadorias: dadosBrutos.custo_mercadorias,
          lucro_bruto: lucro_bruto,
          despesas_operacionais: dadosBrutos.total_despesas,
          lucro_liquido: lucro_liquido,
        },
        indicadores: {
          numero_de_vendas: dadosBrutos.numero_de_vendas,
          ticket_medio: ticket_medio,
          margem_lucro_liquido_percentual: margem_lucro_liquido,
        },
      };

      res.status(200).json(relatorioFinal);
    } catch (error) {
      res.status(500).json({ message: "Erro ao gerar dashboard." });
    }
  }
};

export default DashboardController;
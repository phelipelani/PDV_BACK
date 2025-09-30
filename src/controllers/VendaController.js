import VendaModel from "../models/VendaModel.js";
// Futuramente, podemos ter um model para formas_pagamento para buscar taxas dinamicamente
// import FormaPagamentoModel from '../models/FormaPagamentoModel.js';

const VendaController = {
  async create(req, res) {
    try {
        // ---- ALTERAÇÃO AQUI ----
        // Agora também extraímos o 'numero_parcelas' do corpo da requisição
        const { cliente_id, usuario_id, forma_pagamento_id, desconto = 0, itens, numero_parcelas } = req.body;

        if (!cliente_id || !usuario_id || !forma_pagamento_id || !itens || itens.length === 0) {
            return res.status(400).json({ message: 'Dados da venda incompletos.' });
        }

        const valor_bruto = itens.reduce((acc, item) => acc + (item.quantidade * item.preco_unitario), 0);
        const valor_taxa = 0;
        const valor_liquido = (valor_bruto - desconto) - valor_taxa;

        const vendaData = {
            cliente_id,
            usuario_id,
            forma_pagamento_id,
            valor_bruto,
            desconto,
            valor_taxa,
            valor_liquido,
            itens,
            numero_parcelas // ---- ALTERAÇÃO AQUI ---- (Passando o valor para o Model)
        };

        const novaVenda = await VendaModel.create(vendaData);
        res.status(201).json(novaVenda);

    } catch (error) {
        res.status(500).json({ message: 'Erro interno no servidor ao processar a venda.' });
    }
},
  async getAll(req, res) {
    try {
      // Agora passamos req.query para a função do Model
      const vendas = await VendaModel.getAll(req.query);
      res.status(200).json(vendas);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar histórico de vendas." });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const venda = await VendaModel.getById(id);

      if (!venda) {
        return res.status(404).json({ message: "Venda não encontrada." });
      }

      res.status(200).json(venda);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar detalhes da venda." });
    }
  },
  async cancelar(req, res) {
    try {
      const { id } = req.params;
      const result = await VendaModel.cancelar(id);
      res.status(200).json(result);
    } catch (error) {
      // Trata os erros específicos que criamos no Model
      if (error.message === "Venda não encontrada") {
        return res.status(404).json({ message: error.message });
      }
      if (error.message === "Esta venda já foi cancelada") {
        return res.status(400).json({ message: error.message }); // 400 = Bad Request
      }
      res
        .status(500)
        .json({ message: "Erro interno no servidor ao cancelar a venda." });
    }
  },
};

export default VendaController;

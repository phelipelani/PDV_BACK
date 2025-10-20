import VendaModel from "../models/VendaModel.js";
// Futuramente, podemos ter um model para formas_pagamento para buscar taxas dinamicamente
// import FormaPagamentoModel from '../models/FormaPagamentoModel.js';

const VendaController = {
   async create(req, res) {
    try {
      const { cliente_id, usuario_id, desconto = 0, itens, pagamentos } = req.body;

      if (!cliente_id || !usuario_id || !itens || itens.length === 0 || !pagamentos || pagamentos.length === 0) {
        return res.status(400).json({ message: 'Dados da venda incompletos.' });
      }

      const valor_bruto = itens.reduce((acc, item) => acc + (item.quantidade * item.preco_unitario), 0);
      
      const totalPago = pagamentos.reduce((acc, p) => acc + p.valor, 0);
      const totalVenda = valor_bruto - desconto;

      if (Math.abs(totalPago - totalVenda) > 0.01) {
          return res.status(400).json({ message: `A soma dos pagamentos (R$ ${totalPago.toFixed(2)}) não corresponde ao total da venda (R$ ${totalVenda.toFixed(2)}).` });
      }

      const valor_taxa = 0;
      const valor_liquido = totalVenda - valor_taxa;

      const vendaData = {
        cliente_id,
        usuario_id,
        valor_bruto,
        desconto,
        valor_taxa,
        valor_liquido,
        itens,
        pagamentos
      };

      const novaVenda = await VendaModel.create(vendaData);
      res.status(201).json(novaVenda);

    } catch (error) {
      // --- CAPTURA O ERRO ESPECÍFICO DE ESTOQUE ---
      if (error.message.includes('Estoque insuficiente')) {
        return res.status(400).json({ message: error.message });
      }
      // Para todos os outros erros, mantém a mensagem genérica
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

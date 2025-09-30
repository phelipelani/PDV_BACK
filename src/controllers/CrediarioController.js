import CrediarioModel from '../models/CrediarioModel.js';

const CrediarioController = {
  async getAllAbertos(req, res) {
    try {
      const contas = await CrediarioModel.getAllAbertos();
      res.status(200).json(contas);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar contas em aberto.' });
    }
  },

  async getByClienteId(req, res) {
    try {
      const { id } = req.params; // Note: aqui o 'id' é do cliente
      const contas = await CrediarioModel.getByClienteId(id);
      res.status(200).json(contas);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar crediário do cliente.' });
    }
  },

  async lancarPagamento(req, res) {
    try {
      const { id } = req.params; // Note: aqui o 'id' é do crediário
      const { valor_pago } = req.body;

      if (!valor_pago || valor_pago <= 0) {
        return res.status(400).json({ message: 'Valor do pagamento é inválido.' });
      }

      const result = await CrediarioModel.lancarPagamento(id, valor_pago);
      res.status(200).json(result);
    } catch (error) {
      if (error.message.includes('não encontrada') || error.message.includes('já está fechada')) {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Erro ao lançar pagamento.' });
    }
  }
};

export default CrediarioController;
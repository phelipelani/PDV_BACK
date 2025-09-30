import FormaPagamentoModel from '../models/FormaPagamentoModel.js';

const FormaPagamentoController = {
  async create(req, res) {
    try {
      const novaForma = await FormaPagamentoModel.create(req.body);
      res.status(201).json(novaForma);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao criar forma de pagamento.' });
    }
  },

  async getAll(req, res) {
    try {
      const formas = await FormaPagamentoModel.getAll();
      res.status(200).json(formas);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar formas de pagamento.' });
    }
  },
  async getById(req, res) {
    try {
        const forma = await FormaPagamentoModel.getById(req.params.id);
        if (!forma) {
            return res.status(404).json({ message: 'Forma de pagamento não encontrada.' });
        }
        res.status(200).json(forma);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar forma de pagamento.' });
    }
},

async update(req, res) {
    try {
        const result = await FormaPagamentoModel.update(req.params.id, req.body);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Forma de pagamento não encontrada.' });
        }
        const formaAtualizada = await FormaPagamentoModel.getById(req.params.id);
        res.status(200).json(formaAtualizada);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao atualizar forma de pagamento.' });
    }
},

async delete(req, res) {
    try {
        const result = await FormaPagamentoModel.delete(req.params.id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Forma de pagamento não encontrada.' });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Erro ao deletar forma de pagamento.' });
    }
}
};

export default FormaPagamentoController;
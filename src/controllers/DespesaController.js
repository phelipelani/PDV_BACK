import DespesaModel from '../models/DespesaModel.js';

const DespesaController = {
  async create(req, res) {
    try {
      const novaDespesa = await DespesaModel.create(req.body);
      res.status(201).json(novaDespesa);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao criar despesa.' });
    }
  },

  async getAll(req, res) {
    try {
      const despesas = await DespesaModel.getAll(req.query);
      res.status(200).json(despesas);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar despesas.' });
    }
  },

  async getById(req, res) {
    try {
      const despesa = await DespesaModel.getById(req.params.id);
      if (!despesa) {
        return res.status(404).json({ message: 'Despesa não encontrada.' });
      }
      res.status(200).json(despesa);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar despesa.' });
    }
  },

  async update(req, res) {
    try {
      const result = await DespesaModel.update(req.params.id, req.body);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Despesa não encontrada.' });
      }
      const despesaAtualizada = await DespesaModel.getById(req.params.id);
      res.status(200).json(despesaAtualizada);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao atualizar despesa.' });
    }
  },

  async delete(req, res) {
    try {
      const result = await DespesaModel.delete(req.params.id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Despesa não encontrada.' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Erro ao deletar despesa.' });
    }
  }
};

export default DespesaController;
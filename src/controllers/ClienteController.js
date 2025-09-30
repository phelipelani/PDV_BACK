import ClienteModel from '../models/ClienteModel.js';

const ClienteController = {
  async create(req, res) {
    try {
      const clienteData = req.body;
      if (!clienteData.nome || !clienteData.telefone) {
        return res.status(400).json({ message: 'Nome e telefone são obrigatórios.' });
      }
      const novoCliente = await ClienteModel.create(clienteData);
      res.status(201).json(novoCliente);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao criar cliente.' });
    }
  },

  async getAll(req, res) {
    try {
      const clientes = await ClienteModel.getAll();
      res.status(200).json(clientes);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao buscar clientes.' });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const cliente = await ClienteModel.getById(id);
      if (!cliente) {
        return res.status(404).json({ message: 'Cliente não encontrado.' });
      }
      res.status(200).json(cliente);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao buscar cliente.' });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const clienteData = req.body;
      if (Object.keys(clienteData).length === 0) {
        return res.status(400).json({ message: 'Nenhum dado fornecido para atualização.' });
      }
      const result = await ClienteModel.update(id, clienteData);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Cliente não encontrado para atualização.' });
      }
      const clienteAtualizado = await ClienteModel.getById(id);
      res.status(200).json(clienteAtualizado);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao atualizar cliente.' });
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;
      const result = await ClienteModel.delete(id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Cliente não encontrado para deleção.' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao deletar cliente.' });
    }
  }
};

export default ClienteController;
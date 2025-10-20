import ConfiguracaoModel from '../models/ConfiguracaoModel.js';

const ConfiguracaoController = {
  async get(req, res) {
    try {
      const config = await ConfiguracaoModel.get();
      res.status(200).json(config);
    } catch (error) {
      res.status(500).json({ message: 'Erro ao buscar configurações.' });
    }
  },
  async update(req, res) {
    try {
      await ConfiguracaoModel.update(req.body);
      res.status(200).json({ message: 'Configurações atualizadas com sucesso.' });
    } catch (error) {
      res.status(500).json({ message: 'Erro ao atualizar configurações.' });
    }
  }
};
export default ConfiguracaoController;
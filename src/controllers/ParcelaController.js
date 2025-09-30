import ParcelaModel from '../models/ParcelaModel.js';

const ParcelaController = {
  async pagar(req, res) {
    try {
      const { id } = req.params;
      const result = await ParcelaModel.pagar(id);

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Parcela não encontrada.' });
      }

      res.status(200).json({ message: 'Parcela paga com sucesso.' });
    } catch (error) {
      if (error.message.includes('não encontrada') || error.message.includes('já foi paga')) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: 'Erro interno no servidor ao pagar parcela.' });
    }
  }
};

export default ParcelaController;
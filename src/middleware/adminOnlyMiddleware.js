import UsuarioModel from '../models/UsuarioModel.js';

const adminOnlyMiddleware = async (req, res, next) => {
  // O req.userId foi adicionado pelo authMiddleware que rodou antes
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Acesso negado. Nenhuma ID de usuário encontrada.' });
  }

  try {
    const usuario = await UsuarioModel.getById(userId);

    if (!usuario || usuario.nivel_acesso !== 'Admin') {
      // 403 Forbidden: o servidor entendeu o pedido, mas se recusa a autorizá-lo.
      return res.status(403).json({ message: 'Acesso negado. Esta ação é permitida apenas para administradores.' });
    }

    // Se o usuário é um admin, permite que a requisição continue
    next();
  } catch (error) {
    res.status(500).json({ message: 'Erro interno ao verificar permissões.' });
  }
};

export default adminOnlyMiddleware;
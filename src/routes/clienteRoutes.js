import { Router } from 'express';
import ClienteController from '../controllers/ClienteController.js';
import CrediarioController from '../controllers/CrediarioController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

router.post('/clientes', authMiddleware, ClienteController.create);
router.get('/clientes', authMiddleware, ClienteController.getAll);
router.get('/clientes/:id', authMiddleware, ClienteController.getById);
router.put('/clientes/:id', authMiddleware, ClienteController.update);

// MODIFICADO: A rota DELETE foi substituída por estas duas rotas PATCH
router.patch('/clientes/:id/inativar', authMiddleware, ClienteController.inativar);
router.patch('/clientes/:id/reativar', authMiddleware, ClienteController.reativar);

// Rota de extrato de crediário do cliente (inalterada)
router.get('/clientes/:id/crediario', authMiddleware, CrediarioController.getByClienteId);

export default router;
import { Router } from 'express';
import ClienteController from '../controllers/ClienteController.js';
import CrediarioController from '../controllers/CrediarioController.js';
import authMiddleware from '../middleware/authMiddleware.js'; // IMPORTAR

const router = Router();

// Aplica o middleware em todas as rotas de clientes
router.post('/clientes', authMiddleware, ClienteController.create);
router.get('/clientes', authMiddleware, ClienteController.getAll);
router.get('/clientes/:id', authMiddleware, ClienteController.getById);
router.put('/clientes/:id', authMiddleware, ClienteController.update);
router.delete('/clientes/:id', authMiddleware, ClienteController.delete);

// A rota de extrato de crediário do cliente também deve ser protegida
router.get('/clientes/:id/crediario', authMiddleware, CrediarioController.getByClienteId);

export default router;
import { Router } from 'express';
import VendaController from '../controllers/VendaController.js';
import authMiddleware from '../middleware/authMiddleware.js'; // IMPORTAR

const router = Router();

// Aplica o middleware em todas as rotas de vendas
router.post('/vendas', authMiddleware, VendaController.create);
router.get('/vendas', authMiddleware, VendaController.getAll);
router.get('/vendas/:id', authMiddleware, VendaController.getById);
router.patch('/vendas/:id/cancelar', authMiddleware, VendaController.cancelar);

export default router;
import { Router } from 'express';
import ProdutoController from '../controllers/ProdutoController.js';
import authMiddleware from '../middleware/authMiddleware.js'; // 1. IMPORTAR

const router = Router();

// 2. APLICAR o middleware em cada rota que precisa de proteção
router.post('/produtos', authMiddleware, ProdutoController.create);
router.get('/produtos', authMiddleware, ProdutoController.getAll);
router.get('/produtos/:id', authMiddleware, ProdutoController.getById);
router.put('/produtos/:id', authMiddleware, ProdutoController.update);
router.delete('/produtos/:id', authMiddleware, ProdutoController.delete);

export default router;
import { Router } from 'express';
import ConfiguracaoController from '../controllers/ConfiguracaoController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import adminOnlyMiddleware from '../middleware/adminOnlyMiddleware.js'; // IMPORTAR

const router = Router();

// Aplica os dois middlewares em sequência
router.get('/configuracoes', [authMiddleware, adminOnlyMiddleware], ConfiguracaoController.get);
router.put('/configuracoes', [authMiddleware, adminOnlyMiddleware], ConfiguracaoController.update);

export default router;
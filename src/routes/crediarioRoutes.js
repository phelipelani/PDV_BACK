import { Router } from 'express';
import CrediarioController from '../controllers/CrediarioController.js';
import authMiddleware from '../middleware/authMiddleware.js'; // IMPORTAR

const router = Router();

// Aplica o middleware em todas as rotas de crediário
router.get('/crediario', authMiddleware, CrediarioController.getAllAbertos);
// A rota de pagar foi movida para parcelaRoutes, então removemos a linha antiga
// router.post('/crediario/:id/pagar', authMiddleware, CrediarioController.lancarPagamento);

export default router;
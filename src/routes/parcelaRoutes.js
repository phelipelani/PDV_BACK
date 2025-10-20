import { Router } from 'express';
import ParcelaController from '../controllers/ParcelaController.js';
import authMiddleware from '../middleware/authMiddleware.js'; // IMPORTAR

const router = Router();

// Aplica o middleware na rota de pagar parcela
router.post('/parcelas/:id/pagar', authMiddleware, ParcelaController.pagar);
router.post('/parcelas/:id/reverter', authMiddleware, ParcelaController.reverter);

export default router;
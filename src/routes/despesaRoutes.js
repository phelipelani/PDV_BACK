import { Router } from 'express';
import DespesaController from '../controllers/DespesaController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import adminOnlyMiddleware from '../middleware/adminOnlyMiddleware.js';

const router = Router();

router.post('/despesas', authMiddleware,adminOnlyMiddleware, DespesaController.create);
router.get('/despesas', authMiddleware,adminOnlyMiddleware, DespesaController.getAll);
router.get('/despesas/:id', authMiddleware,adminOnlyMiddleware, DespesaController.getById);
router.put('/despesas/:id', authMiddleware,adminOnlyMiddleware, DespesaController.update);
router.delete('/despesas/:id', authMiddleware,adminOnlyMiddleware, DespesaController.delete);

export default router;
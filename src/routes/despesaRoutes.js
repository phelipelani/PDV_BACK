import { Router } from 'express';
import DespesaController from '../controllers/DespesaController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

router.post('/despesas', authMiddleware, DespesaController.create);
router.get('/despesas', authMiddleware, DespesaController.getAll);
router.get('/despesas/:id', authMiddleware, DespesaController.getById);
router.put('/despesas/:id', authMiddleware, DespesaController.update);
router.delete('/despesas/:id', authMiddleware, DespesaController.delete);

export default router;
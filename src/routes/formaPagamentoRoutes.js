import { Router } from 'express';
import FormaPagamentoController from '../controllers/FormaPagamentoController.js';

const router = Router();

router.post('/formas-pagamento', FormaPagamentoController.create);
router.get('/formas-pagamento', FormaPagamentoController.getAll);
router.get('/formas-pagamento/:id', FormaPagamentoController.getById);
router.put('/formas-pagamento/:id', FormaPagamentoController.update);
router.delete('/formas-pagamento/:id', FormaPagamentoController.delete);
export default router;
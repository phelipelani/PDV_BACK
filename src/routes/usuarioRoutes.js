import { Router } from 'express';
import UsuarioController from '../controllers/UsuarioController.js';

const router = Router();

router.post('/usuarios', UsuarioController.create);
router.get('/usuarios', UsuarioController.getAll);

router.get('/usuarios/:id', UsuarioController.getById);
router.put('/usuarios/:id', UsuarioController.update);
router.delete('/usuarios/:id', UsuarioController.delete);

router.post('/login', UsuarioController.login);

export default router;
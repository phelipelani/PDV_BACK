import { Router } from 'express';
import UsuarioController from '../controllers/UsuarioController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import adminOnlyMiddleware from '../middleware/adminOnlyMiddleware.js';

const router = Router();

// Rotas públicas
router.post('/login', UsuarioController.login);
// A rota de criação de usuário precisa ser pública para que o primeiro admin possa ser criado.
// Em um sistema mais avançado, poderíamos proteger esta rota para que apenas admins pudessem criar novos usuários.
router.post('/usuarios', UsuarioController.create); 

// Rotas protegidas
router.get('/usuarios', authMiddleware,adminOnlyMiddleware, UsuarioController.getAll);
router.get('/usuarios/:id', authMiddleware,adminOnlyMiddleware, UsuarioController.getById);
router.put('/usuarios/:id', authMiddleware,adminOnlyMiddleware, UsuarioController.update);
router.patch('/usuarios/:id/inativar', authMiddleware,adminOnlyMiddleware, UsuarioController.inativar);
router.patch('/usuarios/:id/reativar', authMiddleware,adminOnlyMiddleware, UsuarioController.reativar);
router.patch('/usuarios/:id/resetar-senha', [authMiddleware, adminOnlyMiddleware], UsuarioController.resetarSenha);

export default router;
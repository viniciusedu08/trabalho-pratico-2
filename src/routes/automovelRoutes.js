import { Router } from 'express';
import { listar, obter, criar, atualizar, excluir } from '../controllers/automovelController.js';
import { exigirAutenticacao } from '../middlewares/auth.js';

const router = Router();

// Todas as operações de automóveis exigem autenticação.
router.use(exigirAutenticacao);

router.get('/', listar);
router.get('/:id', obter);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;

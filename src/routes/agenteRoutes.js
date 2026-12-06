import { Router } from 'express';
import { listar, obter, criar, atualizar, excluir } from '../controllers/agenteController.js';
import { exigirAutenticacao } from '../middlewares/auth.js';

const router = Router();

// Cadastro de agente público (auto-cadastro); demais operações autenticadas.
router.post('/', criar);
router.get('/', exigirAutenticacao, listar);
router.get('/:id', exigirAutenticacao, obter);
router.put('/:id', exigirAutenticacao, atualizar);
router.delete('/:id', exigirAutenticacao, excluir);

export default router;

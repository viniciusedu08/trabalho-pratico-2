import { Router } from 'express';
import { listar, obter, criar, atualizar, excluir } from '../controllers/clienteController.js';
import { exigirAutenticacao } from '../middlewares/auth.js';

const router = Router();

// O cadastro de cliente (criar) é público para permitir o auto-cadastro.
router.post('/', criar);

// As demais operações exigem autenticação.
router.get('/', exigirAutenticacao, listar);
router.get('/:id', exigirAutenticacao, obter);
router.put('/:id', exigirAutenticacao, atualizar);
router.delete('/:id', exigirAutenticacao, excluir);

export default router;

import { Router } from 'express';
import { listar, obter, criar, atualizar } from '../controllers/contratoController.js';
import { exigirAutenticacao, exigirPerfil } from '../middlewares/auth.js';

const router = Router();

// Contratos de crédito são operados por agentes (a regra de "banco" é
// verificada no controller na criação/atualização).
router.use(exigirAutenticacao, exigirPerfil('agente'));

router.get('/', listar);
router.get('/:id', obter);
router.post('/', criar);
router.put('/:id', atualizar);

export default router;

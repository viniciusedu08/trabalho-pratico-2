import { Router } from 'express';
import { listar, obter, criar, atualizar, cancelar, avaliar, executar } from '../controllers/pedidoController.js';
import { exigirAutenticacao, exigirPerfil } from '../middlewares/auth.js';

const router = Router();

router.use(exigirAutenticacao);

// Consulta: cliente vê os próprios, agente vê todos (lógica no controller).
router.get('/', listar);
router.get('/:id', obter);

// Operações do cliente sobre os próprios pedidos.
router.post('/', exigirPerfil('cliente'), criar);
router.put('/:id', exigirPerfil('cliente'), atualizar);
router.post('/:id/cancelar', exigirPerfil('cliente'), cancelar);

// Operações do agente.
router.post('/:id/avaliar', exigirPerfil('agente'), avaliar);
router.post('/:id/executar', exigirPerfil('agente'), executar);

export default router;

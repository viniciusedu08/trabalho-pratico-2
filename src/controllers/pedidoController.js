import mongoose from 'mongoose';
import Pedido from '../models/Pedido.js';
import Automovel from '../models/Automovel.js';
import Usuario from '../models/Usuario.js';
import { tratarErro } from '../utils/erro.js';

// Popula as referências de um pedido de forma consistente.
function comRelacionamentos(query) {
  return query
    .populate('cliente', 'nome email')
    .populate('automovel')
    .populate('agente', 'razaoSocial tipoAgente email');
}

// GET /api/pedidos
// Cliente vê apenas os próprios pedidos; agente vê todos.
export async function listar(req, res) {
  try {
    const { id, perfil } = req.session.usuario;
    const filtro = perfil === 'cliente' ? { cliente: id } : {};
    const pedidos = await comRelacionamentos(Pedido.find(filtro)).sort({ dataCriacao: -1 });
    res.json(pedidos);
  } catch (e) { tratarErro(res, e); }
}

// GET /api/pedidos/:id
export async function obter(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const pedido = await comRelacionamentos(Pedido.findById(req.params.id));
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });

    // Regra: cliente só pode consultar os próprios pedidos.
    const { id, perfil } = req.session.usuario;
    if (perfil === 'cliente' && pedido.cliente.id !== id)
      return res.status(403).json({ erro: 'Você só pode consultar seus próprios pedidos' });

    res.json(pedido);
  } catch (e) { tratarErro(res, e); }
}

// POST /api/pedidos  (apenas cliente)
export async function criar(req, res) {
  try {
    const { id } = req.session.usuario;
    const { automovel, periodo } = req.body;

    if (!mongoose.isValidObjectId(automovel))
      return res.status(400).json({ erro: 'ID de automóvel inválido' });
    const veiculo = await Automovel.findById(automovel);
    if (!veiculo) return res.status(404).json({ erro: 'Automóvel não encontrado' });

    if (!periodo?.inicio || !periodo?.fim)
      return res.status(400).json({ erro: 'Informe o período (inicio e fim)' });

    const pedido = await Pedido.create({
      cliente: id,
      automovel,
      periodo: { inicio: new Date(periodo.inicio), fim: new Date(periodo.fim) },
      status: 'em_analise'
    });
    res.status(201).json(await comRelacionamentos(Pedido.findById(pedido._id)));
  } catch (e) { tratarErro(res, e); }
}

// Carrega um pedido garantindo que pertence ao cliente autenticado.
async function pedidoDoCliente(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ erro: 'ID inválido' });
    return null;
  }
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) {
    res.status(404).json({ erro: 'Pedido não encontrado' });
    return null;
  }
  if (pedido.cliente.toString() !== req.session.usuario.id) {
    res.status(403).json({ erro: 'Você só pode alterar seus próprios pedidos' });
    return null;
  }
  return pedido;
}

// PUT /api/pedidos/:id  (apenas cliente dono; só enquanto em análise)
export async function atualizar(req, res) {
  try {
    const pedido = await pedidoDoCliente(req, res);
    if (!pedido) return;

    if (pedido.status !== 'em_analise')
      return res.status(409).json({ erro: 'Só é possível editar um pedido em análise' });

    const { automovel, periodo } = req.body;
    if (automovel) {
      if (!mongoose.isValidObjectId(automovel))
        return res.status(400).json({ erro: 'ID de automóvel inválido' });
      const veiculo = await Automovel.findById(automovel);
      if (!veiculo) return res.status(404).json({ erro: 'Automóvel não encontrado' });
      pedido.automovel = automovel;
    }
    if (periodo?.inicio) pedido.periodo.inicio = new Date(periodo.inicio);
    if (periodo?.fim) pedido.periodo.fim = new Date(periodo.fim);

    await pedido.save();
    res.json(await comRelacionamentos(Pedido.findById(pedido._id)));
  } catch (e) { tratarErro(res, e); }
}

// POST /api/pedidos/:id/cancelar  (apenas cliente dono)
export async function cancelar(req, res) {
  try {
    const pedido = await pedidoDoCliente(req, res);
    if (!pedido) return;

    if (pedido.status === 'contrato_em_execucao')
      return res.status(409).json({ erro: 'Não é possível cancelar um pedido em execução de contrato' });

    pedido.status = 'cancelado';
    await pedido.save();
    res.json(await comRelacionamentos(Pedido.findById(pedido._id)));
  } catch (e) { tratarErro(res, e); }
}

// POST /api/pedidos/:id/avaliar  (apenas agente)
// Registra a avaliação financeira e atualiza o status do pedido.
export async function avaliar(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const { id: agenteId } = req.session.usuario;
    const { parecer, observacao } = req.body;

    if (!['aprovado', 'reprovado'].includes(parecer))
      return res.status(400).json({ erro: "parecer deve ser 'aprovado' ou 'reprovado'" });
    if (!observacao)
      return res.status(400).json({ erro: 'Informe a observação/justificativa' });

    const pedido = await Pedido.findById(req.params.id);
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });

    // Regra: pedido cancelado não pode ser aprovado nem colocado em execução.
    if (pedido.status === 'cancelado')
      return res.status(409).json({ erro: 'Pedido cancelado não pode ser avaliado' });

    const agente = await Usuario.findOne({ _id: agenteId, perfil: 'agente' });
    if (!agente) return res.status(403).json({ erro: 'Apenas agentes podem avaliar pedidos' });

    pedido.agente = agente._id;
    pedido.avaliacao = { agente: agente._id, data: new Date(), parecer, observacao };
    pedido.status = parecer === 'aprovado' ? 'aprovado' : 'reprovado';

    await pedido.save();
    res.json(await comRelacionamentos(Pedido.findById(pedido._id)));
  } catch (e) { tratarErro(res, e); }
}

// POST /api/pedidos/:id/executar  (apenas agente)
// Confirma a execução do contrato de um pedido aprovado.
export async function executar(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const pedido = await Pedido.findById(req.params.id);
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });

    if (pedido.status === 'cancelado')
      return res.status(409).json({ erro: 'Pedido cancelado não pode entrar em execução' });
    if (pedido.status !== 'aprovado')
      return res.status(409).json({ erro: 'Somente pedidos aprovados podem entrar em execução' });

    pedido.status = 'contrato_em_execucao';
    await pedido.save();
    res.json(await comRelacionamentos(Pedido.findById(pedido._id)));
  } catch (e) { tratarErro(res, e); }
}

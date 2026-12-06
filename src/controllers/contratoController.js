import mongoose from 'mongoose';
import ContratoCredito, { SITUACAO_CREDITO } from '../models/ContratoCredito.js';
import Pedido from '../models/Pedido.js';
import Usuario from '../models/Usuario.js';
import { tratarErro } from '../utils/erro.js';

// GET /api/contratos  (apenas agente)
export async function listar(req, res) {
  try {
    const contratos = await ContratoCredito.find()
      .populate('banco', 'razaoSocial tipoAgente email')
      .populate({ path: 'pedido', populate: { path: 'cliente automovel' } })
      .sort({ createdAt: -1 });
    res.json(contratos);
  } catch (e) { tratarErro(res, e); }
}

// GET /api/contratos/:id  (apenas agente)
export async function obter(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const contrato = await ContratoCredito.findById(req.params.id)
      .populate('banco', 'razaoSocial tipoAgente email')
      .populate({ path: 'pedido', populate: { path: 'cliente automovel' } });
    return contrato ? res.json(contrato) : res.status(404).json({ erro: 'Contrato não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

// POST /api/contratos  (apenas agente do tipo banco)
// Cria um contrato de crédito associado a um pedido de aluguel.
export async function criar(req, res) {
  try {
    const { id: agenteId } = req.session.usuario;
    const { pedido, valorFinanciado, prazoMeses, situacao } = req.body;

    // Regra: contrato de crédito só pode ser concedido por agente do tipo banco.
    const banco = await Usuario.findOne({ _id: agenteId, perfil: 'agente', tipoAgente: 'banco' });
    if (!banco)
      return res.status(403).json({ erro: 'Apenas um agente do tipo banco pode conceder crédito' });

    if (!mongoose.isValidObjectId(pedido))
      return res.status(400).json({ erro: 'ID de pedido inválido' });
    const pedidoDoc = await Pedido.findById(pedido);
    if (!pedidoDoc) return res.status(404).json({ erro: 'Pedido não encontrado' });

    if (situacao !== undefined && !SITUACAO_CREDITO.includes(situacao))
      return res.status(400).json({ erro: `situacao deve ser uma de: ${SITUACAO_CREDITO.join(', ')}` });

    const contrato = await ContratoCredito.create({
      pedido,
      banco: banco._id,
      valorFinanciado,
      prazoMeses,
      situacao: situacao ?? 'em_analise'
    });
    res.status(201).json(await contrato.populate([
      { path: 'banco', select: 'razaoSocial tipoAgente email' },
      { path: 'pedido' }
    ]));
  } catch (e) { tratarErro(res, e); }
}

// PUT /api/contratos/:id  (apenas agente do tipo banco)
export async function atualizar(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const { id: agenteId } = req.session.usuario;
    const banco = await Usuario.findOne({ _id: agenteId, perfil: 'agente', tipoAgente: 'banco' });
    if (!banco)
      return res.status(403).json({ erro: 'Apenas um agente do tipo banco pode alterar contratos de crédito' });

    const contrato = await ContratoCredito.findById(req.params.id);
    if (!contrato) return res.status(404).json({ erro: 'Contrato não encontrado' });

    const { valorFinanciado, prazoMeses, situacao } = req.body;
    if (valorFinanciado !== undefined) contrato.valorFinanciado = valorFinanciado;
    if (prazoMeses !== undefined) contrato.prazoMeses = prazoMeses;
    if (situacao !== undefined) {
      if (!SITUACAO_CREDITO.includes(situacao))
        return res.status(400).json({ erro: `situacao deve ser uma de: ${SITUACAO_CREDITO.join(', ')}` });
      contrato.situacao = situacao;
    }

    await contrato.save();
    res.json(contrato);
  } catch (e) { tratarErro(res, e); }
}

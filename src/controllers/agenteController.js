import mongoose from 'mongoose';
import Usuario from '../models/Usuario.js';
import { tratarErro } from '../utils/erro.js';

// CRUD de agentes. Agentes são usuários com perfil 'agente' e tipo
// 'empresa' ou 'banco'. Dados mínimos: razão social, CNPJ, endereço e tipo.

// GET /api/agentes
export async function listar(req, res) {
  try {
    const agentes = await Usuario.find({ perfil: 'agente' }).sort({ razaoSocial: 1 });
    res.json(agentes);
  } catch (e) { tratarErro(res, e); }
}

// GET /api/agentes/:id
export async function obter(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const agente = await Usuario.findOne({ _id: req.params.id, perfil: 'agente' });
    return agente ? res.json(agente) : res.status(404).json({ erro: 'Agente não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

// POST /api/agentes
export async function criar(req, res) {
  try {
    const { email, senha, tipoAgente, razaoSocial, cnpj, enderecoAgente } = req.body;
    if (!email || !senha)
      return res.status(400).json({ erro: 'Informe email e senha' });
    if (!['empresa', 'banco'].includes(tipoAgente))
      return res.status(400).json({ erro: "tipoAgente deve ser 'empresa' ou 'banco'" });

    const agente = new Usuario({ email, perfil: 'agente', tipoAgente, razaoSocial, cnpj, enderecoAgente });
    await agente.definirSenha(senha);
    await agente.save();
    res.status(201).json(agente);
  } catch (e) { tratarErro(res, e); }
}

// PUT /api/agentes/:id
export async function atualizar(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const agente = await Usuario.findOne({ _id: req.params.id, perfil: 'agente' });
    if (!agente) return res.status(404).json({ erro: 'Agente não encontrado' });

    const { tipoAgente, razaoSocial, cnpj, enderecoAgente, senha } = req.body;
    if (tipoAgente !== undefined) {
      if (!['empresa', 'banco'].includes(tipoAgente))
        return res.status(400).json({ erro: "tipoAgente deve ser 'empresa' ou 'banco'" });
      agente.tipoAgente = tipoAgente;
    }
    if (razaoSocial !== undefined) agente.razaoSocial = razaoSocial;
    if (cnpj !== undefined) agente.cnpj = cnpj;
    if (enderecoAgente !== undefined) agente.enderecoAgente = enderecoAgente;
    if (senha) await agente.definirSenha(senha);

    await agente.save();
    res.json(agente);
  } catch (e) { tratarErro(res, e); }
}

// DELETE /api/agentes/:id
export async function excluir(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const agente = await Usuario.findOneAndDelete({ _id: req.params.id, perfil: 'agente' });
    return agente ? res.status(204).end() : res.status(404).json({ erro: 'Agente não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

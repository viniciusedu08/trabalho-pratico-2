import mongoose from 'mongoose';
import Automovel from '../models/Automovel.js';
import Usuario from '../models/Usuario.js';
import { tratarErro } from '../utils/erro.js';

// Monta o subdocumento de proprietário a partir do corpo da requisição,
// validando a regra: proprietário é cliente, empresa ou banco.
async function montarProprietario(body) {
  const p = body.proprietario ?? {};
  if (!['cliente', 'empresa', 'banco'].includes(p.tipo))
    throw new Error("proprietario.tipo deve ser 'cliente', 'empresa' ou 'banco'");

  if (p.tipo === 'cliente') {
    if (!mongoose.isValidObjectId(p.usuario))
      throw new Error('proprietario.usuario (id de cliente) é obrigatório e deve ser válido');
    const cliente = await Usuario.findOne({ _id: p.usuario, perfil: 'cliente' });
    if (!cliente) throw new Error('Cliente proprietário não encontrado');
    return { tipo: 'cliente', usuario: cliente._id };
  }

  if (!p.nome) throw new Error('proprietario.nome é obrigatório para empresa/banco');
  return { tipo: p.tipo, nome: p.nome };
}

// GET /api/automoveis
export async function listar(req, res) {
  try {
    const automoveis = await Automovel.find()
      .populate('proprietario.usuario', 'nome email')
      .sort({ marca: 1, modelo: 1 });
    res.json(automoveis);
  } catch (e) { tratarErro(res, e); }
}

// GET /api/automoveis/:id
export async function obter(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const automovel = await Automovel.findById(req.params.id).populate('proprietario.usuario', 'nome email');
    return automovel ? res.json(automovel) : res.status(404).json({ erro: 'Automóvel não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

// POST /api/automoveis
export async function criar(req, res) {
  try {
    const { marca, modelo, ano, placa, matricula } = req.body;
    const proprietario = await montarProprietario(req.body);
    const automovel = await Automovel.create({ marca, modelo, ano, placa, matricula, proprietario });
    res.status(201).json(automovel);
  } catch (e) { tratarErro(res, e); }
}

// PUT /api/automoveis/:id
export async function atualizar(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const automovel = await Automovel.findById(req.params.id);
    if (!automovel) return res.status(404).json({ erro: 'Automóvel não encontrado' });

    const { marca, modelo, ano, placa, matricula } = req.body;
    if (marca !== undefined) automovel.marca = marca;
    if (modelo !== undefined) automovel.modelo = modelo;
    if (ano !== undefined) automovel.ano = ano;
    if (placa !== undefined) automovel.placa = placa;
    if (matricula !== undefined) automovel.matricula = matricula;
    if (req.body.proprietario) automovel.proprietario = await montarProprietario(req.body);

    await automovel.save();
    res.json(automovel);
  } catch (e) { tratarErro(res, e); }
}

// DELETE /api/automoveis/:id
export async function excluir(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const automovel = await Automovel.findByIdAndDelete(req.params.id);
    return automovel ? res.status(204).end() : res.status(404).json({ erro: 'Automóvel não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

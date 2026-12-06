import mongoose from 'mongoose';
import Usuario from '../models/Usuario.js';
import { tratarErro } from '../utils/erro.js';

// CRUD de clientes. Clientes são usuários com perfil 'cliente'.

// GET /api/clientes
export async function listar(req, res) {
  try {
    const clientes = await Usuario.find({ perfil: 'cliente' }).sort({ nome: 1 });
    res.json(clientes);
  } catch (e) { tratarErro(res, e); }
}

// GET /api/clientes/:id
export async function obter(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const cliente = await Usuario.findOne({ _id: req.params.id, perfil: 'cliente' });
    return cliente ? res.json(cliente) : res.status(404).json({ erro: 'Cliente não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

// POST /api/clientes
// Cria um cliente com credenciais de acesso.
export async function criar(req, res) {
  try {
    const { email, senha, nome, cpf, rg, endereco, profissao, vinculos } = req.body;
    if (!email || !senha)
      return res.status(400).json({ erro: 'Informe email e senha' });

    const cliente = new Usuario({ email, perfil: 'cliente', nome, cpf, rg, endereco, profissao });
    if (Array.isArray(vinculos)) cliente.vinculos = vinculos;
    await cliente.definirSenha(senha);
    await cliente.save();
    res.status(201).json(cliente);
  } catch (e) { tratarErro(res, e); }
}

// PUT /api/clientes/:id
export async function atualizar(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const cliente = await Usuario.findOne({ _id: req.params.id, perfil: 'cliente' });
    if (!cliente) return res.status(404).json({ erro: 'Cliente não encontrado' });

    const { nome, cpf, rg, endereco, profissao, vinculos, senha } = req.body;
    if (nome !== undefined) cliente.nome = nome;
    if (cpf !== undefined) cliente.cpf = cpf;
    if (rg !== undefined) cliente.rg = rg;
    if (endereco !== undefined) cliente.endereco = endereco;
    if (profissao !== undefined) cliente.profissao = profissao;
    if (Array.isArray(vinculos)) cliente.vinculos = vinculos; // validação de <=3 no schema
    if (senha) await cliente.definirSenha(senha);

    await cliente.save();
    res.json(cliente);
  } catch (e) { tratarErro(res, e); }
}

// DELETE /api/clientes/:id
export async function excluir(req, res) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ erro: 'ID inválido' });
  try {
    const cliente = await Usuario.findOneAndDelete({ _id: req.params.id, perfil: 'cliente' });
    return cliente ? res.status(204).end() : res.status(404).json({ erro: 'Cliente não encontrado' });
  } catch (e) { tratarErro(res, e); }
}

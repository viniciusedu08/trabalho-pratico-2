import Usuario from '../models/Usuario.js';
import { tratarErro } from '../utils/erro.js';

// POST /api/auth/registrar
// Cadastro prévio exigido para usar o sistema. O perfil (cliente|agente)
// determina quais operações o usuário poderá executar.
export async function registrar(req, res) {
  try {
    const { email, senha, perfil } = req.body;

    if (!email || !senha)
      return res.status(400).json({ erro: 'Informe email e senha' });
    if (!['cliente', 'agente'].includes(perfil))
      return res.status(400).json({ erro: "Perfil deve ser 'cliente' ou 'agente'" });

    const usuario = new Usuario({ email, perfil });
    await usuario.definirSenha(senha);

    if (perfil === 'cliente') {
      const { nome, cpf, rg, endereco, profissao, vinculos } = req.body;
      Object.assign(usuario, { nome, cpf, rg, endereco, profissao });
      if (Array.isArray(vinculos)) usuario.vinculos = vinculos;
    } else {
      const { tipoAgente, razaoSocial, cnpj, enderecoAgente } = req.body;
      if (!['empresa', 'banco'].includes(tipoAgente))
        return res.status(400).json({ erro: "tipoAgente deve ser 'empresa' ou 'banco'" });
      Object.assign(usuario, { tipoAgente, razaoSocial, cnpj, enderecoAgente });
    }

    await usuario.save();
    res.status(201).json(usuario);
  } catch (e) { tratarErro(res, e); }
}

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha)
      return res.status(400).json({ erro: 'Informe email e senha' });

    const usuario = await Usuario.findOne({ email: String(email).toLowerCase() });
    if (!usuario || !(await usuario.validarSenha(senha)))
      return res.status(401).json({ erro: 'Credenciais inválidas' });

    req.session.usuario = { id: usuario.id, perfil: usuario.perfil };
    res.json({ mensagem: 'Login efetuado', usuario });
  } catch (e) { tratarErro(res, e); }
}

// POST /api/auth/logout
export function logout(req, res) {
  req.session.destroy(() => res.json({ mensagem: 'Logout efetuado' }));
}

// GET /api/auth/eu — retorna o usuário autenticado.
export async function eu(req, res) {
  try {
    if (!req.session?.usuario)
      return res.status(401).json({ erro: 'Autenticação necessária' });
    const usuario = await Usuario.findById(req.session.usuario.id);
    if (!usuario) return res.status(401).json({ erro: 'Sessão inválida' });
    res.json(usuario);
  } catch (e) { tratarErro(res, e); }
}

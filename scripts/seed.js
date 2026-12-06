import 'dotenv/config';
import mongoose from 'mongoose';
import { conectarBanco } from '../src/config/database.js';
import Usuario from '../src/models/Usuario.js';
import Automovel from '../src/models/Automovel.js';
import Pedido from '../src/models/Pedido.js';

// Popula o banco com dados de exemplo para demonstração.
// Senha padrão de todos os usuários de exemplo: "senha123".

async function criarUsuario(dados, senha) {
  const existente = await Usuario.findOne({ email: dados.email });
  if (existente) return existente;
  const usuario = new Usuario(dados);
  await usuario.definirSenha(senha);
  await usuario.save();
  return usuario;
}

try {
  await conectarBanco();

  // --- Clientes ---
  const ana = await criarUsuario({
    email: 'ana@exemplo.com', perfil: 'cliente', nome: 'Ana Souza',
    cpf: '111.111.111-11', rg: 'MG-11.111.111', endereco: 'Rua A, 100',
    profissao: 'Analista', vinculos: [
      { entidadeEmpregadora: 'Tech Ltda', rendimento: 6500 },
      { entidadeEmpregadora: 'Freelance', rendimento: 1500 }
    ]
  }, 'senha123');

  const bruno = await criarUsuario({
    email: 'bruno@exemplo.com', perfil: 'cliente', nome: 'Bruno Lima',
    cpf: '222.222.222-22', rg: 'MG-22.222.222', endereco: 'Rua B, 200',
    profissao: 'Engenheiro', vinculos: [{ entidadeEmpregadora: 'Construtora XY', rendimento: 9000 }]
  }, 'senha123');

  // --- Agentes ---
  const bancoAlpha = await criarUsuario({
    email: 'banco@exemplo.com', perfil: 'agente', tipoAgente: 'banco',
    razaoSocial: 'Banco Alpha S.A.', cnpj: '00.000.000/0001-00', enderecoAgente: 'Av. Central, 1000'
  }, 'senha123');

  const locadora = await criarUsuario({
    email: 'locadora@exemplo.com', perfil: 'agente', tipoAgente: 'empresa',
    razaoSocial: 'Locadora Beta Ltda', cnpj: '11.111.111/0001-11', enderecoAgente: 'Av. das Nações, 500'
  }, 'senha123');

  // --- Automóveis ---
  const carros = [
    { marca: 'Volkswagen', modelo: 'Gol', ano: 2020, placa: 'ABC1D23', matricula: 'VEH-0001',
      proprietario: { tipo: 'empresa', nome: 'Locadora Beta Ltda' } },
    { marca: 'Fiat', modelo: 'Argo', ano: 2022, placa: 'EFG4H56', matricula: 'VEH-0002',
      proprietario: { tipo: 'banco', nome: 'Banco Alpha S.A.' } },
    { marca: 'Chevrolet', modelo: 'Onix', ano: 2021, placa: 'IJK7L89', matricula: 'VEH-0003',
      proprietario: { tipo: 'cliente', usuario: bruno._id } }
  ];
  const automoveis = [];
  for (const dados of carros) {
    let carro = await Automovel.findOne({ placa: dados.placa });
    if (!carro) carro = await Automovel.create(dados);
    automoveis.push(carro);
  }

  // --- Pedido de exemplo (Ana aluga o Gol) ---
  const jaExiste = await Pedido.findOne({ cliente: ana._id, automovel: automoveis[0]._id });
  if (!jaExiste) {
    await Pedido.create({
      cliente: ana._id,
      automovel: automoveis[0]._id,
      periodo: { inicio: new Date('2026-01-10'), fim: new Date('2026-01-20') },
      status: 'em_analise'
    });
  }

  console.log('Seed concluído.');
  console.log('Usuários de exemplo (senha: senha123):');
  console.log('  cliente: ana@exemplo.com, bruno@exemplo.com');
  console.log('  agente banco: banco@exemplo.com | agente empresa: locadora@exemplo.com');
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Vínculo empregatício do cliente (subdocumento). Guarda a entidade
// empregadora e o rendimento associado a ela.
const vinculoSchema = new mongoose.Schema({
  entidadeEmpregadora: { type: String, required: true, trim: true },
  rendimento: { type: Number, required: true, min: 0 }
}, { _id: false });

// Usuário do sistema. O campo "perfil" determina as operações permitidas.
// - cliente: cadastra-se e gerencia seus próprios pedidos.
// - agente: representa uma empresa ou banco e analisa pedidos.
const usuarioSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  senhaHash: { type: String, required: true },
  perfil: { type: String, required: true, enum: ['cliente', 'agente'] },

  // --- Dados de cliente (perfil === 'cliente') ---
  nome: { type: String, trim: true },
  cpf: { type: String, trim: true },
  rg: { type: String, trim: true },
  endereco: { type: String, trim: true },
  profissao: { type: String, trim: true },
  vinculos: {
    type: [vinculoSchema],
    default: [],
    validate: {
      validator: (v) => v.length <= 3,
      message: 'Um cliente pode possuir no máximo três vínculos de empregador/rendimento'
    }
  },

  // --- Dados de agente (perfil === 'agente') ---
  // Um agente é uma empresa ou um banco.
  tipoAgente: { type: String, enum: ['empresa', 'banco'] },
  razaoSocial: { type: String, trim: true },
  cnpj: { type: String, trim: true },
  enderecoAgente: { type: String, trim: true }
}, { timestamps: true });

// Define a senha aplicando hash com bcrypt.
usuarioSchema.methods.definirSenha = async function (senhaPura) {
  this.senhaHash = await bcrypt.hash(senhaPura, 10);
};

// Compara uma senha pura com o hash armazenado.
usuarioSchema.methods.validarSenha = function (senhaPura) {
  return bcrypt.compare(senhaPura, this.senhaHash);
};

// Nunca expõe o hash da senha nas respostas JSON.
usuarioSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.senhaHash;
    return ret;
  }
});

export default mongoose.model('Usuario', usuarioSchema);

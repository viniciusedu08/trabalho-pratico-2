import mongoose from 'mongoose';

// Status possíveis de um pedido de aluguel.
export const STATUS_PEDIDO = [
  'em_analise',          // criado pelo cliente, aguardando avaliação
  'aprovado',            // aprovado financeiramente pelo agente
  'reprovado',           // recusado na análise financeira
  'cancelado',           // cancelado pelo cliente
  'contrato_em_execucao' // aprovado e confirmado para execução do contrato
];

// Avaliação financeira registrada por um agente (subdocumento).
const avaliacaoSchema = new mongoose.Schema({
  agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  data: { type: Date, required: true, default: Date.now },
  parecer: { type: String, required: true, enum: ['aprovado', 'reprovado'] },
  observacao: { type: String, required: true, trim: true }
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  automovel: { type: mongoose.Schema.Types.ObjectId, ref: 'Automovel', required: true },
  periodo: {
    inicio: { type: Date, required: true },
    fim: { type: Date, required: true }
  },
  dataCriacao: { type: Date, required: true, default: Date.now },
  status: { type: String, required: true, enum: STATUS_PEDIDO, default: 'em_analise' },

  // Agente responsável pela análise (preenchido quando avaliado).
  agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  avaliacao: { type: avaliacaoSchema }
}, { timestamps: true });

// Validação de período: o fim deve ser posterior ao início.
pedidoSchema.pre('validate', function (next) {
  if (this.periodo?.inicio && this.periodo?.fim && this.periodo.fim <= this.periodo.inicio)
    return next(new Error('O fim do período deve ser posterior ao início'));
  next();
});

export default mongoose.model('Pedido', pedidoSchema);

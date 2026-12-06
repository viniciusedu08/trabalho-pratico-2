import mongoose from 'mongoose';

// Situações possíveis do crédito.
export const SITUACAO_CREDITO = ['em_analise', 'ativo', 'quitado', 'cancelado'];

// Contrato de crédito opcionalmente associado a um pedido de aluguel.
// Regra de negócio: deve ser concedido por um agente do tipo banco.
const contratoCreditoSchema = new mongoose.Schema({
  pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'Pedido', required: true, unique: true },
  banco: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  valorFinanciado: { type: Number, required: true, min: 0 },
  prazoMeses: { type: Number, required: true, min: 1 },
  situacao: { type: String, required: true, enum: SITUACAO_CREDITO, default: 'em_analise' }
}, { timestamps: true });

export default mongoose.model('ContratoCredito', contratoCreditoSchema);

import mongoose from 'mongoose';

// Proprietário do automóvel. Pode ser um cliente, uma empresa ou um banco.
// Quando for cliente, "usuario" referencia o Usuario (cliente) correspondente.
// Para empresa/banco, o nome é guardado em "nome".
const proprietarioSchema = new mongoose.Schema({
  tipo: { type: String, required: true, enum: ['cliente', 'empresa', 'banco'] },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  nome: { type: String, trim: true }
}, { _id: false });

// Validação: se o proprietário é cliente, exige a referência ao usuário;
// caso contrário, exige o nome da empresa/banco.
proprietarioSchema.pre('validate', function (next) {
  if (this.tipo === 'cliente' && !this.usuario)
    return next(new Error('Proprietário do tipo cliente exige a referência ao usuário'));
  if (this.tipo !== 'cliente' && !this.nome)
    return next(new Error('Proprietário do tipo empresa/banco exige o nome'));
  next();
});

const automovelSchema = new mongoose.Schema({
  marca: { type: String, required: true, trim: true },
  modelo: { type: String, required: true, trim: true },
  ano: { type: Number, required: true, min: 1900 },
  placa: { type: String, required: true, unique: true, uppercase: true, trim: true },
  matricula: { type: String, required: true, trim: true }, // identificador do veículo
  proprietario: { type: proprietarioSchema, required: true }
}, { timestamps: true });

// Terceiro argumento fixa o nome da coleção como "automoveis"
// (sem ele, o Mongoose pluralizaria para "automovels").
export default mongoose.model('Automovel', automovelSchema, 'automoveis');

// Tratamento padronizado de erros para os controllers.
export function tratarErro(res, e) {
  if (e.name === 'ValidationError' || e.name === 'CastError' || e instanceof Error && e.name === 'Error')
    return res.status(400).json({ erro: e.message });
  if (e.code === 11000) // chave única duplicada no MongoDB
    return res.status(409).json({ erro: 'Registro duplicado', detalhe: e.keyValue });
  console.error(e);
  return res.status(500).json({ erro: 'Erro interno' });
}

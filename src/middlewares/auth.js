// Middlewares de autenticação e autorização por perfil.
// A sessão guarda apenas o id e o perfil do usuário autenticado.

// Exige que exista um usuário autenticado na sessão.
export function exigirAutenticacao(req, res, next) {
  if (!req.session?.usuario)
    return res.status(401).json({ erro: 'Autenticação necessária' });
  next();
}

// Exige que o usuário autenticado tenha um dos perfis informados.
export function exigirPerfil(...perfis) {
  return (req, res, next) => {
    if (!req.session?.usuario)
      return res.status(401).json({ erro: 'Autenticação necessária' });
    if (!perfis.includes(req.session.usuario.perfil))
      return res.status(403).json({ erro: 'Acesso negado para o seu perfil' });
    next();
  };
}

/* Principal da aplicação React. Controla a sessão e decide qual página mostrar. */
function App() {
  const { useState, useEffect } = React;
  const { api } = window.Lib;

  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  // Ao abrir, verifica se já há sessão ativa.
  useEffect(() => {
    api('GET', '/api/auth/eu')
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCarregando(false));
  }, []);

  async function sair() {
    try { await api('POST', '/api/auth/logout'); } catch {}
    setUsuario(null);
  }

  const Login = window.Login;
  const Cliente = window.Cliente;
  const Agente = window.Agente;

  if (carregando) return <div className="gate"><p className="tag">Carregando…</p></div>;
  if (!usuario) return <Login aoEntrar={setUsuario} />;
  if (usuario.perfil === 'cliente') return <Cliente usuario={usuario} onSair={sair} />;
  return <Agente usuario={usuario} onSair={sair} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

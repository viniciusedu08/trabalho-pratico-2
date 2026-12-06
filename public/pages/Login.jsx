/* Página de entrada: login e cadastro (cliente ou agente). */
function Login({ aoEntrar }) {
  const { useState } = React;
  const { api } = window.Lib;
  const [Toast, toast] = window.UI.useToast();
  const [aba, setAba] = useState('entrar');

  // Login
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  // Cadastro
  const [perfil, setPerfil] = useState('cliente');
  const [cad, setCad] = useState({
    email: '', senha: '', nome: '', cpf: '', rg: '', endereco: '', profissao: '',
    tipoAgente: 'empresa', razaoSocial: '', cnpj: '', enderecoAgente: ''
  });
  const [vinculos, setVinculos] = useState([{ entidadeEmpregadora: '', rendimento: '' }]);

  function set(campo, v) { setCad((c) => ({ ...c, [campo]: v })); }

  async function entrar() {
    try {
      const r = await api('POST', '/api/auth/login', { email: email.trim(), senha });
      aoEntrar(r.usuario);
    } catch (e) { toast(e.message, 'err'); }
  }

  async function cadastrar() {
    const corpo = { perfil, email: cad.email.trim(), senha: cad.senha };
    if (perfil === 'cliente') {
      Object.assign(corpo, {
        nome: cad.nome, cpf: cad.cpf, rg: cad.rg, endereco: cad.endereco, profissao: cad.profissao,
        vinculos: vinculos
          .filter((v) => v.entidadeEmpregadora.trim())
          .map((v) => ({ entidadeEmpregadora: v.entidadeEmpregadora, rendimento: Number(v.rendimento) || 0 }))
      });
    } else {
      Object.assign(corpo, {
        tipoAgente: cad.tipoAgente, razaoSocial: cad.razaoSocial, cnpj: cad.cnpj, enderecoAgente: cad.enderecoAgente
      });
    }
    try {
      await api('POST', '/api/auth/registrar', corpo);
      toast('Conta criada. Agora é só entrar.');
      setAba('entrar');
      setEmail(cad.email.trim());
    } catch (e) { toast(e.message, 'err'); }
  }

  return (
    <div className="gate">
      <div className="card">
        <div className="head">
          <div className="mark">🚗</div>
          <h1>Locadora</h1>
          <p>Aluguel de automóveis</p>
        </div>

        <div className="switch">
          <button className={aba === 'entrar' ? 'on' : ''} onClick={() => setAba('entrar')}>Entrar</button>
          <button className={aba === 'criar' ? 'on' : ''} onClick={() => setAba('criar')}>Criar conta</button>
        </div>

        {aba === 'entrar' ? (
          <div>
            <label>E-mail</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@exemplo.com"
                   onKeyDown={(e) => e.key === 'Enter' && entrar()} />
            <label>Senha</label>
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && entrar()} />
            <div className="actions"><button onClick={entrar} style={{ flex: 1 }}>Entrar</button></div>
            <p className="seed-note">
              Dados de teste (após <code>npm run seed</code>): <code>ana@exemplo.com</code> ou
              <code>banco@exemplo.com</code>, senha <code>senha123</code>.
            </p>
          </div>
        ) : (
          <div>
            <label>Tipo de conta</label>
            <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
              <option value="cliente">Cliente</option>
              <option value="agente">Agente (empresa ou banco)</option>
            </select>

            <div className="row">
              <div><label>E-mail</label><input value={cad.email} onChange={(e) => set('email', e.target.value)} /></div>
              <div><label>Senha</label><input type="password" value={cad.senha} onChange={(e) => set('senha', e.target.value)} /></div>
            </div>

            {perfil === 'cliente' ? (
              <div>
                <div className="row">
                  <div><label>Nome</label><input value={cad.nome} onChange={(e) => set('nome', e.target.value)} /></div>
                  <div><label>CPF</label><input value={cad.cpf} onChange={(e) => set('cpf', e.target.value)} /></div>
                </div>
                <div className="row">
                  <div><label>RG</label><input value={cad.rg} onChange={(e) => set('rg', e.target.value)} /></div>
                  <div><label>Profissão</label><input value={cad.profissao} onChange={(e) => set('profissao', e.target.value)} /></div>
                </div>
                <label>Endereço</label>
                <input value={cad.endereco} onChange={(e) => set('endereco', e.target.value)} />

                <label>Vínculos de renda <span className="tag">(até 3)</span></label>
                {vinculos.map((v, i) => (
                  <div className="vinc" key={i}>
                    <input placeholder="Empregador" value={v.entidadeEmpregadora}
                           onChange={(e) => setVinculos((vs) => vs.map((x, j) => j === i ? { ...x, entidadeEmpregadora: e.target.value } : x))} />
                    <input type="number" placeholder="Renda" value={v.rendimento}
                           onChange={(e) => setVinculos((vs) => vs.map((x, j) => j === i ? { ...x, rendimento: e.target.value } : x))} />
                    <button className="danger sm" type="button"
                            onClick={() => setVinculos((vs) => vs.filter((_, j) => j !== i))}>Remover</button>
                  </div>
                ))}
                {vinculos.length < 3 && (
                  <button className="ghost sm" type="button"
                          onClick={() => setVinculos((vs) => [...vs, { entidadeEmpregadora: '', rendimento: '' }])}>
                    Adicionar vínculo
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div className="row">
                  <div>
                    <label>Tipo</label>
                    <select value={cad.tipoAgente} onChange={(e) => set('tipoAgente', e.target.value)}>
                      <option value="empresa">Empresa</option>
                      <option value="banco">Banco</option>
                    </select>
                  </div>
                  <div><label>Razão social</label><input value={cad.razaoSocial} onChange={(e) => set('razaoSocial', e.target.value)} /></div>
                </div>
                <div className="row">
                  <div><label>CNPJ</label><input value={cad.cnpj} onChange={(e) => set('cnpj', e.target.value)} /></div>
                  <div><label>Endereço</label><input value={cad.enderecoAgente} onChange={(e) => set('enderecoAgente', e.target.value)} /></div>
                </div>
              </div>
            )}

            <div className="actions"><button onClick={cadastrar} style={{ flex: 1 }}>Criar conta</button></div>
          </div>
        )}
      </div>
      {Toast}
    </div>
  );
}

window.Login = Login;

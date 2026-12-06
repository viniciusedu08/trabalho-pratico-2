/* Painel do cliente: dados, criar pedido, automóveis e meus pedidos. */
function Cliente({ usuario, onSair }) {
  const { useState, useEffect } = React;
  const { api, formatarData } = window.Lib;
  const { Topbar, Status } = window.UI;
  const [Toast, toast] = window.UI.useToast();

  const [eu, setEu] = useState(usuario);
  const [dados, setDados] = useState({
    nome: usuario.nome || '', profissao: usuario.profissao || '',
    cpf: usuario.cpf || '', rg: usuario.rg || '', endereco: usuario.endereco || ''
  });
  const [automoveis, setAutomoveis] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [novo, setNovo] = useState({ automovel: '', inicio: '', fim: '' });

  async function carregar() {
    try {
      const [autos, peds] = await Promise.all([api('GET', '/api/automoveis'), api('GET', '/api/pedidos')]);
      setAutomoveis(autos);
      setPedidos(peds);
      if (autos[0] && !novo.automovel) setNovo((n) => ({ ...n, automovel: autos[0]._id }));
    } catch (e) { toast(e.message, 'err'); }
  }
  useEffect(() => { carregar(); }, []);

  async function salvar() {
    try {
      const r = await api('PUT', '/api/clientes/' + eu._id, dados);
      setEu(r);
      toast('Dados salvos.');
    } catch (e) { toast(e.message, 'err'); }
  }

  async function criarPedido() {
    try {
      await api('POST', '/api/pedidos', {
        automovel: novo.automovel,
        periodo: { inicio: novo.inicio, fim: novo.fim }
      });
      toast('Pedido enviado para análise.');
      setNovo((n) => ({ ...n, inicio: '', fim: '' }));
      carregar();
    } catch (e) { toast(e.message, 'err'); }
  }

  async function cancelar(id) {
    try {
      await api('POST', `/api/pedidos/${id}/cancelar`);
      toast('Pedido cancelado.');
      carregar();
    } catch (e) { toast(e.message, 'err'); }
  }

  function nomeAuto(a) {
    return a ? `${a.marca} ${a.modelo}` : '—';
  }
  function dono(a) {
    return a.proprietario.tipo === 'cliente'
      ? (a.proprietario.usuario?.nome || 'Cliente')
      : `${a.proprietario.nome} · ${a.proprietario.tipo}`;
  }

  return (
    <div>
      <Topbar papel="cliente" nome={eu.nome || eu.email} onSair={onSair} />
      <main className="wrap">

        <section className="block">
          <h2>Novo pedido</h2>
          <p className="hint">Escolha um carro e o período. A locadora analisa e responde.</p>
          <div className="panel">
            <label>Automóvel</label>
            <select value={novo.automovel} onChange={(e) => setNovo({ ...novo, automovel: e.target.value })}>
              {automoveis.map((a) => <option key={a._id} value={a._id}>{nomeAuto(a)} · {a.placa}</option>)}
            </select>
            <div className="row">
              <div><label>Retirada</label><input type="date" value={novo.inicio} onChange={(e) => setNovo({ ...novo, inicio: e.target.value })} /></div>
              <div><label>Devolução</label><input type="date" value={novo.fim} onChange={(e) => setNovo({ ...novo, fim: e.target.value })} /></div>
            </div>
            <div className="actions"><button className="ok" onClick={criarPedido}>Solicitar aluguel</button></div>
          </div>
        </section>

        <section className="block">
          <h2>Meus pedidos</h2>
          <div className="panel">
            <table>
              <thead><tr><th>Carro</th><th>Período</th><th>Status</th><th>Parecer</th><th></th></tr></thead>
              <tbody>
                {pedidos.length === 0 && <tr><td colSpan="5" className="empty">Você ainda não fez pedidos.</td></tr>}
                {pedidos.map((p) => {
                  const pode = p.status !== 'cancelado' && p.status !== 'contrato_em_execucao';
                  return (
                    <tr key={p._id}>
                      <td>{nomeAuto(p.automovel)}</td>
                      <td>{formatarData(p.periodo?.inicio)} – {formatarData(p.periodo?.fim)}</td>
                      <td><Status valor={p.status} /></td>
                      <td className="tag">{p.avaliacao ? `${p.avaliacao.parecer}: ${p.avaliacao.observacao}` : '—'}</td>
                      <td>{pode && <button className="danger sm" onClick={() => cancelar(p._id)}>Cancelar</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="block">
          <h2>Carros disponíveis</h2>
          <div className="panel">
            <table>
              <thead><tr><th>Marca</th><th>Modelo</th><th>Ano</th><th>Placa</th><th>Dono</th></tr></thead>
              <tbody>
                {automoveis.length === 0 && <tr><td colSpan="5" className="empty">Nenhum carro cadastrado.</td></tr>}
                {automoveis.map((a) => (
                  <tr key={a._id}>
                    <td>{a.marca}</td><td>{a.modelo}</td><td>{a.ano}</td><td>{a.placa}</td><td className="tag">{dono(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="block">
          <h2>Meus dados</h2>
          <div className="panel">
            <div className="row">
              <div><label>Nome</label><input value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} /></div>
              <div><label>Profissão</label><input value={dados.profissao} onChange={(e) => setDados({ ...dados, profissao: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>CPF</label><input value={dados.cpf} onChange={(e) => setDados({ ...dados, cpf: e.target.value })} /></div>
              <div><label>RG</label><input value={dados.rg} onChange={(e) => setDados({ ...dados, rg: e.target.value })} /></div>
            </div>
            <label>Endereço</label>
            <input value={dados.endereco} onChange={(e) => setDados({ ...dados, endereco: e.target.value })} />
            {(eu.vinculos || []).length > 0 &&
              <p className="tag" style={{ marginTop: 10 }}>
                Renda: {eu.vinculos.map((v) => `${v.entidadeEmpregadora} (R$ ${v.rendimento})`).join(', ')}
              </p>}
            <div className="actions"><button onClick={salvar}>Salvar dados</button></div>
          </div>
        </section>

      </main>
      {Toast}
    </div>
  );
}

window.Cliente = Cliente;

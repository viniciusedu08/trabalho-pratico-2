/* Painel do agente: pedidos para analisar, cadastro de carro e crédito (banco). */
function Agente({ usuario, onSair }) {
  const { useState, useEffect } = React;
  const { api, formatarData } = window.Lib;
  const { Topbar, Status, Modal } = window.UI;
  const [Toast, toast] = window.UI.useToast();

  const ehBanco = usuario.tipoAgente === 'banco';
  const [pedidos, setPedidos] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [carro, setCarro] = useState({ marca: '', modelo: '', ano: '', placa: '', matricula: '', propTipo: 'empresa', propNome: '' });
  const [avaliando, setAvaliando] = useState(null); // pedido em avaliação
  const [parecer, setParecer] = useState('aprovado');
  const [obs, setObs] = useState('');

  async function carregar() {
    try {
      setPedidos(await api('GET', '/api/pedidos'));
      if (ehBanco) setContratos(await api('GET', '/api/contratos'));
    } catch (e) { toast(e.message, 'err'); }
  }
  useEffect(() => { carregar(); }, []);

  async function cadastrarCarro() {
    try {
      await api('POST', '/api/automoveis', {
        marca: carro.marca, modelo: carro.modelo, ano: Number(carro.ano),
        placa: carro.placa, matricula: carro.matricula,
        proprietario: { tipo: carro.propTipo, nome: carro.propNome }
      });
      toast('Carro cadastrado.');
      setCarro({ marca: '', modelo: '', ano: '', placa: '', matricula: '', propTipo: 'empresa', propNome: '' });
    } catch (e) { toast(e.message, 'err'); }
  }

  async function confirmarAvaliacao() {
    try {
      await api('POST', `/api/pedidos/${avaliando._id}/avaliar`, { parecer, observacao: obs });
      setAvaliando(null); setObs('');
      toast('Avaliação registrada.');
      carregar();
    } catch (e) { toast(e.message, 'err'); }
  }

  async function executar(id) {
    try {
      await api('POST', `/api/pedidos/${id}/executar`);
      toast('Contrato em execução.');
      carregar();
    } catch (e) { toast(e.message, 'err'); }
  }

  const nomeAuto = (a) => a ? `${a.marca} ${a.modelo}` : '—';
  const nomeCliente = (p) => p.cliente?.nome || p.cliente?.email || '—';

  return (
    <div>
      <Topbar papel={`agente · ${usuario.tipoAgente}`} nome={usuario.razaoSocial || usuario.email} onSair={onSair} />
      <main className="wrap">

        <section className="block">
          <h2>Pedidos</h2>
          <p className="hint">Analise os pedidos em aberto e atualize o status.</p>
          <div className="panel">
            <table>
              <thead><tr><th>Cliente</th><th>Carro</th><th>Período</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {pedidos.length === 0 && <tr><td colSpan="5" className="empty">Nenhum pedido no momento.</td></tr>}
                {pedidos.map((p) => (
                  <tr key={p._id}>
                    <td>{nomeCliente(p)}</td>
                    <td>{nomeAuto(p.automovel)}</td>
                    <td>{formatarData(p.periodo?.inicio)} – {formatarData(p.periodo?.fim)}</td>
                    <td><Status valor={p.status} /></td>
                    <td>
                      {p.status === 'em_analise' &&
                        <button className="sm" onClick={() => { setAvaliando(p); setParecer('aprovado'); setObs(''); }}>Avaliar</button>}
                      {p.status === 'aprovado' &&
                        <button className="ok sm" onClick={() => executar(p._id)}>Executar contrato</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="block">
          <h2>Cadastrar carro</h2>
          <div className="panel">
            <div className="row">
              <div><label>Marca</label><input value={carro.marca} onChange={(e) => setCarro({ ...carro, marca: e.target.value })} /></div>
              <div><label>Modelo</label><input value={carro.modelo} onChange={(e) => setCarro({ ...carro, modelo: e.target.value })} /></div>
              <div><label>Ano</label><input type="number" value={carro.ano} onChange={(e) => setCarro({ ...carro, ano: e.target.value })} /></div>
            </div>
            <div className="row">
              <div><label>Placa</label><input value={carro.placa} onChange={(e) => setCarro({ ...carro, placa: e.target.value })} /></div>
              <div><label>Matrícula</label><input value={carro.matricula} onChange={(e) => setCarro({ ...carro, matricula: e.target.value })} /></div>
            </div>
            <div className="row">
              <div>
                <label>Dono</label>
                <select value={carro.propTipo} onChange={(e) => setCarro({ ...carro, propTipo: e.target.value })}>
                  <option value="empresa">Empresa</option>
                  <option value="banco">Banco</option>
                </select>
              </div>
              <div><label>Nome do dono</label><input value={carro.propNome} onChange={(e) => setCarro({ ...carro, propNome: e.target.value })} /></div>
            </div>
            <div className="actions"><button onClick={cadastrarCarro}>Cadastrar carro</button></div>
          </div>
        </section>

        {ehBanco && (
          <section className="block">
            <h2>Contratos de crédito</h2>
            <p className="hint">Disponível apenas para agentes do tipo banco.</p>
            <div className="panel">
              <table>
                <thead><tr><th>Pedido</th><th>Valor</th><th>Prazo</th><th>Situação</th></tr></thead>
                <tbody>
                  {contratos.length === 0 && <tr><td colSpan="4" className="empty">Nenhum contrato.</td></tr>}
                  {contratos.map((c) => (
                    <tr key={c._id}>
                      <td className="tag">{c.pedido?._id || c.pedido}</td>
                      <td>R$ {c.valorFinanciado}</td>
                      <td>{c.prazoMeses} meses</td>
                      <td>{c.situacao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {avaliando && (
        <Modal titulo={`Avaliar pedido de ${nomeCliente(avaliando)}`} onFechar={() => setAvaliando(null)}>
          <label>Parecer</label>
          <select value={parecer} onChange={(e) => setParecer(e.target.value)}>
            <option value="aprovado">Aprovar</option>
            <option value="reprovado">Reprovar</option>
          </select>
          <label>Justificativa</label>
          <textarea rows="3" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Explique a decisão" />
          <div className="actions">
            <button className="ok" onClick={confirmarAvaliacao}>Confirmar</button>
            <button className="ghost" onClick={() => setAvaliando(null)}>Voltar</button>
          </div>
        </Modal>
      )}
      {Toast}
    </div>
  );
}

window.Agente = Agente;

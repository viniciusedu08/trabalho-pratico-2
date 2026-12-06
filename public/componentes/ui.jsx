/* Componentes de UI reutilizados pelas páginas. Expostos em window.UI. */
const { useState, useEffect, useCallback } = React;

function Topbar({ papel, nome, onSair }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="mark">🚗</span>
        <span>Locadora <span className="sub">· {papel}</span></span>
      </div>
      <div className="whoami">
        <span>{nome}</span>
        <button className="ghost sm" onClick={onSair}>Sair</button>
      </div>
    </header>
  );
}

function Status({ valor }) {
  return <span className={'status ' + valor}>{window.Lib.rotuloStatus[valor] || valor}</span>;
}

// Hook simples de toast (mensagem efêmera no canto).
function useToast() {
  const [toast, setToast] = useState(null);
  const mostrar = useCallback((texto, tipo = 'ok') => {
    setToast({ texto, tipo });
    setTimeout(() => setToast(null), 3000);
  }, []);
  const elemento = toast ? <div className={'toast ' + (toast.tipo === 'err' ? 'err' : 'ok')}>{toast.texto}</div> : null;
  return [elemento, mostrar];
}

function Modal({ titulo, children, onFechar }) {
  return (
    <div className="overlay" onClick={onFechar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{titulo}</h3>
        {children}
      </div>
    </div>
  );
}

window.UI = { Topbar, Status, useToast, Modal };

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { TIPOS } from '../lib/vinhos';
import { irPara } from '../lib/scroll';
import { useTema } from '../lib/tema';
import { IconeLua, IconeSol } from './Icones';

const SECOES = [
  { id: 'inicio', rotulo: 'Início' },
  { id: 'historia', rotulo: 'Nossa história' },
  { id: 'adega', rotulo: 'Destaques' },
  { id: 'loja', rotulo: 'Visite a loja' }
];

// Letras que rolam no hover (como no site atual): cada letra sobe e a cópia dourada entra.
function Rolante({ texto }: { texto: string }) {
  return (
    <span className="rolante" aria-hidden>
      {[...texto].map((l, i) => (
        <span key={i} style={{ '--i': i } as React.CSSProperties}>
          {l}
        </span>
      ))}
    </span>
  );
}

export function Cabecalho() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  const { tema, alternar } = useTema();
  const local = useLocation();
  const navegar = useNavigate();
  const naHome = local.pathname === '/';

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 40);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => window.removeEventListener('scroll', aoRolar);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-aberto', aberto);
  }, [aberto]);

  const irSecao = (id: string) => {
    setAberto(false);
    if (naHome) irPara(id === 'inicio' ? 0 : `#${id}`);
    else navegar(`/#${id}`);
  };

  return (
    <header className={`cabecalho ${rolou || !naHome ? 'solido' : ''} ${aberto ? 'aberto' : ''}`}>
      <div className="cabecalho-faixa">
        <Link to="/" className="marca" aria-label="Vini Vinhos - início" onClick={() => setAberto(false)}>
          <img src="/img/logo.png" alt="Vini Vinhos" width={64} height={64} />
          <span>Vini Vinhos</span>
        </Link>

        <nav className="nav" aria-label="Navegação principal">
          {SECOES.map(s => (
            <button key={s.id} type="button" className="nav-link" onClick={() => irSecao(s.id)}>
              <span className="sr-only">{s.rotulo}</span>
              <Rolante texto={s.rotulo} />
            </button>
          ))}
          <div className="nav-grupo">
            <Link to="/catalogo" className="nav-link">
              <span className="sr-only">Catálogo</span>
              <Rolante texto="Catálogo" />
            </Link>
            <div className="nav-painel">
              <div className="nav-painel-dentro">
                <p className="nav-painel-titulo">Por tipo</p>
                {TIPOS.map(t => (
                  <Link key={t.id} to={`/catalogo?tipo=${t.id}`}>
                    <i style={{ background: t.cor }} aria-hidden />
                    <strong>{t.plural}</strong>
                    <span>{t.frase}</span>
                  </Link>
                ))}
                <Link to="/catalogo" className="nav-painel-todos">
                  Ver todos os rótulos →
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="cabecalho-acoes">
          <button
            type="button"
            className="botao-tema"
            onClick={e => alternar(e.currentTarget)}
            aria-label={tema === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={tema}
                className="botao-tema-icone"
                initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {tema === 'dark' ? <IconeSol /> : <IconeLua />}
              </motion.span>
            </AnimatePresence>
          </button>
          <Link to="/catalogo" className="botao botao-ouro botao-pequeno nav-cta">
            Ver catálogo
          </Link>
          <button type="button" className="hamburguer" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} aria-expanded={aberto} onClick={() => setAberto(a => !a)}>
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {aberto && (
          <motion.nav
            className="menu-celular"
            aria-label="Menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            {[...SECOES, { id: 'catalogo', rotulo: 'Catálogo' }].map((s, i) => (
              <motion.button
                key={s.id}
                type="button"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.06, duration: 0.5 }}
                onClick={() => (s.id === 'catalogo' ? (setAberto(false), navegar('/catalogo')) : irSecao(s.id))}
              >
                <small>0{i + 1}</small>
                {s.rotulo}
              </motion.button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

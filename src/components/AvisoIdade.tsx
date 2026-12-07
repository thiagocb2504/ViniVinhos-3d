import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const CHAVE = 'vv-maior-idade';

const jaConfirmou = () => {
  try {
    return localStorage.getItem(CHAVE) === 'sim';
  } catch {
    return false;
  }
};

// Venda só para maiores de 18: pergunta uma vez e lembra no navegador.
export function AvisoIdade() {
  const [visivel, setVisivel] = useState(() => !jaConfirmou());
  const [recusou, setRecusou] = useState(false);

  const confirmar = () => {
    try {
      localStorage.setItem(CHAVE, 'sim');
    } catch {
      /* navegação privada */
    }
    setVisivel(false);
  };

  return (
    <AnimatePresence>
      {visivel && (
        <motion.div className="idade-fundo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }}>
          <motion.div
            className="idade-caixa"
            role="dialog"
            aria-modal="true"
            aria-labelledby="idade-titulo"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <img src="/img/logo.png" alt="" width={72} height={72} />
            <p className="sobretitulo">Bem-vindo à Vini Vinhos</p>
            <h2 id="idade-titulo">Você tem 18 anos ou mais?</h2>
            {recusou ? (
              <p className="suave">Este site é destinado a maiores de 18 anos. Volte quando puder brindar com a gente.</p>
            ) : (
              <div className="idade-botoes">
                <button type="button" className="botao botao-ouro" onClick={confirmar} autoFocus>
                  Sim, tenho 18+
                </button>
                <button type="button" className="botao botao-linha" onClick={() => setRecusou(true)}>
                  Não
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

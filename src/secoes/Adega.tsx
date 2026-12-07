import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Revelar } from '../components/Revelar';
import { IconeSeta, IconeWhatsApp } from '../components/Icones';
import { dinheiro, destaques, linkWhatsApp, precoAtual, type Vinho } from '../lib/vinhos';
import { menosMovimento } from '../lib/scroll';
import type { ControleRoda } from '../three/CenaAdega';

const CenaAdega = lazy(() => import('../three/CenaAdega'));

export function Adega({ vinhos }: { vinhos: Vinho[] }) {
  const lista = useMemo(() => destaques(vinhos, 12), [vinhos]);
  const roda = useRef<ControleRoda>({ alvo: 0, atual: 0, arrastando: false });
  const palco = useRef<HTMLDivElement>(null);
  const [ativo, setAtivo] = useState(0);
  const [visivel, setVisivel] = useState(false);
  const reduzido = useMemo(menosMovimento, []);
  const passo = (Math.PI * 2) / Math.max(lista.length, 1);

  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { rootMargin: '200px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Gira sozinha devagar enquanto ninguém mexe.
  useEffect(() => {
    if (!visivel || reduzido) return;
    let parado = 0;
    const id = setInterval(() => {
      if (roda.current.arrastando) return;
      if (++parado >= 4) {
        roda.current.alvo -= passo;
        parado = 0;
      }
    }, 1000);
    const reiniciar = () => (parado = -6);
    const el = palco.current;
    el?.addEventListener('pointerdown', reiniciar);
    return () => {
      clearInterval(id);
      el?.removeEventListener('pointerdown', reiniciar);
    };
  }, [visivel, reduzido, passo]);

  // Arrastar com mouse ou dedo; ao soltar, encaixa na garrafa mais próxima.
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    let x0 = 0;
    let alvo0 = 0;
    const descer = (e: PointerEvent) => {
      roda.current.arrastando = true;
      x0 = e.clientX;
      alvo0 = roda.current.alvo;
    };
    const mover = (e: PointerEvent) => {
      if (!roda.current.arrastando) return;
      roda.current.alvo = alvo0 + ((e.clientX - x0) / el.clientWidth) * Math.PI * 1.4;
    };
    const subir = () => {
      if (!roda.current.arrastando) return;
      roda.current.arrastando = false;
      roda.current.alvo = Math.round(roda.current.alvo / passo) * passo;
    };
    el.addEventListener('pointerdown', descer);
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', subir);
    return () => {
      el.removeEventListener('pointerdown', descer);
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', subir);
    };
  }, [passo]);

  const girar = (direcao: number) => {
    roda.current.alvo = Math.round(roda.current.alvo / passo) * passo - direcao * passo;
  };

  // Clique numa garrafa: leva até ela pelo caminho mais curto.
  const irAte = (i: number) => {
    const n = lista.length;
    const atual = Math.round(-roda.current.alvo / passo);
    let diff = (((i - atual) % n) + n) % n;
    if (diff > n / 2) diff -= n;
    roda.current.alvo -= diff * passo;
  };

  const vinho = lista[ativo];

  return (
    <section className="secao adega" id="adega">
      <div className="container">
        <Revelar className="cabeca-secao">
          <div>
            <p className="sobretitulo">Seleção da casa</p>
            <h2>A adega gira. Escolha a sua.</h2>
          </div>
          <Link className="link-texto" to="/catalogo">
            Ver catálogo completo <span aria-hidden>→</span>
          </Link>
        </Revelar>
      </div>

      <div className="adega-palco" ref={palco} aria-label="Carrossel 3D de vinhos em destaque. Arraste ou use as setas." role="region">
        {lista.length > 0 && (
          <Suspense fallback={<div className="adega-carregando">Abrindo a adega…</div>}>
            <CenaAdega vinhos={lista} roda={roda} aoMudar={setAtivo} aoClicar={irAte} ativa={visivel} reduzido={reduzido} />
          </Suspense>
        )}
        <p className="adega-dica" aria-hidden>
          ← arraste para girar →
        </p>
      </div>

      <div className="container adega-info">
        <button type="button" className="seta" onClick={() => girar(-1)} aria-label="Vinho anterior">
          <IconeSeta direcao="esquerda" />
        </button>

        <div className="adega-ficha" aria-live="polite">
          <AnimatePresence mode="wait">
            {vinho && (
              <motion.div
                key={vinho.id}
                initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                transition={{ duration: 0.35 }}
              >
                <p className="ficha-tipo">
                  {vinho.tipo} · {vinho.origem}
                </p>
                <h3>{vinho.nome}</h3>
                <p className="ficha-uva">
                  {vinho.uva} · {vinho.safra}
                </p>
                <div className="ficha-acoes">
                  <strong className="ficha-preco">{dinheiro(precoAtual(vinho))}</strong>
                  <a className="botao botao-ouro botao-pequeno" href={linkWhatsApp(vinho)} target="_blank" rel="noopener">
                    <IconeWhatsApp /> Pedir
                  </a>
                  <Link className="link-texto" to={`/catalogo?vinho=${vinho.slug}`}>
                    Detalhes
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button type="button" className="seta" onClick={() => girar(1)} aria-label="Próximo vinho">
          <IconeSeta />
        </button>
      </div>
    </section>
  );
}

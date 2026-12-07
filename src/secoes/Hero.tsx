import { Fragment, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { irPara, menosMovimento } from '../lib/scroll';
import type { Vinho } from '../lib/vinhos';

const CenaHero = lazy(() => import('../three/CenaHero'));

// Título que entra palavra por palavra.
function Palavras({ texto, atraso = 0 }: { texto: string; atraso?: number }) {
  return (
    <>
      {texto.split(' ').map((p, i) => (
        <Fragment key={i}>
        <span className="palavra">
          <motion.span
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ delay: atraso + i * 0.06, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            {p}
          </motion.span>
        </span>{' '}
        </Fragment>
      ))}
    </>
  );
}

export function Hero({ vinhos }: { vinhos: Vinho[] }) {
  const secao = useRef<HTMLElement>(null);
  const progresso = useRef(0);
  const [ativa, setAtiva] = useState(true);
  const reduzido = useMemo(menosMovimento, []);

  const numeros = useMemo(() => {
    const paises = new Set(vinhos.map(v => v.pais.toLowerCase()));
    return { rotulos: vinhos.length, paises: paises.size };
  }, [vinhos]);

  // Só desenha a cena 3D enquanto o topo está na tela.
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setAtiva(e.isIntersecting), { rootMargin: '100px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useGSAP(
    () => {
      const gatilho = { trigger: secao.current, start: 'top top', end: 'bottom bottom' };
      ScrollTrigger.create({ ...gatilho, onUpdate: s => (progresso.current = s.progress) });

      // Capítulos do texto, no mesmo compasso da garrafa (CenaHero: 3 quadros).
      const tl = gsap.timeline({ scrollTrigger: { ...gatilho, scrub: reduzido ? true : 0.6 }, defaults: { ease: 'power2.inOut' } });
      tl.to('.cap-1', { autoAlpha: 0, y: -60, duration: 0.18 }, 0.12)
        .fromTo('.cap-2', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.3)
        .to('.cap-2', { autoAlpha: 0, y: -60, duration: 0.16 }, 0.58)
        .fromTo('.cap-3', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.76)
        .fromTo('.hero-foto', { autoAlpha: 0, scale: 1.15 }, { autoAlpha: 1, scale: 1, duration: 0.3 }, 0.66)
        .to('.hero-dica', { autoAlpha: 0, duration: 0.05 }, 0.02)
        .fromTo('.hero-barra i', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, 0);
    },
    { scope: secao }
  );

  return (
    <section className="hero" id="inicio" ref={secao}>
      <div className="hero-palco">
        <div className="hero-foto" aria-hidden>
          <img src="/img/visaoAmplaEntrada.jpeg" alt="" />
        </div>
        <div className="hero-brilho" aria-hidden />

        <div className="hero-canvas">
          <Suspense fallback={null}>
            <CenaHero progresso={progresso} ativa={ativa} reduzido={reduzido} />
          </Suspense>
        </div>

        <div className="container hero-capitulos">
          <div className="capitulo cap-1">
            <motion.p className="sobretitulo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1 }}>
              Vinhos & Espumantes • Brasília
            </motion.p>
            <h1>
              <Palavras texto="O vinho certo muda o jeito de viver o momento." atraso={0.4} />
            </h1>
            <motion.p className="hero-texto" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.9 }}>
              Rótulos nacionais e importados escolhidos com cuidado, para quem gosta de descobrir bons vinhos sem complicação.
            </motion.p>
            <motion.div className="botoes" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.9 }}>
              <Link className="botao botao-ouro" to="/catalogo">
                Explorar catálogo
              </Link>
              <button className="botao botao-linha" type="button" onClick={() => irPara('#historia')}>
                Conhecer a Vini Vinhos
              </button>
            </motion.div>
          </div>

          <div className="capitulo cap-2 lado-direito">
            <p className="sobretitulo">Seleção cuidadosa</p>
            <h2>Cada garrafa da prateleira foi escolhida uma a uma.</h2>
            <dl className="numeros">
              <div>
                <dt>{numeros.rotulos || '300'}+</dt>
                <dd>rótulos no catálogo</dd>
              </div>
              <div>
                <dt>{numeros.paises || '10'}</dt>
                <dd>países de origem</dd>
              </div>
              <div>
                <dt>2018</dt>
                <dd>abrindo garrafas na Asa Norte</dd>
              </div>
            </dl>
          </div>

          <div className="capitulo cap-3">
            <p className="sobretitulo">Loja física · 102 Norte</p>
            <h2>Venha conversar, provar e escolher com calma.</h2>
            <p className="hero-texto">Conte a ocasião e quanto quer investir. A gente ajuda a encontrar o vinho certo.</p>
            <div className="botoes">
              <button className="botao botao-ouro" type="button" onClick={() => irPara('#loja')}>
                Como chegar
              </button>
              <button className="botao botao-linha" type="button" onClick={() => irPara('#adega')}>
                Ver destaques
              </button>
            </div>
          </div>
        </div>

        <div className="hero-dica" aria-hidden>
          <span>Role para descobrir</span>
          <i />
        </div>
        <div className="hero-barra" aria-hidden>
          <i />
        </div>
      </div>
    </section>
  );
}

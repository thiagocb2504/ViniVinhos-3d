import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export const menosMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export let lenis: Lenis | null = null;

// Uma fonte de rolagem só: o Lenis suaviza e avisa o ScrollTrigger a cada passo,
// e os dois andam no mesmo relógio (o ticker do GSAP).
export function useRolagemSuave() {
  useEffect(() => {
    if (menosMovimento()) return;
    const instancia = new Lenis({ lerp: 0.1, anchors: { offset: -90 } });
    lenis = instancia;
    instancia.on('scroll', ScrollTrigger.update);
    const passo = (tempo: number) => instancia.raf(tempo * 1000);
    gsap.ticker.add(passo);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(passo);
      instancia.destroy();
      lenis = null;
    };
  }, []);
}

export function irPara(alvo: string | number) {
  if (lenis) lenis.scrollTo(alvo, { offset: typeof alvo === 'string' ? -90 : 0 });
  else if (typeof alvo === 'number') window.scrollTo({ top: alvo });
  else document.querySelector(alvo)?.scrollIntoView({ behavior: 'smooth' });
}

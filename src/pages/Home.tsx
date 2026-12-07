import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useVinhos } from '../lib/useVinhos';
import { irPara } from '../lib/scroll';
import { Hero } from '../secoes/Hero';
import { Historia } from '../secoes/Historia';
import { Adega } from '../secoes/Adega';
import { Experiencia } from '../secoes/Experiencia';
import { ComoComprar } from '../secoes/ComoComprar';
import { Loja } from '../secoes/Loja';

export default function Home() {
  const { vinhos } = useVinhos();
  const { hash } = useLocation();

  // Vindo do catálogo com "/#loja": espera o layout assentar e rola até a seção.
  useEffect(() => {
    if (!hash) return;
    const id = setTimeout(() => {
      ScrollTrigger.refresh();
      irPara(hash);
    }, 300);
    return () => clearTimeout(id);
  }, [hash]);

  // Quando o catálogo chega, a altura das seções muda: recalcula os gatilhos.
  useEffect(() => {
    if (vinhos.length) requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [vinhos.length]);

  return (
    <main>
      <Hero vinhos={vinhos} />
      <Historia />
      <Adega vinhos={vinhos} />
      <Experiencia />
      <ComoComprar />
      <Loja />
    </main>
  );
}

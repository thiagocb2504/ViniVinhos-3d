import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cabecalho } from './components/Cabecalho';
import { Rodape } from './components/Rodape';
import { BotaoWhatsApp } from './components/BotaoWhatsApp';
import { AvisoIdade } from './components/AvisoIdade';
import { lenis, useRolagemSuave } from './lib/scroll';
import Home from './pages/Home';
import { Seguro } from './components/Seguro';

const Catalogo = lazy(() => import('./pages/Catalogo'));
const Vitrine = lazy(() => import('./pages/Vitrine'));

function TopoAoTrocarPagina() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, hash]);
  return null;
}

export default function App() {
  useRolagemSuave();
  return (
    <>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <TopoAoTrocarPagina />
      <Cabecalho />
      <div id="conteudo">
        <Suspense fallback={<div className="carregando-pagina" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Seguro nome="Catálogo"><Catalogo /></Seguro>} />
            <Route path="/garrafa" element={<Seguro nome="Vitrine"><Vitrine /></Seguro>} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </div>
      <Rodape />
      <BotaoWhatsApp />
      <AvisoIdade />
    </>
  );
}

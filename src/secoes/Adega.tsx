import { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Revelar } from '../components/Revelar';
import { criarCarrossel } from '../lib/carrossel';
import { destaques, dinheiro, precoAtual, type Vinho } from '../lib/vinhos';
import { FundoAdega } from './FundoAdega';

// O carrossel 3D do site atual (js/carrossel.js), sobre a parede de adega.
export function Adega({ vinhos }: { vinhos: Vinho[] }) {
  const lista = useMemo(() => destaques(vinhos, 12), [vinhos]);
  const anel = useRef<HTMLDivElement>(null);
  const navegar = useNavigate();

  useEffect(() => {
    const el = anel.current;
    if (!el || !lista.length) return;
    const toque = window.matchMedia('(pointer: coarse)').matches;
    const carrossel = criarCarrossel(
      el,
      lista.map(v => ({
        src: v.imagem,
        alt: v.nome,
        title: v.nome,
        subtitle: [v.tipo, v.origem, dinheiro(precoAtual(v))].filter(Boolean).join(' · '),
        href: `/catalogo?vinho=${encodeURIComponent(v.slug)}`
      })),
      {
        label: 'Rótulos em destaque',
        hint: toque ? 'Toque em um rótulo para ver os detalhes' : 'Clique em um rótulo para ver os detalhes',
        onSelect: (_item, i) => navegar(`/catalogo?vinho=${encodeURIComponent(lista[i].slug)}`)
      }
    );
    return () => carrossel.destroy();
  }, [lista, navegar]);

  return (
    <section className="secao adega" id="adega">
      <FundoAdega />
      <div className="container adega-conteudo">
        <Revelar className="cabeca-secao">
          <div>
            <p className="sobretitulo">Seleção da casa</p>
            <h2>Alguns rótulos para começar.</h2>
          </div>
          <Link className="link-texto" to="/catalogo">
            Ver catálogo completo <span aria-hidden>→</span>
          </Link>
        </Revelar>
        <div ref={anel} className="carrossel" aria-busy={!lista.length} />
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

type Tema = 'dark' | 'light';
const CHAVE = 'vv-tema';

const inicial = (): Tema => {
  try {
    return localStorage.getItem(CHAVE) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

const aplicar = (tema: Tema) => {
  document.documentElement.dataset.theme = tema;
  try {
    localStorage.setItem(CHAVE, tema);
  } catch {
    /* navegação privada */
  }
};

// Escuro é o padrão da marca; a escolha fica salva no navegador (mesma chave do site atual).
export function useTema() {
  const [tema, setTema] = useState<Tema>(inicial);
  useEffect(() => aplicar(tema), [tema]);

  // Troca com efeito: o tema novo se espalha em círculo a partir do botão,
  // com uma borda dourada acompanhando (View Transitions API).
  const alternar = (origem?: HTMLElement | null) => {
    const novo: Tema = tema === 'dark' ? 'light' : 'dark';
    let anel: HTMLDivElement | null = null;
    const trocar = (comAnel = false) => {
      flushSync(() => setTema(novo));
      aplicar(novo);
      if (comAnel) document.body.append((anel = criarAnel()));
    };

    const semEfeito = !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (semEfeito) {
      trocar();
      return;
    }

    const caixa = origem?.getBoundingClientRect();
    const x = caixa ? caixa.left + caixa.width / 2 : window.innerWidth - 60;
    const y = caixa ? caixa.top + caixa.height / 2 : 40;
    const raio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const raiz = document.documentElement;
    raiz.style.setProperty('--vt-x', `${x}px`);
    raiz.style.setProperty('--vt-y', `${y}px`);
    // O anel: um círculo dourado do tamanho final, que a animação faz crescer
    // junto com a borda do recorte (mesma curva, mesma duração).
    const criarAnel = () => {
      const el = document.createElement('div');
      el.className = 'anel-tema';
      el.style.cssText = `left:${x - raio}px;top:${y - raio}px;width:${raio * 2}px;height:${raio * 2}px`;
      return el;
    };

    const curva = 'cubic-bezier(0.76, 0, 0.24, 1)';
    const duracao = 1000;
    const transicao = document.startViewTransition(() => trocar(true));
    transicao.ready.then(() => {
      raiz.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
        { duration: duracao, easing: curva, pseudoElement: '::view-transition-new(root)' }
      );
      // A página antiga recua um pouco, como se a nova chegasse por cima.
      raiz.animate(
        { transform: ['scale(1)', 'scale(0.97)'], filter: ['brightness(1)', 'brightness(0.7)'] },
        { duration: duracao, easing: curva, pseudoElement: '::view-transition-old(root)' }
      );
      raiz.animate(
        { transform: ['scale(0)', 'scale(1)'], opacity: [1, 1, 0] },
        { duration: duracao, easing: curva, pseudoElement: '::view-transition-new(anel-tema)' }
      );
    });
    transicao.finished.finally(() => anel?.remove());
  };

  return { tema, alternar };
}

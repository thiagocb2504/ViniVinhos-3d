import { useEffect, useState } from 'react';

type Tema = 'dark' | 'light';
const CHAVE = 'vv-tema';

const inicial = (): Tema => {
  try {
    return localStorage.getItem(CHAVE) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

// Escuro é o padrão da marca; a escolha fica salva no navegador (mesma chave do site atual).
export function useTema() {
  const [tema, setTema] = useState<Tema>(inicial);
  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    try {
      localStorage.setItem(CHAVE, tema);
    } catch {
      /* navegação privada */
    }
  }, [tema]);
  return { tema, alternar: () => setTema(t => (t === 'dark' ? 'light' : 'dark')) };
}

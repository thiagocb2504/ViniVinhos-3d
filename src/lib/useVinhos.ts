import { useEffect, useState } from 'react';
import { carregarVinhos, type Vinho } from './vinhos';

export function useVinhos() {
  const [estado, setEstado] = useState<{ vinhos: Vinho[]; carregando: boolean; origem: 'ao-vivo' | 'copia' | null }>({
    vinhos: [],
    carregando: true,
    origem: null
  });

  useEffect(() => {
    let ativo = true;
    carregarVinhos().then(({ vinhos, origem }) => {
      if (ativo) setEstado({ vinhos, carregando: false, origem });
    });
    return () => {
      ativo = false;
    };
  }, []);

  return estado;
}

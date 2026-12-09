import { Component, type ReactNode } from 'react';

// Se uma seção quebrar, só ela some: o resto da página continua aparecendo.
export class Seguro extends Component<{ nome: string; children: ReactNode }, { erro: boolean }> {
  state = { erro: false };

  static getDerivedStateFromError() {
    return { erro: true };
  }

  componentDidCatch(erro: unknown) {
    console.error(`A seção "${this.props.nome}" falhou e foi escondida.`, erro);
  }

  render() {
    return this.state.erro ? null : this.props.children;
  }
}

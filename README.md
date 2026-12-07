# Vini Vinhos — redesign (React + 3D)

Versão nova do site com animações 3D, só para rodar localmente. O site no ar continua sendo o repositório `ViniVinhos`; o projeto antigo do redesign fica em `ViniVinhos-redesign`.

## Rodar

```bash
cd ViniVinhos-3d
npm install
npm run dev
```

Abra http://localhost:5173.

## Tecnologias

- **Vite + React 19 + TypeScript**
- **React Three Fiber + drei (three.js)**: garrafa 3D feita em código no topo e a "adega" que gira com as fotos reais das garrafas
- **GSAP ScrollTrigger + Lenis**: rolagem suave e a história do topo guiada pela rolagem
- **Motion**: entradas das seções, cartões com inclinação 3D, ficha do vinho, menu
- **React Router**: páginas `/` e `/catalogo` (`?tipo=tinto`, `?vinho=<slug>`)

## Dados

O catálogo vem de `/api/vinhos` do site no ar (o Vite repassa a chamada para vinivinhos.com.br).
Sem internet, usa a cópia em `src/data/vinhos-snapshot.json`. Para atualizar a cópia:

```bash
npm run snapshot
```

As regras de "vinho completo", promoção e esgotado são as mesmas do site atual (`src/lib/vinhos.ts`).

## Estrutura

```
src/
  three/      cenas 3D (Garrafa, CenaHero, CenaAdega)
  secoes/     seções da home (Hero, Historia, Adega, Experiencia, ComoComprar, Loja)
  pages/      Home e Catalogo
  components/ cabeçalho, rodapé, aviso de idade, botão do WhatsApp
  lib/        catálogo, rolagem, tema, horário
  styles/     global.css (paleta escura e clara do site atual)
```

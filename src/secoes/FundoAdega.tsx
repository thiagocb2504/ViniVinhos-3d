import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

/* Fundo no clima da loja: a parede de adega de madeira da Vini Vinhos,
   com as estantes em losango (X) cheias de garrafas deitadas — só os
   fundos aparecem — e os focos de luz quente que descem do teto. */
export function FundoAdega() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  const celula = 126; // lado do quadrado antes de girar 45° (vira losango)
  const tabua = 13;
  const bloco = celula * 2; // 2×2 nichos, cada um com garrafas diferentes

  // Garrafas empilhadas 3×3 em cada nicho; alguns lugares vazios e vidros variados.
  const sorte = (n: number) => {
    const x = Math.sin(n * 91.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const vidros = ['url(#vidro-verde)', 'url(#vidro-ambar)', 'url(#vidro-escuro)'];
  const garrafas: { x: number; y: number; vidro: string }[] = [];
  for (let n = 0; n < 4; n++) {
    const ox = (n % 2) * celula + tabua;
    const oy = Math.floor(n / 2) * celula + tabua;
    for (let i = 0; i < 9; i++) {
      const k = n * 9 + i;
      if (sorte(k) < 0.1) continue;
      const passo = (celula - tabua) / 3;
      garrafas.push({
        x: ox + passo * (i % 3) + passo / 2,
        y: oy + passo * Math.floor(i / 3) + passo / 2,
        vidro: vidros[Math.floor(sorte(k + 50) * 3)]
      });
    }
  }

  return (
    <div className="fundo-adega" ref={ref} aria-hidden>
      <motion.svg className="fundo-adega-estante" style={{ y }} width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          {/* fundo de garrafa: vidro escuro, aro que pega luz e o "punt" côncavo no meio */}
          <radialGradient id="vidro-verde" cx="40%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#34472f" />
            <stop offset="55%" stopColor="#111a10" />
            <stop offset="100%" stopColor="#040604" />
          </radialGradient>
          <radialGradient id="vidro-ambar" cx="40%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#5a3a1a" />
            <stop offset="55%" stopColor="#24160a" />
            <stop offset="100%" stopColor="#070402" />
          </radialGradient>
          <radialGradient id="vidro-escuro" cx="40%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#2b2524" />
            <stop offset="55%" stopColor="#100d0d" />
            <stop offset="100%" stopColor="#030202" />
          </radialGradient>
          <radialGradient id="punt" cx="55%" cy="60%" r="60%">
            <stop offset="0%" stopColor="#000" />
            <stop offset="100%" stopColor="#141c15" />
          </radialGradient>
          <linearGradient id="madeira" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a3121" />
            <stop offset="45%" stopColor="#33221a" />
            <stop offset="100%" stopColor="#1f150f" />
          </linearGradient>
          <linearGradient id="madeira-v" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4a3121" />
            <stop offset="45%" stopColor="#33221a" />
            <stop offset="100%" stopColor="#1f150f" />
          </linearGradient>
          <pattern id="estante" width={bloco} height={bloco} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={bloco} height={bloco} fill="#0a0705" />
            {garrafas.map((g, i) => (
              <g key={i} transform={`translate(${g.x} ${g.y})`}>
                <circle r="16" fill={g.vidro} />
                <circle r="16" fill="none" stroke="rgba(224,189,132,0.2)" strokeWidth="1.1" />
                <circle r="6.5" fill="url(#punt)" />
                <path d="M -11 -7 A 13 13 0 0 1 -3 -12.5" stroke="rgba(255,236,200,0.3)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              </g>
            ))}
            {[0, celula].map(o => (
              <g key={o}>
                <rect x="0" y={o} width={bloco} height={tabua} fill="url(#madeira)" />
                <rect x={o} y="0" width={tabua} height={bloco} fill="url(#madeira-v)" />
                <rect x="0" y={o + tabua} width={bloco} height="3" fill="rgba(0,0,0,0.6)" />
                <rect x={o + tabua} y="0" width="3" height={bloco} fill="rgba(0,0,0,0.6)" />
                {/* veios da madeira */}
                <path d={`M0 ${o + 4} H${bloco} M0 ${o + 8.5} H${bloco}`} stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />
                <path d={`M${o + 4} 0 V${bloco} M${o + 8.5} 0 V${bloco}`} stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />
              </g>
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="120%" y="-10%" fill="url(#estante)" />
      </motion.svg>
      <div className="fundo-adega-luz" />
      <div className="fundo-adega-spots">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

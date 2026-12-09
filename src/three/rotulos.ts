/* =========================================================
   RÓTULOS DA GARRAFA, DESENHADOS EM CANVAS
   Cada rótulo tem três camadas pintadas juntas:
   - cor: o que se vê (papel, tinta, dourado);
   - pbr: aspereza no canal verde e metal no azul (o dourado
     vira metal de verdade e brilha com a luz da cena);
   - relevo: cinza claro = alto. O dourado fica em alto-relevo
     (hot stamping) e o papel ganha textura de fibra.
========================================================= */

import * as THREE from 'three';

type Camada = 'cor' | 'pbr' | 'relevo';
type Tinta = 'papel' | 'tinta' | 'marrom' | 'vinho' | 'ouro' | 'capsula';

const TINTAS: Record<Tinta, Record<Camada, string>> = {
  papel: { cor: '#efe4cc', pbr: 'rgb(0,220,0)', relevo: '#808080' },
  tinta: { cor: '#24170f', pbr: 'rgb(0,175,0)', relevo: '#767676' },
  marrom: { cor: '#7d5729', pbr: 'rgb(0,175,0)', relevo: '#767676' },
  vinho: { cor: '#6d1a2c', pbr: 'rgb(0,165,0)', relevo: '#767676' },
  ouro: { cor: '#d6ac62', pbr: 'rgb(0,58,255)', relevo: '#d8d8d8' },
  capsula: { cor: '#5a1221', pbr: 'rgb(0,92,235)', relevo: '#808080' }
};

const SERIF = '"Cormorant Garamond", Georgia, serif';
const SANS = '"Inter", Arial, sans-serif';

// Sorteio com semente: o rótulo sai igual toda vez.
function sorteio(semente: number) {
  let s = semente;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

class Folha {
  readonly w: number;
  readonly h: number;
  readonly ctx: Record<Camada, CanvasRenderingContext2D>;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    const criar = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c.getContext('2d')!;
    };
    this.ctx = { cor: criar(), pbr: criar(), relevo: criar() };
  }

  // Desenha a mesma forma nas três camadas, cada uma com a sua "tinta".
  pintar(tinta: Tinta, desenho: (ctx: CanvasRenderingContext2D, cor: string) => void) {
    (Object.keys(this.ctx) as Camada[]).forEach(camada => {
      const ctx = this.ctx[camada];
      ctx.save();
      const cor = TINTAS[tinta][camada];
      ctx.fillStyle = cor;
      ctx.strokeStyle = cor;
      desenho(ctx, cor);
      ctx.restore();
    });
  }

  texto(tinta: Tinta, texto: string, x: number, y: number, fonte: string, opcoes: { espaco?: number; largura?: number; alinhar?: CanvasTextAlign } = {}) {
    this.pintar(tinta, ctx => {
      ctx.font = fonte;
      ctx.textAlign = opcoes.alinhar ?? 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.letterSpacing = `${opcoes.espaco ?? 0}px`;
      ctx.fillText(texto, x, y, opcoes.largura);
    });
  }

  // Fibra do papel: pontinhos na cor e no relevo.
  fibra(semente = 7, quantos = 26000) {
    const r = sorteio(semente);
    for (let i = 0; i < quantos; i++) {
      const x = r() * this.w;
      const y = r() * this.h;
      const a = r();
      this.ctx.cor.fillStyle = `rgba(110,80,40,${a * 0.06})`;
      this.ctx.cor.fillRect(x, y, 2, 2);
      this.ctx.relevo.fillStyle = a > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
      this.ctx.relevo.fillRect(x, y, 2, 1 + a * 3);
    }
  }

  texturas() {
    const fazer = (camada: Camada) => {
      const t = new THREE.CanvasTexture(this.ctx[camada].canvas);
      t.anisotropy = 8;
      if (camada === 'cor') t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    return { map: fazer('cor'), pbr: fazer('pbr'), relevo: fazer('relevo') };
  }
}

function carregarImagem(src: string) {
  return new Promise<HTMLImageElement>((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = src;
  });
}

// Logo VV pintado numa cor só (o recorte do PNG vira "carimbo").
function tingir(img: HTMLImageElement, cor: string, tamanho: number) {
  const c = document.createElement('canvas');
  c.width = c.height = tamanho;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, tamanho, tamanho);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, tamanho, tamanho);
  return c;
}

function quebrarLinhas(ctx: CanvasRenderingContext2D, texto: string, largura: number) {
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && atual) {
      linhas.push(atual);
      atual = palavra;
    } else atual = teste;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function filete(f: Folha, y: number, meia: number) {
  const cx = f.w / 2;
  f.pintar('ouro', ctx => {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - meia, y);
    ctx.lineTo(cx - 26, y);
    ctx.moveTo(cx + 26, y);
    ctx.lineTo(cx + meia, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, y - 13);
    ctx.lineTo(cx + 13, y);
    ctx.lineTo(cx, y + 13);
    ctx.lineTo(cx - 13, y);
    ctx.closePath();
    ctx.fill();
  });
}

// Cacho de uva com folha e gavinha, em dourado.
function cacho(f: Folha, cx: number, topo: number) {
  const r = 21;
  const fileiras = [4, 5, 4, 3, 2, 1];
  const uvas: [number, number][] = [];
  fileiras.forEach((n, i) => {
    for (let j = 0; j < n; j++) uvas.push([cx + (j - (n - 1) / 2) * r * 2.05, topo + 40 + i * r * 1.78]);
  });

  f.pintar('ouro', ctx => {
    // cabinho
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 4, topo + 22);
    ctx.quadraticCurveTo(cx - 6, topo - 10, cx + 18, topo - 34);
    ctx.stroke();
    // gavinha em espiral
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let t = 0; t < Math.PI * 3.2; t += 0.05) {
      const raio = 6 + t * 5;
      const x = cx - 70 - Math.cos(t) * raio * 0.9;
      const y = topo - 8 - Math.sin(t) * raio * 0.7;
      t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 4, topo + 6);
    ctx.quadraticCurveTo(cx - 30, topo - 10, cx - 58, topo - 4);
    ctx.stroke();
    // folha de videira (cinco lobos)
    ctx.save();
    ctx.translate(cx + 78, topo - 18);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.bezierCurveTo(-34, 40, -70, 22, -66, -6);
    ctx.bezierCurveTo(-50, -4, -46, -14, -50, -30);
    ctx.bezierCurveTo(-30, -26, -24, -46, -10, -62);
    ctx.bezierCurveTo(0, -48, 10, -48, 18, -62);
    ctx.bezierCurveTo(30, -44, 40, -30, 58, -32);
    ctx.bezierCurveTo(54, -16, 58, -6, 72, -2);
    ctx.bezierCurveTo(68, 24, 36, 42, 0, 46);
    ctx.fill();
    ctx.restore();
    // uvas
    uvas.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Separação entre as uvas, nervuras da folha e brilho de cada bago (papel por cima).
  f.pintar('papel', ctx => {
    ctx.lineWidth = 3.5;
    uvas.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - 6, y - 6, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.save();
    ctx.translate(cx + 78, topo - 18);
    ctx.rotate(-0.35);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    [
      [-50, -20],
      [-8, -50],
      [44, -24],
      [56, 4]
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.quadraticCurveTo(x * 0.4, 10, x, y);
      ctx.stroke();
    });
    ctx.restore();
  });
}

// Topo em arco: o rótulo da frente tem o formato de uma lápide clássica.
function formaArco(ctx: CanvasRenderingContext2D, w: number, h: number, recuo: number, ombro = 150) {
  const topo = ombro + recuo;
  const apice = recuo + 8;
  ctx.beginPath();
  ctx.moveTo(recuo, h - recuo);
  ctx.lineTo(recuo, topo);
  ctx.quadraticCurveTo(w / 2, 2 * apice - topo, w - recuo, topo);
  ctx.lineTo(w - recuo, h - recuo);
  ctx.closePath();
}

let logoPromessa: Promise<HTMLImageElement | null> | null = null;
const logo = () => (logoPromessa ??= carregarImagem('/img/logo.png').catch(() => null));

async function fontes() {
  await Promise.all([
    document.fonts.load(`600 100px ${SERIF}`),
    document.fonts.load(`italic 500 100px ${SERIF}`),
    document.fonts.load(`500 30px ${SANS}`),
    document.fonts.load(`600 30px ${SANS}`)
  ]).catch(() => undefined);
}

/* ---------------- FRENTE ---------------- */
async function frente() {
  await fontes();
  const img = await logo();
  const f = new Folha(1200, 1240);
  const { w, h } = f;
  const cx = w / 2;

  f.pintar('papel', ctx => {
    formaArco(ctx, w, h, 0);
    ctx.fill();
  });
  // Papel levemente mais escuro nas bordas, como papel envelhecido.
  const borda = f.ctx.cor.createRadialGradient(cx, h * 0.52, h * 0.25, cx, h * 0.52, h * 0.78);
  borda.addColorStop(0, 'rgba(0,0,0,0)');
  borda.addColorStop(1, 'rgba(120,80,30,0.22)');
  f.ctx.cor.save();
  formaArco(f.ctx.cor, w, h, 0);
  f.ctx.cor.clip();
  f.ctx.cor.fillStyle = borda;
  f.ctx.cor.fillRect(0, 0, w, h);
  f.ctx.cor.restore();
  f.fibra(11);

  // Molduras: dourada grossa e fio de tinta por dentro.
  f.pintar('ouro', ctx => {
    ctx.lineWidth = 7;
    formaArco(ctx, w, h, 34, 150);
    ctx.stroke();
  });
  f.pintar('tinta', ctx => {
    ctx.lineWidth = 1.6;
    formaArco(ctx, w, h, 52, 150);
    ctx.stroke();
  });

  if (img) {
    const t = 230;
    f.pintar('ouro', (ctx, cor) => ctx.drawImage(tingir(img, cor, t), cx - t / 2, 92));
  }

  f.texto('tinta', 'VINI VINHOS', cx, 470, `600 128px ${SERIF}`, { espaco: 16, largura: 980 });
  filete(f, 524, 330);
  f.texto('marrom', 'SELEÇÃO DA CASA', cx, 590, `500 32px ${SANS}`, { espaco: 14 });

  cacho(f, cx, 690);

  f.texto('vinho', 'Reserva', cx, 1000, `italic 500 104px ${SERIF}`);
  f.texto('marrom', 'BRASÍLIA · DISTRITO FEDERAL', cx, 1058, `500 26px ${SANS}`, { espaco: 9 });

  f.pintar('tinta', ctx => {
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(110, 1102);
    ctx.lineTo(w - 110, 1102);
    ctx.stroke();
  });
  f.texto('tinta', '750 ml', 130, 1158, `500 28px ${SANS}`, { espaco: 4, alinhar: 'left' });
  f.texto('tinta', 'DESDE 2018', cx, 1158, `600 28px ${SANS}`, { espaco: 8 });
  f.texto('tinta', '13,5% vol', w - 130, 1158, `500 28px ${SANS}`, { espaco: 4, alinhar: 'right' });

  return f.texturas();
}

/* ---------------- CONTRARRÓTULO ---------------- */
async function verso() {
  await fontes();
  const img = await logo();
  const f = new Folha(1000, 1000);
  const { w, h } = f;
  const cx = w / 2;

  f.pintar('papel', ctx => {
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 26);
    ctx.fill();
  });
  f.fibra(23, 20000);
  f.pintar('ouro', ctx => {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(26, 26, w - 52, h - 52, 14);
    ctx.stroke();
  });

  if (img) f.pintar('ouro', (ctx, cor) => ctx.drawImage(tingir(img, cor, 110), cx - 55, 52));
  f.texto('tinta', 'VINI VINHOS', cx, 214, `600 66px ${SERIF}`, { espaco: 10 });
  filete(f, 246, 200);

  // Texto de apresentação.
  f.pintar('tinta', ctx => {
    ctx.font = `400 29px ${SANS}`;
    ctx.textAlign = 'center';
    const texto =
      'Selecionado em Brasília por Branco e Lécio. Desde 2018, a Vini Vinhos reúne rótulos nacionais e importados escolhidos um a um, para o dia a dia, um presente ou uma ocasião especial.';
    quebrarLinhas(ctx, texto, w - 200).forEach((linha, i) => ctx.fillText(linha, cx, 314 + i * 42));
  });

  // Duas colunas: servir e harmonizar.
  const coluna = (x: number, titulo: string, linhas: string[]) => {
    f.texto('marrom', titulo, x, 540, `600 22px ${SANS}`, { espaco: 7 });
    linhas.forEach((l, i) => f.texto('tinta', l, x, 588 + i * 38, `italic 500 36px ${SERIF}`));
  };
  coluna(cx - 210, 'SERVIR', ['entre 16 °C e 18 °C', 'decantar por 30 min']);
  coluna(cx + 210, 'HARMONIZA COM', ['carnes vermelhas,', 'massas e queijos']);
  f.pintar('tinta', ctx => {
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, 515);
    ctx.lineTo(cx, 670);
    ctx.stroke();
  });

  f.pintar('tinta', ctx => {
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(90, 712);
    ctx.lineTo(w - 90, 712);
    ctx.stroke();
  });

  // Código de barras decorativo.
  const sorte = sorteio(42);
  f.pintar('tinta', ctx => {
    let x = 96;
    while (x < 360) {
      const largura = 2 + Math.floor(sorte() * 4) * 2;
      if (sorte() > 0.35) ctx.fillRect(x, 750, largura, 120);
      x += largura + 2;
    }
  });
  f.texto('tinta', 'vinivinhos.com.br', 228, 904, `500 22px ${SANS}`, { espaco: 2 });

  // Selo 18+ e avisos legais.
  f.pintar('tinta', ctx => {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(470, 812, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `600 40px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('18+', 470, 826);
  });
  f.pintar('tinta', ctx => {
    ctx.font = `500 22px ${SANS}`;
    ctx.textAlign = 'left';
    ['Venda proibida para menores', 'de 18 anos. Beba com moderação.', '', 'Vini Vinhos · CLN 102 Bloco A,', 'Loja 70 · Asa Norte · Brasília–DF'].forEach((l, i) =>
      ctx.fillText(l, 552, 772 + i * 30)
    );
  });

  return f.texturas();
}

/* ---------------- CÁPSULA ---------------- */
async function capsula() {
  await fontes();
  const f = new Folha(1024, 320);
  const { w, h } = f;
  f.pintar('capsula', ctx => ctx.fillRect(0, 0, w, h));
  // Frisos verticais da folha metálica.
  for (let x = 0; x < w; x += 6) {
    f.ctx.relevo.fillStyle = x % 12 ? '#8c8c8c' : '#727272';
    f.ctx.relevo.fillRect(x, 0, 3, h);
  }
  f.pintar('ouro', ctx => {
    ctx.fillRect(0, 26, w, 5);
    ctx.fillRect(0, h - 58, w, 24);
    ctx.fillRect(0, h - 26, w, 4);
  });
  const frase = 'VINI VINHOS  ·  DESDE 2018  ·  ';
  [0, w / 2].forEach(x => f.texto('ouro', frase, x, 160, `600 34px ${SANS}`, { espaco: 10, alinhar: 'left' }));
  return f.texturas();
}

async function tampa() {
  const img = await logo();
  const f = new Folha(512, 512);
  f.pintar('capsula', ctx => ctx.fillRect(0, 0, 512, 512));
  f.pintar('ouro', ctx => {
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 256, 226, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 200, 0, Math.PI * 2);
    ctx.stroke();
  });
  if (img) f.pintar('ouro', (ctx, cor) => ctx.drawImage(tingir(img, cor, 280), 116, 112));
  return f.texturas();
}

export type TexturasRotulo = Awaited<ReturnType<typeof frente>>;

// Desenha uma vez e reaproveita (topo da home e vitrine usam as mesmas texturas).
let cache: Promise<{ frente: TexturasRotulo; verso: TexturasRotulo; capsula: TexturasRotulo; tampa: TexturasRotulo }> | null = null;
export const texturasDaGarrafa = () =>
  (cache ??= Promise.all([frente(), verso(), capsula(), tampa()]).then(([a, b, c, d]) => ({ frente: a, verso: b, capsula: c, tampa: d })));

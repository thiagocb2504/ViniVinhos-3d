/* Garrafa de vinho feita em código (torno / LatheGeometry): vidro, vinho,
   cápsula dourada e rótulo desenhado num canvas com a marca da loja. */

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

const RAIO_CORPO = 0.42;
const RAIO_GARGALO = 0.145;
const ALTURA = 3.2;

// Perfil da garrafa bordalesa: corpo reto, ombro suave (cosseno), gargalo e boca.
function perfilVidro() {
  const p: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.34, 0),
    new THREE.Vector2(0.395, 0.015),
    new THREE.Vector2(0.415, 0.05),
    new THREE.Vector2(RAIO_CORPO, 0.12)
  ];
  p.push(new THREE.Vector2(RAIO_CORPO, 1.95));
  const passos = 24;
  for (let i = 1; i <= passos; i++) {
    const t = i / passos;
    const r = RAIO_GARGALO + (RAIO_CORPO - RAIO_GARGALO) * 0.5 * (1 + Math.cos(Math.PI * t));
    p.push(new THREE.Vector2(r, 1.95 + t * 0.7));
  }
  p.push(new THREE.Vector2(RAIO_GARGALO, 3.04));
  p.push(new THREE.Vector2(0.168, 3.07));
  p.push(new THREE.Vector2(0.17, 3.17));
  p.push(new THREE.Vector2(0.15, ALTURA));
  p.push(new THREE.Vector2(0.11, ALTURA));
  return p;
}

// O vinho por dentro: mesmo corpo, um pouco menor, até o começo do ombro.
function perfilVinho(nivel: number) {
  const r = RAIO_CORPO - 0.035;
  return [
    new THREE.Vector2(0, 0.06),
    new THREE.Vector2(r - 0.03, 0.06),
    new THREE.Vector2(r, 0.12),
    new THREE.Vector2(r, nivel),
    new THREE.Vector2(0, nivel)
  ];
}

function carregarImagem(src: string) {
  return new Promise<HTMLImageElement>((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = src;
  });
}

// Rótulo: papel creme, filete dourado, logo VV e textos em Cormorant.
async function desenharRotulo() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 900;
  const ctx = canvas.getContext('2d')!;
  await Promise.all([
    document.fonts.load('600 120px "Cormorant Garamond"'),
    document.fonts.load('500 40px "Inter"')
  ]).catch(() => undefined);

  const papel = ctx.createLinearGradient(0, 0, 1024, 0);
  papel.addColorStop(0, '#d9ccb4');
  papel.addColorStop(0.5, '#f2e9d8');
  papel.addColorStop(1, '#d9ccb4');
  ctx.fillStyle = papel;
  ctx.fillRect(0, 0, 1024, 900);

  // Textura de papel: pontinhos aleatórios bem leves.
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(90,60,30,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * 1024, Math.random() * 900, 2, 2);
  }

  ctx.strokeStyle = '#a87735';
  ctx.lineWidth = 6;
  ctx.strokeRect(70, 50, 884, 800);
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 66, 852, 768);

  try {
    const logo = await carregarImagem('/img/logo.png');
    ctx.drawImage(logo, 512 - 120, 110, 240, 240);
  } catch {
    /* sem logo, segue só com o texto */
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#2a1a12';
  ctx.font = '600 132px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Vini Vinhos', 512, 470);

  ctx.fillStyle = '#7d5729';
  ctx.font = '500 34px "Inter", Arial, sans-serif';
  ctx.letterSpacing = '12px';
  ctx.fillText('SELEÇÃO DA CASA', 512, 560);

  ctx.strokeStyle = '#a87735';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, 620);
  ctx.lineTo(724, 620);
  ctx.stroke();

  ctx.fillStyle = '#3a2a20';
  ctx.font = 'italic 500 60px "Cormorant Garamond", Georgia, serif';
  ctx.letterSpacing = '0px';
  ctx.fillText('Brasília · desde 2018', 512, 710);

  ctx.fillStyle = '#7d5729';
  ctx.font = '500 26px "Inter", Arial, sans-serif';
  ctx.letterSpacing = '8px';
  ctx.fillText('750 ML', 512, 790);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

export function Garrafa({ corVinho = '#3d0813' }: { corVinho?: string }) {
  const vidro = useMemo(() => new THREE.LatheGeometry(perfilVidro(), 96), []);
  const vinho = useMemo(() => new THREE.LatheGeometry(perfilVinho(1.85), 64), []);
  const [rotulo, setRotulo] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let ativo = true;
    let criada: THREE.CanvasTexture | null = null;
    desenharRotulo().then(t => {
      criada = t;
      if (ativo) setRotulo(t);
      else t.dispose();
    });
    return () => {
      ativo = false;
      criada?.dispose();
    };
  }, []);

  useEffect(() => () => {
    vidro.dispose();
    vinho.dispose();
  }, [vidro, vinho]);

  const arco = 2.4; // quanto do contorno o rótulo cobre (radianos)

  return (
    <group position={[0, -ALTURA / 2, 0]}>
      {/* vinho (opaco: a transmissão do vidro precisa enxergá-lo) */}
      <mesh geometry={vinho}>
        <meshPhysicalMaterial color={corVinho} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} emissive="#1a0207" />
      </mesh>

      {/* vidro verde-garrafa */}
      <mesh geometry={vidro}>
        <meshPhysicalMaterial
          color="#5f7f66"
          transmission={1}
          thickness={0.35}
          roughness={0.06}
          ior={1.5}
          attenuationColor="#1f3a2a"
          attenuationDistance={1.2}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.4}
          transparent
        />
      </mesh>

      {/* rótulo */}
      {rotulo && (
        <mesh position={[0, 1.02, 0]}>
          <cylinderGeometry args={[RAIO_CORPO + 0.006, RAIO_CORPO + 0.006, 0.86, 64, 1, true, -arco / 2, arco]} />
          <meshStandardMaterial map={rotulo} roughness={0.75} metalness={0} side={THREE.FrontSide} />
        </mesh>
      )}

      {/* faixa dourada abaixo do rótulo */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[RAIO_CORPO + 0.007, RAIO_CORPO + 0.007, 0.05, 64, 1, true, -arco / 2, arco]} />
        <meshStandardMaterial color="#c69a57" metalness={1} roughness={0.28} />
      </mesh>

      {/* cápsula metálica no gargalo */}
      <mesh position={[0, 2.97, 0]}>
        <cylinderGeometry args={[0.176, 0.152, 0.48, 48]} />
        <meshStandardMaterial color="#7a1f33" metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh position={[0, 2.76, 0]}>
        <cylinderGeometry args={[0.156, 0.154, 0.035, 48]} />
        <meshStandardMaterial color="#e0bd84" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

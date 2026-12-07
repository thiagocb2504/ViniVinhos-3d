/* Cena do topo: a garrafa flutua entre partículas douradas e acompanha a
   rolagem. O progresso (0 → 1) vem do ScrollTrigger num ref e é lido só no
   useFrame, com amortecimento, para a cena deslizar em vez de pular. */

import { Suspense, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Garrafa } from './Garrafa';

type Quadro = { x: number; y: number; giro: number; inclina: number; camZ: number; escala: number };

// Roteiro: um quadro por capítulo do texto (ver Hero.tsx).
const ROTEIRO_DESKTOP: Quadro[] = [
  { x: 1.7, y: -0.05, giro: -0.35, inclina: 0, camZ: 8.2, escala: 1 },
  { x: -1.75, y: 0, giro: Math.PI * 1.1, inclina: 0.06, camZ: 7.4, escala: 1.05 },
  { x: 1.65, y: 0.05, giro: Math.PI * 2 - 0.3, inclina: -0.3, camZ: 7.9, escala: 0.95 }
];
const ROTEIRO_CELULAR: Quadro[] = [
  { x: 0, y: 1.85, giro: -0.3, inclina: 0, camZ: 10, escala: 0.6 },
  { x: 0, y: 1.85, giro: Math.PI * 1.1, inclina: 0.06, camZ: 9.6, escala: 0.62 },
  { x: 0, y: 1.9, giro: Math.PI * 2 - 0.3, inclina: -0.26, camZ: 9.8, escala: 0.6 }
];

const suave = (t: number) => t * t * (3 - 2 * t);

function quadroEm(p: number, roteiro: Quadro[]): Quadro {
  const trechos = roteiro.length - 1;
  const pos = Math.min(Math.max(p, 0), 1) * trechos;
  const i = Math.min(Math.floor(pos), trechos - 1);
  const t = suave(pos - i);
  const a = roteiro[i];
  const b = roteiro[i + 1];
  const mix = (k: keyof Quadro) => a[k] + (b[k] - a[k]) * t;
  return { x: mix('x'), y: mix('y'), giro: mix('giro'), inclina: mix('inclina'), camZ: mix('camZ'), escala: mix('escala') };
}

function GarrafaAnimada({ progresso, reduzido }: { progresso: MutableRefObject<number>; reduzido: boolean }) {
  const grupo = useRef<THREE.Group>(null);
  const balanco = useRef<THREE.Group>(null);
  const largura = useThree(s => s.size.width);
  const altura = useThree(s => s.size.height);
  const inicio = useRef<number | null>(null);

  useFrame((state, delta) => {
    const g = grupo.current;
    const b = balanco.current;
    if (!g || !b) return;
    const roteiro = largura / altura < 0.85 ? ROTEIRO_CELULAR : ROTEIRO_DESKTOP;
    const q = quadroEm(progresso.current, roteiro);
    const t = state.clock.elapsedTime;
    inicio.current ??= t;

    // Entrada: sobe de baixo e cresce nos primeiros 1,6 s.
    const entrada = reduzido ? 1 : suave(Math.min((t - inicio.current) / 1.6, 1));
    const lambda = reduzido ? 100 : 4;

    g.position.x = THREE.MathUtils.damp(g.position.x, q.x, lambda, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, q.y - (1 - entrada) * 3, lambda * 1.5, delta);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, q.giro + (reduzido ? 0 : Math.sin(t * 0.35) * 0.3) - (1 - entrada) * 2, lambda, delta);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, q.inclina, lambda, delta);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, q.escala * (0.6 + 0.4 * entrada), lambda, delta));

    // Flutuação leve e paralaxe do mouse.
    if (!reduzido) {
      b.position.y = Math.sin(t * 0.9) * 0.06;
      b.rotation.x = THREE.MathUtils.damp(b.rotation.x, -state.pointer.y * 0.12, 3, delta);
      b.rotation.z = THREE.MathUtils.damp(b.rotation.z, state.pointer.x * -0.06, 3, delta);
    }

    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, q.camZ, lambda, delta);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, reduzido ? 0 : state.pointer.x * 0.25, 2, delta);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={grupo} position={[1.5, -3, 0]} scale={0.6}>
      <group ref={balanco}>
        <Garrafa />
      </group>
    </group>
  );
}

// Luz de estúdio "assada" uma vez no mapa de ambiente: faixas verticais desenham
// os reflexos compridos no vidro, como numa foto de produto.
function Estudio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} color="#fff4e2" position={[-3, 1, 2]} rotation-y={Math.PI / 3} scale={[1.2, 8, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffe2b8" position={[3.5, 0.5, 1]} rotation-y={-Math.PI / 3} scale={[0.6, 8, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#c69a57" position={[0, 4, -3]} scale={[8, 1, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#7a1f33" position={[0, -2, -4]} scale={4} />
    </Environment>
  );
}

export default function CenaHero({
  progresso,
  ativa,
  reduzido
}: {
  progresso: MutableRefObject<number>;
  ativa: boolean;
  reduzido: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={ativa ? 'always' : 'never'}
      camera={{ position: [0, 0, 8.2], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 6, 5]} angle={0.4} penumbra={1} intensity={60} color="#ffe9c8" />
      <pointLight position={[-4, -1, 2]} intensity={8} color="#c69a57" />
      <Suspense fallback={null}>
        <Estudio />
        <GarrafaAnimada progresso={progresso} reduzido={reduzido} />
      </Suspense>
      <Sparkles count={reduzido ? 30 : 90} scale={[10, 6, 5]} size={2.4} speed={reduzido ? 0 : 0.35} opacity={0.7} color="#e0bd84" />
      <ContactShadows position={[0, -2.1, 0]} opacity={0.45} scale={10} blur={2.8} far={4} color="#000000" />
    </Canvas>
  );
}

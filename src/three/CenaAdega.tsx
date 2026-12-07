/* Adega 3D: as fotos recortadas das garrafas em roda, sobre um piso que
   reflete. Arrastar gira a roda; ao soltar, ela encaixa na garrafa mais
   próxima. A garrafa da frente é a "ativa" e aparece no painel ao lado. */

import { Suspense, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { Vinho } from '../lib/vinhos';

export type ControleRoda = {
  alvo: number; // ângulo para onde a roda vai
  atual: number; // ângulo desenhado agora
  arrastando: boolean;
};

const ALTURA_GARRAFA = 2.3;

function Garrafa({
  textura,
  angulo,
  raio,
  indice,
  roda,
  passo,
  aoClicar
}: {
  textura: THREE.Texture;
  angulo: number;
  raio: number;
  indice: number;
  roda: MutableRefObject<ControleRoda>;
  passo: number;
  aoClicar: (i: number) => void;
}) {
  const malha = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const imagem = textura.image as { width: number; height: number };
  const largura = (ALTURA_GARRAFA * imagem.width) / imagem.height;

  useFrame((state, delta) => {
    if (!malha.current || !material.current) return;
    // Distância (em ângulo) até a frente da roda: 0 = garrafa ativa.
    let d = (angulo + roda.current.atual) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    const perto = Math.max(0, 1 - Math.abs(d) / (passo * 1.2));
    // Vira parte do caminho para a câmera: as de trás não aparecem espelhadas.
    malha.current.rotation.y = -d * 0.65;
    const escala = 1 + perto * 0.22;
    malha.current.scale.setScalar(THREE.MathUtils.damp(malha.current.scale.x, escala, 8, delta));
    malha.current.position.y = ALTURA_GARRAFA / 2 + perto * 0.12 + Math.sin(state.clock.elapsedTime * 1.2 + indice) * 0.03 * perto;
    // As de trás escurecem, como numa adega com luz só na frente.
    const brilho = 0.25 + 0.75 * Math.max(0, Math.cos(d));
    material.current.color.setScalar(THREE.MathUtils.damp(material.current.color.r, brilho, 6, delta));
  });

  return (
    <group rotation-y={angulo}>
      <mesh
        ref={malha}
        position={[0, ALTURA_GARRAFA / 2, raio]}
        onClick={e => {
          e.stopPropagation();
          if (e.delta < 6) aoClicar(indice);
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <planeGeometry args={[largura, ALTURA_GARRAFA]} />
        <meshStandardMaterial ref={material} map={textura} transparent alphaTest={0.4} roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Roda({
  vinhos,
  roda,
  aoMudar,
  aoClicar,
  reduzido
}: {
  vinhos: Vinho[];
  roda: MutableRefObject<ControleRoda>;
  aoMudar: (i: number) => void;
  aoClicar: (i: number) => void;
  reduzido: boolean;
}) {
  const texturas = useTexture(vinhos.map(v => v.imagem));
  const grupo = useRef<THREE.Group>(null);
  const ativo = useRef(-1);
  const passo = (Math.PI * 2) / vinhos.length;
  const raio = Math.max(3.2, (vinhos.length * 0.95) / (Math.PI * 2));
  const largura = useThree(s => s.size.width);

  useMemo(() => {
    texturas.forEach(t => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    });
  }, [texturas]);

  useFrame((state, delta) => {
    const r = roda.current;
    r.atual = reduzido ? r.alvo : THREE.MathUtils.damp(r.atual, r.alvo, r.arrastando ? 14 : 4, delta);
    if (grupo.current) grupo.current.rotation.y = r.atual;

    // Qual garrafa está na frente? Avisa o React só quando muda.
    const n = vinhos.length;
    const i = (((Math.round(-r.atual / passo) % n) + n) % n);
    if (i !== ativo.current) {
      ativo.current = i;
      aoMudar(i);
    }

    // Câmera um pouco acima, olhando a garrafa da frente; recua no celular.
    const z = raio + (largura < 700 ? 6.2 : 5.2);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, z, 3, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, 1.7 + state.pointer.y * 0.2, 3, delta);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, state.pointer.x * 0.4, 3, delta);
    state.camera.lookAt(0, 1.25, raio - 1);
  });

  return (
    <group ref={grupo}>
      {vinhos.map((v, i) => (
        <Garrafa
          key={v.id}
          textura={texturas[i]}
          angulo={i * passo}
          raio={raio}
          indice={i}
          roda={roda}
          passo={passo}
          aoClicar={aoClicar}
        />
      ))}
    </group>
  );
}

export default function CenaAdega({
  vinhos,
  roda,
  aoMudar,
  aoClicar,
  ativa,
  reduzido
}: {
  vinhos: Vinho[];
  roda: MutableRefObject<ControleRoda>;
  aoMudar: (i: number) => void;
  aoClicar: (i: number) => void;
  ativa: boolean;
  reduzido: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={ativa ? 'always' : 'never'}
      camera={{ position: [0, 1.7, 9], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <fog attach="fog" args={['#0d0b0a', 7, 17]} />
      <ambientLight intensity={1.1} />
      <spotLight position={[0, 7, 9]} angle={0.45} penumbra={1} intensity={90} color="#fff1d8" />
      <Suspense fallback={null}>
        <Roda vinhos={vinhos} roda={roda} aoMudar={aoMudar} aoClicar={aoClicar} reduzido={reduzido} />
      </Suspense>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial
          blur={[300, 80]}
          resolution={768}
          mixBlur={1}
          mixStrength={14}
          roughness={1}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#120d0b"
          metalness={0.6}
          mirror={0}
        />
      </mesh>
      <Sparkles count={50} scale={[12, 4, 12]} position={[0, 2, 0]} size={2} speed={reduzido ? 0 : 0.25} opacity={0.5} color="#e0bd84" />
    </Canvas>
  );
}

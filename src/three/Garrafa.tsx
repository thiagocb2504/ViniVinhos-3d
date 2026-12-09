/* Garrafa bordalesa feita em código (torno / LatheGeometry):
   vidro verde-escuro, vinho até o gargalo, rótulo em arco na frente,
   contrarrótulo atrás e cápsula metálica com o VV dourado em cima.
   Os rótulos são desenhados em canvas (rotulos.ts). */

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { texturasDaGarrafa, type TexturasRotulo } from './rotulos';

export const ALTURA_GARRAFA = 3.2;
const R = 0.42; // raio do corpo
const R_GARGALO = 0.148;
const Y_OMBRO = 1.98; // onde o corpo reto acaba
const Y_GARGALO = 2.6; // onde o ombro vira gargalo
const Y_BOCA = 3.03;

// Curva de Bézier cúbica amostrada (para o ombro alto e arredondado da bordalesa).
function bezier(p0: THREE.Vector2, p1: THREE.Vector2, p2: THREE.Vector2, p3: THREE.Vector2, passos: number) {
  const curva = new THREE.CubicBezierCurve(p0, p1, p2, p3);
  return curva.getPoints(passos).slice(1);
}

const v = (x: number, y: number) => new THREE.Vector2(x, y);

// Contorno externo do vidro, de baixo (centro do fundo) até a boca.
function perfilVidro() {
  return [
    v(0, 0.19), // fundo côncavo ("punt"), visto por dentro
    v(0.1, 0.17),
    v(0.22, 0.1),
    v(0.3, 0.025),
    v(0.345, 0), // anel onde a garrafa apoia
    v(0.39, 0.008),
    v(0.412, 0.04),
    v(R, 0.11),
    v(R, Y_OMBRO),
    ...bezier(v(R, Y_OMBRO), v(R, Y_OMBRO + 0.3), v(R_GARGALO + 0.012, Y_GARGALO - 0.32), v(R_GARGALO + 0.006, Y_GARGALO), 36),
    v(R_GARGALO, Y_BOCA - 0.06),
    // anel da boca
    v(R_GARGALO, Y_BOCA),
    v(0.166, Y_BOCA + 0.015),
    v(0.172, Y_BOCA + 0.05),
    v(0.172, ALTURA_GARRAFA - 0.06),
    v(0.164, ALTURA_GARRAFA - 0.01),
    v(0.15, ALTURA_GARRAFA),
    v(0.118, ALTURA_GARRAFA)
  ];
}

// O vinho: o mesmo contorno por dentro (vidro de ~3,5 mm), cheio até o gargalo.
function perfilVinho(nivel: number) {
  const parede = 0.032;
  const pontos = [v(0, 0.23), v(0.1, 0.21), v(0.22, 0.14), v(0.33, 0.06), v(0.375, 0.07), v(R - parede, 0.14), v(R - parede, Y_OMBRO)];
  const ombro = bezier(
    v(R - parede, Y_OMBRO),
    v(R - parede, Y_OMBRO + 0.3),
    v(R_GARGALO - parede + 0.012, Y_GARGALO - 0.32),
    v(R_GARGALO - parede + 0.006, Y_GARGALO),
    36
  );
  for (const p of [...ombro, v(R_GARGALO - parede, nivel)]) {
    if (p.y > nivel) break;
    pontos.push(p);
  }
  const ultimo = pontos[pontos.length - 1];
  if (ultimo.y < nivel) pontos.push(v(ultimo.x, nivel));
  pontos.push(v(0, nivel));
  return pontos;
}

function MaterialRotulo({ t, relevo = 2.2 }: { t: TexturasRotulo; relevo?: number }) {
  return (
    <meshStandardMaterial
      map={t.map}
      roughnessMap={t.pbr}
      metalnessMap={t.pbr}
      bumpMap={t.relevo}
      bumpScale={relevo}
      roughness={1}
      metalness={1}
      alphaTest={0.5}
      envMapIntensity={1.2}
    />
  );
}

export function Garrafa({ corVinho = '#2b0610' }: { corVinho?: string }) {
  const vidro = useMemo(() => new THREE.LatheGeometry(perfilVidro(), 128), []);
  const vinho = useMemo(() => new THREE.LatheGeometry(perfilVinho(2.82), 96), []);
  const [tex, setTex] = useState<Awaited<ReturnType<typeof texturasDaGarrafa>> | null>(null);

  useEffect(() => {
    let ativo = true;
    texturasDaGarrafa().then(t => ativo && setTex(t));
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(
    () => () => {
      vidro.dispose();
      vinho.dispose();
    },
    [vidro, vinho]
  );

  // Rótulo da frente: 1,02 de altura, proporção do canvas 1200×1240.
  const altFrente = 1.02;
  const arcoFrente = (altFrente * (1200 / 1240)) / (R + 0.004);
  // Contrarrótulo quadrado, centrado nas costas.
  const altVerso = 0.64;
  const arcoVerso = altVerso / (R + 0.004);

  const yCapsulaBase = 2.73;
  const alturaCapsula = ALTURA_GARRAFA + 0.012 - yCapsulaBase;

  return (
    <group position={[0, -ALTURA_GARRAFA / 2, 0]}>
      {/* vinho: opaco (a transmissão do vidro o enxerga); o "sheen" acende um rubi nas bordas */}
      <mesh geometry={vinho}>
        <meshPhysicalMaterial
          color={corVinho}
          roughness={0.12}
          clearcoat={0.6}
          sheen={1}
          sheenColor="#b0182f"
          sheenRoughness={0.38}
          emissive="#120105"
        />
      </mesh>

      {/* vidro verde-garrafa */}
      <mesh geometry={vidro}>
        <meshPhysicalMaterial
          color="#4f6b55"
          transmission={1}
          thickness={0.45}
          roughness={0.035}
          ior={1.52}
          attenuationColor="#16301f"
          attenuationDistance={0.9}
          specularIntensity={1}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={1.6}
          transparent
        />
      </mesh>

      {tex && (
        <>
          {/* rótulo da frente */}
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[R + 0.004, R + 0.004, altFrente, 96, 1, true, -arcoFrente / 2, arcoFrente]} />
            <MaterialRotulo t={tex.frente} />
          </mesh>

          {/* contrarrótulo, nas costas */}
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[R + 0.004, R + 0.004, altVerso, 64, 1, true, Math.PI - arcoVerso / 2, arcoVerso]} />
            <MaterialRotulo t={tex.verso} relevo={1.6} />
          </mesh>

          {/* cápsula de folha metálica */}
          <mesh position={[0, yCapsulaBase + alturaCapsula / 2, 0]}>
            <cylinderGeometry args={[0.177, 0.158, alturaCapsula, 96, 1, true]} />
            <MaterialRotulo t={tex.capsula} relevo={1.2} />
          </mesh>
          <mesh position={[0, ALTURA_GARRAFA + 0.012, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.177, 64]} />
            <MaterialRotulo t={tex.tampa} relevo={1.4} />
          </mesh>
        </>
      )}
    </group>
  );
}

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Estudio } from '../three/Estudio';
import { Garrafa } from '../three/Garrafa';

// Página de bastidor: a garrafa sozinha, para girar com o mouse e ver os detalhes.
export default function Vitrine() {
  return (
    <main className="vitrine" data-lenis-prevent>
      <div className="vitrine-texto">
        <p className="sobretitulo">Bastidor</p>
        <h1>A garrafa da casa</h1>
        <p className="suave">Arraste para girar · role para aproximar</p>
      </div>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.2, 7.6], fov: 35 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.25} />
        <spotLight position={[4, 6, 5]} angle={0.4} penumbra={1} intensity={60} color="#ffe9c8" />
        <pointLight position={[-4, -1, 2]} intensity={8} color="#c69a57" />
        <spotLight position={[-3, 5, -6]} angle={0.5} penumbra={1} intensity={45} color="#ffe9c8" />
        <Suspense fallback={null}>
          <Estudio />
          <Garrafa />
        </Suspense>
        <ContactShadows position={[0, -1.62, 0]} opacity={0.55} scale={6} blur={2.4} far={3} />
        <OrbitControls makeDefault enablePan={false} minDistance={2} maxDistance={9} autoRotate autoRotateSpeed={0.8} target={[0, -0.15, 0]} />
      </Canvas>
    </main>
  );
}

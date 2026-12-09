import { Environment, Lightformer } from '@react-three/drei';

// Luz de estúdio "assada" uma vez no mapa de ambiente: faixas verticais desenham
// os reflexos compridos no vidro e no dourado, como numa foto de produto.
export function Estudio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} color="#fff4e2" position={[-3, 1, 2]} rotation-y={Math.PI / 3} scale={[1.2, 8, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffe2b8" position={[3.5, 0.5, 1]} rotation-y={-Math.PI / 3} scale={[0.6, 8, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[0, 1, 4]} scale={[3, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#c69a57" position={[0, 4, -3]} scale={[8, 1, 1]} />
      <Lightformer form="rect" intensity={1.8} color="#fff0dc" position={[0, 0.5, -4]} scale={[1, 8, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#7a1f33" position={[0, -2, -4]} scale={4} />
    </Environment>
  );
}

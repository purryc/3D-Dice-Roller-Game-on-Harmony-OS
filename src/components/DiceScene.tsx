import { Canvas } from '@react-three/fiber';
import { Physics, usePlane } from '@react-three/cannon';
import { OrbitControls } from '@react-three/drei';
import { Die } from './Die';

function Floor() {
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, -0.5, 0],
    material: { friction: 0.1, restitution: 0.5 }
  }));
  return (
    <mesh ref={ref as any} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <shadowMaterial opacity={0.3} color="#000000" />
      <meshStandardMaterial color="#166534" />
    </mesh>
  );
}

function Walls() {
  usePlane(() => ({ position: [0, 0, -5], rotation: [0, 0, 0] }));
  usePlane(() => ({ position: [0, 0, 5], rotation: [0, -Math.PI, 0] }));
  usePlane(() => ({ position: [-5, 0, 0], rotation: [0, Math.PI / 2, 0] }));
  usePlane(() => ({ position: [5, 0, 0], rotation: [0, -Math.PI / 2, 0] }));
  // Add a ceiling to prevent dice from flying out
  usePlane(() => ({ position: [0, 10, 0], rotation: [Math.PI / 2, 0, 0] }));
  return null;
}

interface DiceSceneProps {
  diceCount: number;
  isRolling: boolean;
  onRest: (id: number, face: number) => void;
}

export function DiceScene({ diceCount, isRolling, onRest }: DiceSceneProps) {
  const dice = Array.from({ length: diceCount }).map((_, i) => {
    // Distribute initial positions
    const x = (i % 3) * 1.5 - 1.5;
    const z = Math.floor(i / 3) * 1.5 - 1.5;
    return { id: i, position: [x, 2 + i, z] as [number, number, number] };
  });

  return (
    <Canvas shadows camera={{ position: [0, 8, 8], fov: 45 }}>
      <color attach="background" args={['#09090b']} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={['#f8fafc', '#166534', 0.85]} />
      <directionalLight
        castShadow
        position={[5, 10, 5]}
        intensity={1.5}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <Physics gravity={[0, -30, 0]} defaultContactMaterial={{ friction: 0.4, restitution: 0.4 }}>
        <Floor />
        <Walls />
        {dice.map((d) => (
          <Die
            key={d.id}
            id={d.id}
            position={d.position}
            isRolling={isRolling}
            onRest={onRest}
          />
        ))}
      </Physics>
      <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2.1} enablePan={false} />
    </Canvas>
  );
}

import { useBox } from '@react-three/cannon';
import { useFrame } from '@react-three/fiber';
import { useRef, useState, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createDiceTexture } from '../utils/texture';
import { playDiceSound } from '../utils/audio';

interface DieProps {
  id: number;
  position: [number, number, number];
  isRolling: boolean;
  onRest: (id: number, face: number) => void;
}

export function Die({ id, position, isRolling, onRest }: DieProps) {
  const lastSoundTime = useRef(0);

  const [ref, api] = useBox(() => ({
    mass: 1,
    position,
    args: [1, 1, 1],
    material: { friction: 0.4, restitution: 0.4 },
    allowSleep: true,
    sleepSpeedLimit: 0.1,
    sleepTimeLimit: 0.5,
    onCollide: (e) => {
      const now = performance.now();
      if (e.contact.impactVelocity > 2 && now - lastSoundTime.current > 50) {
        playDiceSound(e.contact.impactVelocity);
        lastSoundTime.current = now;
      }
    }
  }));

  const velocity = useRef([0, 0, 0]);
  const angularVelocity = useRef([0, 0, 0]);
  const quaternion = useRef([0, 0, 0, 1]);
  
  useEffect(() => {
    const unsubV = api.velocity.subscribe(v => velocity.current = v);
    const unsubA = api.angularVelocity.subscribe(v => angularVelocity.current = v);
    const unsubQ = api.quaternion.subscribe(q => quaternion.current = q);
    return () => { unsubV(); unsubA(); unsubQ(); };
  }, [api]);

  const [isSleeping, setIsSleeping] = useState(false);
  const sleepTimer = useRef(0);

  useEffect(() => {
    if (isRolling) {
      setIsSleeping(false);
      sleepTimer.current = 0;
      api.wakeUp();
      // Randomize starting position slightly to avoid overlapping
      api.position.set(
        position[0] + (Math.random() - 0.5) * 2, 
        position[1] + 6 + Math.random() * 4, 
        position[2] + (Math.random() - 0.5) * 2
      );
      api.velocity.set(
        (Math.random() - 0.5) * 15,
        Math.random() * 10 + 5,
        (Math.random() - 0.5) * 15
      );
      api.angularVelocity.set(
        (Math.random() - 0.5) * 40 * Math.PI,
        (Math.random() - 0.5) * 40 * Math.PI,
        (Math.random() - 0.5) * 40 * Math.PI
      );
    }
  }, [isRolling, api, position]);

  useFrame((state, delta) => {
    if (isRolling) return;
    
    const speed = Math.abs(velocity.current[0]) + Math.abs(velocity.current[1]) + Math.abs(velocity.current[2]);
    const angularSpeed = Math.abs(angularVelocity.current[0]) + Math.abs(angularVelocity.current[1]) + Math.abs(angularVelocity.current[2]);
    
    if (speed < 0.8 && angularSpeed < 0.8) {
      sleepTimer.current += delta;
      if (sleepTimer.current > 0.3 && !isSleeping) {
        setIsSleeping(true);
        const q = new THREE.Quaternion(quaternion.current[0], quaternion.current[1], quaternion.current[2], quaternion.current[3]);
        const up = new THREE.Vector3(0, 1, 0);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
        const left = new THREE.Vector3(-1, 0, 0).applyQuaternion(q);
        const top = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
        const bottom = new THREE.Vector3(0, -1, 0).applyQuaternion(q);
        const front = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
        const back = new THREE.Vector3(0, 0, -1).applyQuaternion(q);

        const dots = [
          { face: 1, dot: right.dot(up) },
          { face: 6, dot: left.dot(up) },
          { face: 2, dot: top.dot(up) },
          { face: 5, dot: bottom.dot(up) },
          { face: 3, dot: front.dot(up) },
          { face: 4, dot: back.dot(up) },
        ];

        dots.sort((a, b) => b.dot - a.dot);
        onRest(id, dots[0].face);
      }
    } else {
      sleepTimer.current = 0;
      setIsSleeping(false);
    }
  });

  const materials = useMemo(() => {
    return [1, 6, 2, 5, 3, 4].map(num => {
      const mat = new THREE.MeshStandardMaterial({
        map: createDiceTexture(num),
        roughness: 0.2,
        metalness: 0.1,
        color: 0xffffff,
      });
      return mat;
    });
  }, []);

  return (
    <mesh ref={ref as any} castShadow receiveShadow material={materials}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}

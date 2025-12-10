'use client';

import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  AccumulativeShadows,
  Environment,
  OrbitControls,
  PerspectiveCamera,
  RandomizedLight,
} from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CameraRig } from './watch/CameraRig';
import { WatchMechanism } from './watch/WatchMechanism';
import { LayerControls } from './ui/LayerControls';
import { PartInspector } from './ui/PartInspector';

export function WatchScene() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full max-w-[1200px] flex-1 overflow-hidden rounded-3xl border border-zinc-800/20 bg-zinc-950/80 shadow-2xl backdrop-blur">
      <LayerControls />
      <PartInspector />
      <Canvas
        shadows
        camera={{ position: [0, 8.5, 16], fov: 40, near: 0.1, far: 100 }}
      >
        <color attach="background" args={['#0f1116']} />
        <PerspectiveCamera makeDefault position={[0, 8.5, 16]} />
        <ambientLight intensity={0.5} />
        <directionalLight
          intensity={1.05}
          position={[8, 10, 8]}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight intensity={0.6} position={[-8, 6, -6]} color="#4da7ff" />
        <spotLight
          position={[0, 16, 4]}
          intensity={1.2}
          angle={0.45}
          penumbra={0.4}
          color="#ffe1b8"
          castShadow
        />
        <Suspense fallback={null}>
          <WatchMechanism />
          <Environment preset="studio" />
          <AccumulativeShadows
            frames={120}
            color="#20252d"
            blend={0.8}
            opacity={0.75}
            scale={24}
            position={[0, -4.8, 0]}
          >
            <RandomizedLight
              amount={8}
              radius={12}
              ambient={0.25}
              intensity={0.9}
              position={[8, 10, 6]}
              bias={0.0003}
            />
            <RandomizedLight
              amount={6}
              radius={10}
              ambient={0.2}
              intensity={0.7}
              position={[-8, 7, -5]}
              bias={0.0003}
            />
          </AccumulativeShadows>
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          minDistance={6}
          maxDistance={22}
          enablePan={false}
          enableDamping
          dampingFactor={0.12}
          rotateSpeed={0.6}
          zoomSpeed={0.45}
        />
        <CameraRig controls={controlsRef} />
      </Canvas>
    </div>
  );
}

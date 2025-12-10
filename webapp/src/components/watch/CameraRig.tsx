'use client';

import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { FocusTarget, useWatchStore } from '@/state/useWatchStore';

const CAMERA_PRESETS: Record<
  FocusTarget,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  overview: { position: [0, 8.5, 16], target: [0, 0, 0] },
  mainspring: { position: [-4.5, 4.2, 9.5], target: [-2.8, 0.2, 0] },
  gearTrain: { position: [1.5, 3.8, 9], target: [1.5, 0, 0] },
  escapement: { position: [5.5, 3.5, 6.5], target: [4.6, 0.2, 0] },
  balance: { position: [7.25, 4.2, 5.5], target: [6.4, 0.1, 0] },
};

interface CameraRigProps {
  controls: React.MutableRefObject<OrbitControlsImpl | null>;
}

const tempPosition = new Vector3();
const desiredPosition = new Vector3();
const desiredTarget = new Vector3();
const lerpVector = new Vector3();

export function CameraRig({ controls }: CameraRigProps) {
  const focus = useWatchStore((state) => state.focus);
  const { camera } = useThree();

  const preset = useMemo(() => CAMERA_PRESETS[focus], [focus]);

  useEffect(() => {
    desiredPosition.fromArray(preset.position);
    desiredTarget.fromArray(preset.target);
  }, [preset]);

  useFrame((_, delta) => {
    desiredPosition.fromArray(preset.position);
    desiredTarget.fromArray(preset.target);

    const lerpStrength = 1 - Math.pow(0.001, delta);

    camera.position.lerp(desiredPosition, lerpStrength);

    const controlsInstance = controls.current;
    if (controlsInstance) {
      tempPosition.copy(controlsInstance.target);
      lerpVector.lerpVectors(tempPosition, desiredTarget, lerpStrength);
      controlsInstance.target.copy(lerpVector);
      controlsInstance.update();
    }
  });

  return null;
}

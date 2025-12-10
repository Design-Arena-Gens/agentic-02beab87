'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox, useCursor } from '@react-three/drei';
import { WATCH_PART_DETAILS, type WatchPartId } from '@/data/parts';
import { useWatchStore } from '@/state/useWatchStore';

type WatchPartKey = WatchPartId;
type GearId =
  | 'mainspringBarrel'
  | 'centerWheel'
  | 'thirdWheel'
  | 'fourthWheel'
  | 'escapeWheel';

interface GearConfig {
  id: GearId;
  position: [number, number, number];
  radius: number;
  thickness: number;
  teeth: number;
  toothDepth: number;
  driver: GearId | null;
  pinionTeeth: number;
  pinionRadius: number;
  materialColor: string;
  initialSpeed?: number;
}

interface AnimatedGearProps {
  config: GearConfig;
  speed: number;
}

const gearConfigs: GearConfig[] = [
  {
    id: 'mainspringBarrel',
    position: [-3.4, 0.25, 0],
    radius: 2.2,
    thickness: 0.55,
    teeth: 96,
    toothDepth: 0.25,
    driver: null,
    pinionTeeth: 0,
    pinionRadius: 0,
    materialColor: '#b49f74',
    initialSpeed: 0.6,
  },
  {
    id: 'centerWheel',
    position: [-0.65, 0.25, 0],
    radius: 1.6,
    thickness: 0.45,
    teeth: 64,
    toothDepth: 0.2,
    driver: 'mainspringBarrel',
    pinionTeeth: 12,
    pinionRadius: 0.6,
    materialColor: '#d1c49d',
  },
  {
    id: 'thirdWheel',
    position: [1.9, -0.85, 0],
    radius: 1.35,
    thickness: 0.4,
    teeth: 60,
    toothDepth: 0.18,
    driver: 'centerWheel',
    pinionTeeth: 10,
    pinionRadius: 0.52,
    materialColor: '#d4caa5',
  },
  {
    id: 'fourthWheel',
    position: [3.55, 1.35, 0],
    radius: 1.05,
    thickness: 0.36,
    teeth: 54,
    toothDepth: 0.16,
    driver: 'thirdWheel',
    pinionTeeth: 8,
    pinionRadius: 0.42,
    materialColor: '#d9cfaf',
  },
  {
    id: 'escapeWheel',
    position: [5.35, -0.15, 0],
    radius: 0.75,
    thickness: 0.3,
    teeth: 15,
    toothDepth: 0.28,
    driver: 'fourthWheel',
    pinionTeeth: 7,
    pinionRadius: 0.32,
    materialColor: '#b3cfd4',
  },
];

function createGearGeometry(teeth: number, radius: number, toothDepth: number, thickness: number) {
  const shape = new THREE.Shape();
  const steps = teeth * 4;
  const baseRadius = radius - toothDepth;
  for (let step = 0; step <= steps; step++) {
    const angle = (step / steps) * Math.PI * 2;
    const mod = step % 4;
    const currentRadius =
      mod === 1 || mod === 2
        ? radius
        : mod === 0
          ? baseRadius
          : baseRadius + toothDepth * 0.45;
    const x = currentRadius * Math.cos(angle);
    const y = currentRadius * Math.sin(angle);
    if (step === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }

  const extrudeSettings = {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: Math.max(12, teeth),
    steps: 1,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  return geometry;
}

function createRingGeometry(innerRadius: number, outerRadius: number, segments = 128) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ShapeGeometry(shape, segments);
  geometry.center();
  return geometry;
}

function useGearSpeeds() {
  return useMemo(() => {
    const speeds = new Map<GearId, number>();
    const configMap = new Map(gearConfigs.map((g) => [g.id, g]));

    const computeSpeed = (gearId: GearId): number => {
      if (speeds.has(gearId)) return speeds.get(gearId)!;
      const config = configMap.get(gearId)!;
      if (!config.driver) {
        const base = config.initialSpeed ?? 0;
        speeds.set(gearId, base);
        return base;
      }
      const driverSpeed = computeSpeed(config.driver);
      const driver = configMap.get(config.driver)!;
      const speed = -driverSpeed * (driver.teeth / config.pinionTeeth);
      speeds.set(gearId, speed);
      return speed;
    };

    gearConfigs.forEach((gear) => computeSpeed(gear.id));
    return speeds;
  }, []);
}

function Gear({ config, speed }: AnimatedGearProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pinionRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(
    () => createGearGeometry(config.teeth, config.radius, config.toothDepth, config.thickness),
    [config.teeth, config.radius, config.toothDepth, config.thickness],
  );

  const pinionGeometry = useMemo(() => {
    if (!config.pinionRadius) return null;
    return createGearGeometry(
      config.pinionTeeth,
      config.pinionRadius,
      config.toothDepth * 0.65,
      config.thickness * 0.6,
    );
  }, [config.pinionRadius, config.pinionTeeth, config.toothDepth, config.thickness]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += speed * delta;
    }
    if (pinionRef.current) {
      pinionRef.current.rotation.z += speed * delta;
    }
  });

  return (
    <group position={config.position}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={config.materialColor}
          metalness={0.85}
          roughness={0.28}
        />
      </mesh>
      {pinionGeometry && (
        <mesh
          ref={pinionRef}
          geometry={pinionGeometry}
          position={[0, 0, -config.thickness * 0.85]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#a0a4a8"
            metalness={0.9}
            roughness={0.22}
          />
        </mesh>
      )}
      <mesh position={[0, 0, config.thickness * 0.65]}>
        <cylinderGeometry args={[0.08, 0.08, config.thickness * 2.1, 24]} />
        <meshStandardMaterial color="#b9bec6" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function MainPlate() {
  const plateRef = useRef<THREE.Mesh>(null);
  return (
    <group>
      <mesh
        ref={plateRef}
        rotation={[Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <cylinderGeometry args={[8.2, 8.2, 0.45, 128]} />
        <meshStandardMaterial color="#c9b79a" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.35]} receiveShadow>
        <cylinderGeometry args={[8.5, 8.5, 0.18, 128]} />
        <meshStandardMaterial color="#232324" metalness={0.1} roughness={0.85} />
      </mesh>
    </group>
  );
}

function CaseRing() {
  const ringGeometry = useMemo(() => createRingGeometry(8.4, 8.9, 256), []);
  return (
    <mesh
      geometry={ringGeometry}
      rotation={[Math.PI / 2, 0, 0]}
      position={[0, 0.35, 0]}
      receiveShadow
    >
      <meshStandardMaterial color="#ece8df" metalness={0.15} roughness={0.6} />
    </mesh>
  );
}

function DialLayer() {
  const dialVisible = useWatchStore((state) => state.layers.showDial);
  const selectPart = useWatchStore((state) => state.selectPart);
  const selected = useWatchStore((state) => state.selectedPart?.id === WATCH_PART_DETAILS.dial.id);
  const [hovered, setHovered] = useState(false);
  useCursor(dialVisible && hovered);

  const dialGeometry = useMemo(() => createRingGeometry(1.1, 7.3, 256), []);

  return (
    <group visible={dialVisible}>
      <group
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          setHovered(false);
        }}
        onClick={(event) => {
          event.stopPropagation();
          selectPart(WATCH_PART_DETAILS.dial);
        }}
        scale={selected ? 1.02 : hovered ? 1.01 : 1}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.35, 0]} geometry={dialGeometry} receiveShadow>
          <meshStandardMaterial color="#f1f0ee" metalness={0.1} roughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.37, 0]}>
          <circleGeometry args={[1.08, 48]} />
          <meshStandardMaterial color="#e3e1de" metalness={0.1} roughness={0.3} />
        </mesh>
        <HourMarkers />
      </group>
    </group>
  );
}

function HourMarkers() {
  const count = 60;
  const radius = 7.1;
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const isHour = i % 5 === 0;
        const length = isHour ? 0.5 : 0.25;
        const thickness = isHour ? 0.08 : 0.05;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        return (
          <mesh
            key={i}
            position={[x, 1.39, y]}
            rotation={[-Math.PI / 2, angle, 0]}
            castShadow
          >
            <boxGeometry args={[length, thickness, 0.06]} />
            <meshStandardMaterial color="#b69d7a" metalness={0.5} roughness={0.35} />
          </mesh>
        );
      })}
    </group>
  );
}

function BridgeAssembly() {
  const visible = useWatchStore((state) => state.layers.showBridges);
  const selectPart = useWatchStore((state) => state.selectPart);
  const selected = useWatchStore((state) => state.selectedPart?.id === WATCH_PART_DETAILS.bridges.id);
  const [hovered, setHovered] = useState(false);
  useCursor(visible && hovered);

  return (
    <group visible={visible}>
      <group
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          setHovered(false);
        }}
        onClick={(event) => {
          event.stopPropagation();
          selectPart(WATCH_PART_DETAILS.bridges);
        }}
        scale={selected ? 1.03 : hovered ? 1.015 : 1}
      >
        <RoundedBox
          position={[-3.35, 0.78, 0]}
          args={[3.8, 0.32, 2.9]}
          radius={0.28}
          smoothness={4}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color="#d7c9ae" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        <RoundedBox
          position={[-0.8, 0.78, 0]}
          args={[3.2, 0.3, 3.2]}
          radius={0.24}
          smoothness={4}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color="#d8cdb2" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        <RoundedBox
          position={[3.9, 0.78, 0]}
          args={[3.6, 0.28, 3.2]}
          radius={0.26}
          smoothness={4}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color="#dacfb4" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.8, 0]} receiveShadow>
          <cylinderGeometry args={[1.25, 1.25, 0.24, 48]} />
          <meshStandardMaterial color="#cfbe9e" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function WatchHands() {
  const centerRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!centerRef.current) return;
    centerRef.current.rotation.y += delta * 0.1;
  });
  return (
    <group position={[-0.65, 1.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.18, 18]} />
        <meshStandardMaterial color="#202123" metalness={0.2} roughness={0.5} />
      </mesh>
      <group ref={centerRef}>
        <mesh position={[0, 0, 3.45]}>
          <boxGeometry args={[0.14, 0.12, 6.6]} />
          <meshStandardMaterial color="#1a1d20" metalness={0.25} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 2.4]}>
          <boxGeometry args={[0.08, 0.08, 4.2]} />
          <meshStandardMaterial color="#b79c74" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function GearTrain() {
  const visible = useWatchStore((state) => state.layers.showGearTrain);
  const speeds = useGearSpeeds();
  return (
    <group visible={visible}>
      {gearConfigs.map((gear) => {
        const speed = speeds.get(gear.id)!;
        return <GearInteractive key={gear.id} gear={gear} speed={speed} />;
      })}
    </group>
  );
}

function GearInteractive({ gear, speed }: { gear: GearConfig; speed: number }) {
  const partKey = gear.id as WatchPartKey;
  const selectPart = useWatchStore((state) => state.selectPart);
  const selected = useWatchStore((state) => state.selectedPart?.id === partKey);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(false);
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    selectPart(WATCH_PART_DETAILS[partKey]);
  };

  return (
    <group
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
      scale={selected ? 1.04 : hovered ? 1.02 : 1}
    >
      <AnimatedPartGlow active={hovered || selected} targetPosition={gear.position} />
      <Gear config={gear} speed={speed} />
    </group>
  );
}

const glowScaleTarget = new THREE.Vector3(1, 1, 1);

function AnimatedPartGlow({
  active,
  targetPosition,
}: {
  active: boolean;
  targetPosition: [number, number, number];
}) {
  const meshRef = useRef<THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>>(null);
  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = active ? 1 : 0.2;
    glowScaleTarget.setScalar(targetScale);
    meshRef.current.scale.lerp(glowScaleTarget, 1 - Math.pow(0.01, delta));
    const material = meshRef.current.material;
    material.opacity = THREE.MathUtils.lerp(
      material.opacity,
      active ? 0.45 : 0,
      1 - Math.pow(0.01, delta),
    );
  });
  return (
    <mesh
      ref={meshRef}
      position={[targetPosition[0], targetPosition[1] + 0.01, targetPosition[2]]}
      scale={[0.2, 0.2, 0.2]}
    >
      <circleGeometry args={[2.35, 64]} />
      <meshBasicMaterial color="#5dc2ff" transparent opacity={0} />
    </mesh>
  );
}

function Escapement() {
  const visible = useWatchStore((state) => state.layers.showEscapement);
  const escapeInfo = WATCH_PART_DETAILS.escapeWheel;
  const palletInfo = WATCH_PART_DETAILS.palletFork;
  const selectPart = useWatchStore((state) => state.selectPart);
  const escapeKey = escapeInfo.id as WatchPartKey;
  const palletKey = palletInfo.id as WatchPartKey;
  const escapeSelected = useWatchStore((state) => state.selectedPart?.id === escapeKey);
  const palletSelected = useWatchStore((state) => state.selectedPart?.id === palletKey);
  const [escapeHovered, setEscapeHovered] = useState(false);
  const [palletHovered, setPalletHovered] = useState(false);
  useCursor(escapeHovered || palletHovered);

  const escapeWheelRef = useRef<THREE.Mesh>(null);
  const palletRef = useRef<THREE.Group>(null);
  const beatPhase = useRef(0);

  useFrame((_, delta) => {
    beatPhase.current += delta * 4.6;
    if (escapeWheelRef.current) {
      escapeWheelRef.current.rotation.z -= delta * 18;
    }
    if (palletRef.current) {
      palletRef.current.rotation.z = Math.sin(beatPhase.current) * 0.28;
    }
  });

  return (
    <group visible={visible} position={[5.35, 0.25, 0]}>
      <group
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setEscapeHovered(true);
        }}
        onPointerOut={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setEscapeHovered(false);
        }}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          selectPart(escapeInfo);
        }}
        scale={escapeSelected ? 1.05 : escapeHovered ? 1.02 : 1}
      >
        <mesh ref={escapeWheelRef} rotation={[0, 0, Math.PI / 6]}>
          <torusGeometry args={[0.75, 0.05, 12, 48]} />
          <meshStandardMaterial color="#9bd3ff" metalness={0.5} roughness={0.2} />
        </mesh>
      </group>
      <group
        ref={palletRef}
        position={[0.92, 0, 0]}
        rotation={[0, 0, 0]}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setPalletHovered(true);
        }}
        onPointerOut={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setPalletHovered(false);
        }}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          selectPart(palletInfo);
        }}
        scale={palletSelected ? 1.08 : palletHovered ? 1.03 : 1}
      >
        <mesh>
          <boxGeometry args={[1.25, 0.16, 0.18]} />
          <meshStandardMaterial color="#30353a" metalness={0.2} roughness={0.45} />
        </mesh>
        <mesh position={[0.55, 0.08, 0]}>
          <boxGeometry args={[0.36, 0.08, 0.12]} />
          <meshStandardMaterial color="#ff5e53" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0.55, -0.08, 0]}>
          <boxGeometry args={[0.36, 0.08, 0.12]} />
          <meshStandardMaterial color="#ff5e53" metalness={0.3} roughness={0.4} />
        </mesh>
      </group>
      <mesh position={[0.35, 0.02, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.4, 16]} />
        <meshStandardMaterial color="#cad3d8" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  );
}

function BalanceAssembly() {
  const visible = useWatchStore((state) => state.layers.showBalance);
  const balanceInfo = WATCH_PART_DETAILS.balanceWheel;
  const hairspringInfo = WATCH_PART_DETAILS.hairspring;
  const selectPart = useWatchStore((state) => state.selectPart);
  const balanceKey = balanceInfo.id as WatchPartKey;
  const springKey = hairspringInfo.id as WatchPartKey;
  const balanceSelected = useWatchStore((state) => state.selectedPart?.id === balanceKey);
  const springSelected = useWatchStore((state) => state.selectedPart?.id === springKey);
  const [balanceHovered, setBalanceHovered] = useState(false);
  const [springHovered, setSpringHovered] = useState(false);
  useCursor(balanceHovered || springHovered);

  const balanceRef = useRef<THREE.Mesh>(null);
  const springRef = useRef<THREE.Mesh>(null);
  const beatPhase = useRef(0);

  useFrame((_, delta) => {
    beatPhase.current += delta * 6.8;
    if (balanceRef.current) {
      balanceRef.current.rotation.z = Math.sin(beatPhase.current) * 0.65;
    }
    if (springRef.current) {
      const material = springRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.65 + Math.sin(beatPhase.current) * 0.15;
    }
  });

  const coilPoints = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const turns = 5;
    const radialStep = 0.14;
    const baseRadius = 0.35;
    const segments = 260;
    for (let i = 0; i < segments; i++) {
      const t = (i / (segments - 1)) * turns * Math.PI * 2;
      const radius = baseRadius + radialStep * (t / (Math.PI * 2));
      points.push(new THREE.Vector3(Math.cos(t) * radius, Math.sin(t) * radius, 0));
    }
    return new THREE.CatmullRomCurve3(points);
  }, []);

  const springGeometry = useMemo(() => {
    const geometry = new THREE.TubeGeometry(coilPoints, 300, 0.03, 16, false);
    geometry.center();
    return geometry;
  }, [coilPoints]);

  return (
    <group visible={visible} position={[6.7, 0.3, 0]}>
      <group
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setBalanceHovered(true);
        }}
        onPointerOut={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setBalanceHovered(false);
        }}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          selectPart(balanceInfo);
        }}
        scale={balanceSelected ? 1.08 : balanceHovered ? 1.04 : 1}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} ref={balanceRef} castShadow>
          <torusGeometry args={[1.26, 0.22, 24, 96]} />
          <meshStandardMaterial color="#f0c36d" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.9, 18]} />
          <meshStandardMaterial color="#cbd2d8" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.9, 18]} />
          <meshStandardMaterial color="#cbd2d8" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>
      <group
        position={[0, 0, 0]}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setSpringHovered(true);
        }}
        onPointerOut={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setSpringHovered(false);
        }}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          selectPart(hairspringInfo);
        }}
        scale={springSelected ? 1.02 : springHovered ? 1.01 : 1}
      >
        <mesh ref={springRef} rotation={[Math.PI / 2, 0, 0]}>
          <primitive object={springGeometry} />
          <meshBasicMaterial color="#7bd4f8" transparent opacity={0.6} />
        </mesh>
      </group>
    </group>
  );
}

export function WatchMechanism() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <CaseRing />
      <MainPlate />
      <DialLayer />
      <BridgeAssembly />
      <GearTrain />
      <Escapement />
      <BalanceAssembly />
      <WatchHands />
    </group>
  );
}

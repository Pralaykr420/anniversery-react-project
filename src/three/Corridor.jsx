import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ROOMS } from '../rooms-data';
import { ART } from '../lib/images';
import { journey } from '../store';

const SPACING = 15;
const DEPTH = SPACING * ROOMS.length;

function Arch({ z, color }) {
  return (
    <group position={[0, 0, z]}>
      <mesh>
        <torusGeometry args={[3.4, 0.07, 12, 64]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.4]}>
        <torusGeometry args={[3.9, 0.03, 8, 64]} />
        <meshBasicMaterial color="#c9a227" transparent opacity={0.55} />
      </mesh>
      {/* plinth columns */}
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} position={[x, -2.2, 0]}>
          <boxGeometry args={[0.28, 3.4, 0.28]} />
          <meshStandardMaterial color="#241c2e" roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function PhotoPlane({ src, position, rotationY, accent }) {
  const tex = useMemo(() => {
    if (!src) return null;
    const t = new THREE.TextureLoader().load(src);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [src]);
  if (!tex) return null;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, -0.06]}>
        <planeGeometry args={[2.5, 3.15]} />
        <meshStandardMaterial color="#c9a227" roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh>
        <planeGeometry args={[2.3, 2.95]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Particles({ reduced }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const N = 1100;
    const positions = new Float32Array(N * 3);
    const colors = new Float32Array(N * 3);
    const palette = ROOMS.map((r) => new THREE.Color(r.accent));
    for (let i = 0; i < N; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 2] = 6 - Math.random() * (DEPTH + 14);
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    return { positions, colors };
  }, []);
  useFrame((state, delta) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.z += delta * 0.012;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.16;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} vertexColors transparent opacity={0.85} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Rig({ reduced }) {
  const { camera, scene } = useThree();
  const fogColors = useMemo(() => ROOMS.map((r) => new THREE.Color(r.fog)), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const targetZ = 7 - journey.progress * (DEPTH + 4);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, reduced ? 8 : 2.6, d);
    const px = reduced ? 0 : journey.pointerX * 0.55;
    const py = reduced ? 0 : -journey.pointerY * 0.35;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px, 3, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.15 + py + Math.sin(state.clock.elapsedTime * 0.5) * (reduced ? 0 : 0.05), 3, d);
    camera.lookAt(camera.position.x * 0.4, 0.1, camera.position.z - 10);
    // fog / background melt between room palettes
    const f = THREE.MathUtils.clamp(journey.progress * (ROOMS.length - 1), 0, ROOMS.length - 1.001);
    const i = Math.floor(f);
    tmp.copy(fogColors[i]).lerp(fogColors[i + 1], f - i);
    if (scene.fog) scene.fog.color.lerp(tmp, 1 - Math.exp(-3 * d));
    if (scene.background && scene.background.isColor) scene.background.lerp(tmp, 1 - Math.exp(-3 * d));
  });
  return null;
}

export default function Corridor({ images, reduced }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 62, near: 0.1, far: 90, position: [0, 0.15, 7] }}
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
      aria-hidden
    >
      <color attach="background" args={['#0a1622']} />
      <fog attach="fog" args={['#0a1622', 9, 34]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 6]} intensity={0.7} color="#ffe9c4" />
      <Rig reduced={reduced} />
      <Particles reduced={reduced} />
      {/* polished floor strip guiding the eye down the corridor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.55, -DEPTH / 2]}>
        <planeGeometry args={[16, DEPTH + 26]} />
        <meshStandardMaterial color="#14101b" roughness={0.25} metalness={0.65} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.53, -DEPTH / 2]}>
        <planeGeometry args={[0.14, DEPTH + 26]} />
        <meshBasicMaterial color="#c9a227" transparent opacity={0.8} />
      </mesh>
      {ROOMS.map((room, i) => {
        const z = -i * SPACING;
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <group key={room.id}>
            <Arch z={z} color={room.accent} />
            <PhotoPlane
              src={images[ART[room.art]]}
              position={[side * 6.6, 0.25, z - 5.5]}
              rotationY={side * -0.5}
              accent={room.accent}
            />
            <PhotoPlane
              src={images[ART[ROOMS[(i + 5) % ROOMS.length].art]]}
              position={[-side * 7.2, -0.15, z - 11]}
              rotationY={side * 0.55}
              accent={room.accent}
            />
          </group>
        );
      })}
    </Canvas>
  );
}

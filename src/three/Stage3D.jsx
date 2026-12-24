import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFilm } from '../store/useFilm';

/**
 * Persistent real-time 3D depth layer inside the phone frame.
 * A particle heart constellation + sparkle field that re-frames and
 * re-colours per scene, sitting above scene backgrounds but below
 * the dock/topbar, pointer-events none so it never blocks the film.
 * Strongest in the finale; a whisper of depth elsewhere.
 */
const SCENE_TINT = [
  '#ffd98a', '#e8843c', '#7fb069', '#ff8fab', '#a8b2ff', '#e2607a',
  '#8ea2ff', '#f2b04e', '#ff9e7a', '#ffd98a', '#e8b4ff', '#ffb3c6',
];

function heartPoints(n = 420, scale = 0.085) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push(new THREE.Vector3(x * scale, y * scale, (Math.random() - 0.5) * 0.5));
  }
  return pts;
}

function Constellation() {
  const scene = useFilm((s) => s.scene);
  const group = useRef();
  const points = useRef();
  const line = useRef();
  const { positions, lineGeo } = useMemo(() => {
    const pts = heartPoints();
    const positions = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => positions.set([p.x, p.y, p.z], i * 3));
    return { positions, lineGeo: new THREE.BufferGeometry().setFromPoints(pts) };
  }, []);
  const tint = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.elapsedTime;
    const finale = scene === 11;
    const prologue = scene === 0;
    const targetOpacity = finale ? 0.95 : prologue ? 0.4 : 0.14;
    const targetScale = (finale ? 1.25 : prologue ? 0.95 : 0.8) * (1 + Math.sin(t * 1.9) * 0.025);
    const targetY = finale ? 0.55 : 1.5;
    if (group.current) {
      const s = THREE.MathUtils.damp(group.current.scale.x, targetScale, 2.5, delta);
      group.current.scale.setScalar(s);
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, targetY, 2.5, delta);
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y, Math.sin(t * 0.22) * 0.3 + pointer.x * 0.35, 3, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.18, 3, delta);
    }
    tint.set(SCENE_TINT[scene]);
    if (points.current) {
      points.current.material.opacity = THREE.MathUtils.damp(points.current.material.opacity, targetOpacity, 3, delta);
      points.current.material.color.lerp(tint, 0.04);
    }
    if (line.current) {
      line.current.material.opacity = THREE.MathUtils.damp(
        line.current.material.opacity, finale ? 0.5 : 0.06, 3, delta);
      line.current.material.color.lerp(tint, 0.04);
    }
  });

  return (
    <group ref={group} position={[0, 1.5, -2.6]}>
      <lineLoop ref={line} geometry={lineGeo}>
        <lineBasicMaterial color="#ffb3c6" transparent opacity={0.1} />
      </lineLoop>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.045} color="#ffd98a" transparent opacity={0.3}
          depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

export default function Stage3D() {
  const scene = useFilm((s) => s.scene);
  return (
    <div aria-hidden="true" style={{
      position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none',
      mixBlendMode: 'screen',
    }}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6], fov: 55 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.35}>
          <Constellation />
        </Float>
        <Sparkles
          count={scene === 11 ? 140 : 60}
          scale={[7, 11, 3]}
          size={scene === 11 ? 3.2 : 2}
          speed={0.35}
          color={SCENE_TINT[scene]}
          opacity={scene === 11 ? 0.8 : 0.35}
        />
      </Canvas>
    </div>
  );
}

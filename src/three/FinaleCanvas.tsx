import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, Stars, Html } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ORBS, useImages } from '../lib/images';

/**
 * The finale in real 3D: memory-orbs as floating photo planes you can
 * tap, a heart-shaped constellation drawn from 220 glowing points,
 * starfield + sparkles, bloom post-processing. Pointer parallax
 * tilts the whole rig; DPR capped for phones.
 */

function heartPoints(n = 220, scale = 0.115): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push(new THREE.Vector3(x * scale, y * scale + 0.55, 0));
  }
  return pts;
}

function Constellation() {
  const ref = useRef<THREE.Points>(null);
  const lineRef = useRef<THREE.LineLoop>(null);
  const { positions, lineGeo } = useMemo(() => {
    const pts = heartPoints();
    const positions = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => positions.set([p.x, p.y, p.z], i * 3));
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    return { positions, lineGeo };
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const s = 1 + Math.sin(t * 1.7) * 0.035; // heartbeat
    ref.current?.scale.setScalar(s);
    lineRef.current?.scale.setScalar(s);
    if (ref.current) (ref.current.material as THREE.PointsMaterial).opacity = 0.75 + Math.sin(t * 2.4) * 0.25;
  });
  return (
    <group position={[0, 0.55, -1.6]}>
      <lineLoop ref={lineRef} geometry={lineGeo}>
        <lineBasicMaterial color="#fb7185" transparent opacity={0.5} />
      </lineLoop>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.055} color="#fcd34d" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

function Orb({ index, position, onOpen }: { index: number; position: [number, number, number]; onOpen: (i: number) => void }) {
  const imgs = useImages();
  const orb = ORBS[index];
  const [hover, setHover] = useState(false);
  const texture = useMemo(() => {
    const src = imgs[orb.img];
    if (!src) return null;
    const tex = new THREE.TextureLoader().load(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [imgs, orb.img]);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.35 + index; });
  return (
    <Float speed={2.1} rotationIntensity={0.35} floatIntensity={0.9}>
      <group position={position}>
        <mesh
          scale={hover ? 1.14 : 1}
          onClick={(e) => { e.stopPropagation(); onOpen(index); }}
          onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
        >
          <circleGeometry args={[0.42, 48]} />
          {texture
            ? <meshBasicMaterial map={texture} toneMapped={false} />
            : <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={0.7} />}
        </mesh>
        <mesh ref={ring}>
          <ringGeometry args={[0.45, 0.475, 64]} />
          <meshBasicMaterial color="#fcd34d" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <Html center position={[0, -0.62, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="whitespace-nowrap rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur">
            {orb.label}
          </span>
        </Html>
      </group>
    </Float>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.22, 2.2, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.14, 2.2, delta);
  });
  return <group ref={group}>{children}</group>;
}

export default function FinaleCanvas({ onOpenOrb }: { onOpenOrb: (i: number) => void }) {
  const positions = useMemo<[number, number, number][]>(() => {
    // Golden-angle spiral so nine orbs ring the constellation evenly.
    return ORBS.map((_, i) => {
      const a = i * 2.39996;
      const r = 1.55 + (i % 3) * 0.5;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.72 + 0.35, -0.4 - (i % 3) * 0.55];
    });
  }, []);
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.4, 6.4], fov: 52 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 3, 4]} intensity={26} color="#fb7185" />
      <pointLight position={[-4, -2, 3]} intensity={16} color="#fbbf24" />
      <Suspense fallback={null}>
        <Rig>
          <Stars radius={46} depth={26} count={2600} factor={3.4} saturation={0.5} fade speed={0.7} />
          <Sparkles count={130} scale={[8, 5.5, 3]} size={2.6} speed={0.35} color="#fda4af" opacity={0.7} />
          <Constellation />
          {positions.map((p, i) => <Orb key={ORBS[i].label} index={i} position={p} onOpen={onOpenOrb} />)}
        </Rig>
      </Suspense>
      <EffectComposer>
        <Bloom intensity={0.85} luminanceThreshold={0.22} luminanceSmoothing={0.3} mipmapBlur />
        <Vignette eskil={false} offset={0.22} darkness={0.72} />
      </EffectComposer>
    </Canvas>
  );
}

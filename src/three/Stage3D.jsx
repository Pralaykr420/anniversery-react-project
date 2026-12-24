import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, Stars } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFilm } from '../store/useFilm';
import { ORBS, useImages } from '../lib/images';

/**
 * Persistent real-time 3D stage behind the whole film.
 * - A particle heart constellation that drifts, beats and re-frames per scene
 * - Floating photo planes with true perspective in the finale
 * - Pointer-parallax camera rig; scene changes dolly the camera
 * One canvas for the entire experience — no remount between scenes.
 */

function heartCurvePoints(n = 340, scale = 0.105) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push(new THREE.Vector3(x * scale, y * scale + 0.4, (Math.random() - 0.5) * 0.35));
  }
  return pts;
}

function Constellation({ active }) {
  const ref = useRef();
  const lineRef = useRef();
  const { positions, lineGeo } = useMemo(() => {
    const pts = heartCurvePoints();
    const positions = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => positions.set([p.x, p.y, p.z], i * 3));
    return { positions, lineGeo: new THREE.BufferGeometry().setFromPoints(pts) };
  }, []);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const beat = 1 + Math.sin(t * 1.9) * 0.03 + Math.sin(t * 3.8) * 0.012;
    const target = active ? beat : beat * 0.82;
    if (ref.current) {
      const s = THREE.MathUtils.damp(ref.current.scale.x, target, 3, delta);
      ref.current.scale.setScalar(s);
      ref.current.rotation.y = Math.sin(t * 0.22) * 0.28;
      ref.current.material.opacity = THREE.MathUtils.damp(ref.current.material.opacity, active ? 0.95 : 0.16, 3, delta);
    }
    if (lineRef.current) {
      lineRef.current.scale.copy(ref.current.scale);
      lineRef.current.rotation.y = ref.current.rotation.y;
      lineRef.current.material.opacity = active ? 0.55 : 0.05;
    }
  });
  return (
    <group position={[0, 1.15, -3.1]}>
      <lineLoop ref={lineRef} geometry={lineGeo}>
        <lineBasicMaterial color="#e14b32" transparent opacity={0.2} />
      </lineLoop>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.045} color="#e8c87a" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>
    </group>
  );
}

function PhotoPlane({ index, position, rotationY, onOpen, visible }) {
  const imgs = useImages();
  const orb = ORBS[index];
  const group = useRef();
  const texture = useMemo(() => {
    const src = imgs[orb.img];
    if (!src) return null;
    const tex = new THREE.TextureLoader().load(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [imgs, orb.img]);
  useFrame((_, delta) => {
    if (!group.current) return;
    const target = visible ? 1 : 0.0001;
    const s = THREE.MathUtils.damp(group.current.scale.x, target, 4, delta);
    group.current.scale.setScalar(s);
    group.current.visible = s > 0.02;
  });
  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.7}>
      <group ref={group} position={position} rotation={[0, rotationY, 0]} scale={0.0001}>
        <mesh
          onClick={(e) => { if (visible) { e.stopPropagation(); onOpen(index); } }}
          onPointerOver={() => { if (visible) document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = ''; }}
        >
          <planeGeometry args={[0.62, 0.86]} />
          {texture
            ? <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
            : <meshStandardMaterial color="#e14b32" emissive="#c73e2c" emissiveIntensity={0.6} side={THREE.DoubleSide} />}
        </mesh>
        <mesh position={[0, 0, -0.012]}>
          <planeGeometry args={[0.68, 0.93]} />
          <meshBasicMaterial color="#f4ede1" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </Float>
  );
}

function Rig({ scene }) {
  const { camera, pointer } = useThree();
  useFrame((_, delta) => {
    const finale = scene === 11;
    const targetZ = finale ? 7.4 : 6.2 + (scene % 3) * 0.35;
    const targetY = finale ? 0.55 : 0.25;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.6, delta);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.55, 2.4, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY + pointer.y * 0.3, 2.4, delta);
    camera.lookAt(0, 0.55, -1);
  });
  return null;
}

export default function Stage3D({ onOpenOrb }) {
  const scene = useFilm((s) => s.scene);
  const finale = scene === 11;
  const positions = useMemo(
    () =>
      ORBS.map((_, i) => {
        const a = (i / ORBS.length) * Math.PI * 2;
        const r = 1.85;
        return {
          position: [Math.sin(a) * r, Math.cos(a) * 0.55 + 2.95, -Math.cos(a) * 1.1 - 0.6],
          rotationY: Math.sin(a) * 0.55,
        };
      }),
    [],
  );
  return (
    <div className={`fixed inset-0 ${finale ? 'z-[15]' : 'pointer-events-none z-0'}`} aria-hidden={!finale}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.25, 6.2], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: finale ? 'auto' : 'none' }}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[4, 3, 4]} intensity={30} color="#e14b32" />
        <pointLight position={[-4, -2, 3]} intensity={18} color="#c8a24a" />
        <Stars radius={48} depth={28} count={3200} factor={3.2} saturation={0.35} fade speed={0.6} />
        <Sparkles count={140} scale={[9, 6, 4]} position={[0, 0.4, -1]} size={2.4} speed={0.3} color="#e8c87a" opacity={0.55} />
        <Sparkles count={80} scale={[10, 7, 5]} position={[0, 0, -2]} size={3.6} speed={0.18} color="#e14b32" opacity={0.35} />
        <Constellation active={finale || scene === 0} />
        {positions.map((p, i) => (
          <PhotoPlane key={ORBS[i].label} index={i} {...p} visible={finale} onOpen={onOpenOrb} />
        ))}
        <Rig scene={scene} />
      </Canvas>
    </div>
  );
}

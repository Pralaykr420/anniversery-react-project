import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Full-screen cinematic backdrop: a custom GLSL aurora gradient
 * (indigo → rose → amber) plus two drifting sparkle fields.
 * DPR is capped and the canvas is pointer-transparent, so it
 * costs little on phones and never blocks a tap.
 */
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const fragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
  float wave(vec2 p, float t) {
    return sin(p.x * 3.1 + t * 0.22) * 0.5
         + sin(p.y * 4.3 - t * 0.17) * 0.35
         + sin((p.x + p.y) * 2.2 + t * 0.12) * 0.45;
  }
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float w = wave(p, uTime) * 0.5 + 0.5;
    float glow = smoothstep(1.25, 0.0, length(p - vec2(0.35, 0.55)));
    float glow2 = smoothstep(1.1, 0.0, length(p - vec2(-0.6, -0.5)));
    vec3 col = mix(uA, uB, w);
    col = mix(col, uC, glow * 0.55);
    col += vec3(0.45, 0.16, 0.30) * glow2 * 0.5;
    col *= 0.82 + 0.18 * smoothstep(1.4, 0.2, length(p));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Aurora() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uA: { value: new THREE.Color('#0b0714') },
      uB: { value: new THREE.Color('#2a1245') },
      uC: { value: new THREE.Color('#7c2d4e') },
    }),
    [],
  );
  useFrame(({ clock }) => { if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime; });
  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  );
}

export default function Ambient() {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas dpr={[1, 1.6]} gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }} camera={{ position: [0, 0, 6], fov: 55 }} frameloop={reduced ? 'demand' : 'always'}>
        <Aurora />
        <Sparkles count={90} scale={[9, 6, 3]} position={[0, 0, -1]} size={2.2} speed={0.25} color="#fda4af" opacity={0.55} />
        <Sparkles count={60} scale={[10, 7, 4]} position={[0, 0, -2]} size={3.4} speed={0.16} color="#fcd34d" opacity={0.4} />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45" />
    </div>
  );
}

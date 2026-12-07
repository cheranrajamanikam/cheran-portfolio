import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { PROFILE } from '../data/profile';
import { createCRTMaterial } from '../shaders/crtShader';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { PostFX } from '../components/PostFX';

const KEY_ROWS = [
  { keys: 14, z: 0.78, y: 0.068 },
  { keys: 14, z: 0.92, y: 0.06 },
  { keys: 13, z: 1.06, y: 0.052 },
  { keys: 12, z: 1.2, y: 0.044 },
  { keys: 9, z: 1.34, y: 0.036 },
];

function RetroWorkstation({
  onBootComplete,
}: {
  onBootComplete: () => void;
}) {
  const { camera } = useThree();
  const keyMeshRefs = useRef<THREE.Mesh[]>([]);
  const pressedKeys = useRef<Record<number, number>>({});
  const pointer = useRef({ x: 0, y: 0 });
  const phaseStart = useRef<number | null>(null);
  const enteredRef = useRef(false);

  // Dynamic CRT screen canvas
  const { screenCanvas, screenTexture, crtMat } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = createCRTMaterial(tex);
    return { screenCanvas: canvas, screenTexture: tex, crtMat: mat };
  }, []);

  // Mouse cable geometry draped onto charcoal desk
  const cableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.16, 0.04, 0.65),
      new THREE.Vector3(1.18, 0.03, 0.15),
      new THREE.Vector3(0.95, 0.025, -0.25),
      new THREE.Vector3(0.62, 0.05, -0.45),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.011, 8, false);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onKeyDown = () => {
      const idx = Math.floor(Math.random() * keyMeshRefs.current.length);
      pressedKeys.current[idx] = 0.25;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKeyDown);
      cableGeo.dispose();
      screenTexture.dispose();
      crtMat.dispose();
    };
  }, [cableGeo, screenTexture, crtMat]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (phaseStart.current === null) phaseStart.current = t;
    const elapsed = t - phaseStart.current;

    crtMat.uniforms.uTime.value = t;

    // Camera choreography matching the reference recording:
    // 0.0 - 2.6s: Close-up on keyboard, smoothly orbiting & dollying back to reveal full CRT
    // 2.6 - 5.2s: CRT static flickering -> boot terminal lines typing -> glow
    // 5.2 - 6.3s: Camera pushes directly INTO CRT screen -> dissolve to Home
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (elapsed < 2.7) {
      const p = THREE.MathUtils.smoothstep(elapsed / 2.7, 0, 1);
      camPos.lerpVectors(new THREE.Vector3(-0.65, 0.56, 1.55), new THREE.Vector3(0.95, 1.25, 2.85), p);
      camLook.lerpVectors(new THREE.Vector3(-0.15, 0.06, 1.02), new THREE.Vector3(0.05, 0.55, 0.2), p);
      crtMat.uniforms.uStatic.value = 0.92;
    } else if (elapsed < 5.1) {
      const p = THREE.MathUtils.smoothstep((elapsed - 2.7) / 2.4, 0, 1);
      camPos.lerpVectors(new THREE.Vector3(0.95, 1.25, 2.85), new THREE.Vector3(0.0, 0.78, 2.15), p);
      camLook.lerpVectors(new THREE.Vector3(0.05, 0.55, 0.2), new THREE.Vector3(0.0, 0.78, 0.25), p);
      crtMat.uniforms.uStatic.value = THREE.MathUtils.lerp(0.85, 0.05, Math.min(1, p * 1.4));
    } else if (elapsed < 6.25) {
      const p = THREE.MathUtils.smoothstep((elapsed - 5.1) / 1.15, 0, 1);
      camPos.lerpVectors(new THREE.Vector3(0.0, 0.78, 2.15), new THREE.Vector3(0.0, 0.79, 0.42), p);
      camLook.set(0.0, 0.79, 0.1);
      crtMat.uniforms.uStatic.value = 0.03;
      crtMat.uniforms.uGlow.value = 0.6 + p * 1.4;
    } else if (!enteredRef.current) {
      enteredRef.current = true;
      onBootComplete();
    }

    // Subtle cursor parallax
    camPos.x += pointer.current.x * 0.14;
    camPos.y += pointer.current.y * 0.08;
    camera.position.lerp(camPos, Math.min(1, delta * 8));
    camera.lookAt(camLook);

    // Animate random key depressions during close-up pass + user typing
    const ctx = screenCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, 640, 480);

      // Subtle grid on CRT
      ctx.strokeStyle = 'rgba(59, 130, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < 640; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 480);
        ctx.stroke();
      }

      if (elapsed > 2.55) {
        const bootT = elapsed - 2.55;
        ctx.font = '500 20px "JetBrains Mono", monospace';
        const lines = PROFILE.intro.bootLines;
        lines.forEach((line, idx) => {
          const lineStart = idx * 0.42;
          if (bootT > lineStart) {
            const chars = Math.min(line.length, Math.floor((bootT - lineStart) * 34));
            const text = line.slice(0, chars);
            ctx.fillStyle = idx === lines.length - 1 ? '#22d3ee' : idx === 0 ? '#60a5fa' : '#e5e7eb';
            ctx.fillText(`> ${text}`, 46, 98 + idx * 44);
          }
        });

        // Blinking cursor
        if (Math.sin(t * 7) > 0) {
          ctx.fillStyle = '#3b82ff';
          ctx.fillRect(46, 336, 14, 22);
        }
      }
      screenTexture.needsUpdate = true;
    }

    // Keycap wave depression as camera sweeps
    keyMeshRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const baseY = Number(mesh.userData.baseY ?? 0.06);
      const userTimer = pressedKeys.current[idx] ?? 0;
      if (userTimer > 0) {
        pressedKeys.current[idx] = Math.max(0, userTimer - delta);
      }
      const sweepWave =
        elapsed < 2.6
          ? Math.max(0, Math.sin(elapsed * 7.5 - idx * 0.35) * 0.012)
          : 0;
      const pressOffset = userTimer > 0 ? 0.016 : sweepWave;
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, baseY - pressOffset, Math.min(1, delta * 18));
    });
  });

  const beigeBody = '#c9c7bf';
  const beigeDark = '#a8a69e';
  const keyAlpha = '#d6d4cc';
  const keyMod = '#6d6f75';

  let keyCounter = 0;

  return (
    <group>
      {/* Charcoal studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#18181b" roughness={0.88} metalness={0.05} />
      </mesh>
      <ContactShadows position={[0, 0.002, 0.25]} opacity={0.62} scale={6} blur={2.1} far={3} />

      {/* Main Retro Computer Chassis */}
      <group position={[0, 0, -0.15]}>
        {/* Lower desktop unit */}
        <RoundedBox args={[1.64, 0.3, 1.18]} radius={0.035} smoothness={4} position={[0, 0.16, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={beigeBody} roughness={0.55} />
        </RoundedBox>
        {/* Front recessed floppy / drive bezel */}
        <mesh position={[0.25, 0.16, 0.592]}>
          <boxGeometry args={[0.72, 0.14, 0.02]} />
          <meshStandardMaterial color={beigeDark} roughness={0.65} />
        </mesh>
        <mesh position={[0.25, 0.17, 0.604]}>
          <boxGeometry args={[0.42, 0.018, 0.01]} />
          <meshStandardMaterial color="#18181b" roughness={0.5} />
        </mesh>
        {/* Tiny RGB rainbow stripe badge */}
        <group position={[-0.62, 0.14, 0.595]}>
          {['#ef4444', '#f59e0b', '#22c55e', '#3b82ff', '#8b5cf6'].map((col, idx) => (
            <mesh key={col} position={[idx * 0.016, 0, 0]}>
              <boxGeometry args={[0.014, 0.036, 0.008]} />
              <meshBasicMaterial color={col} />
            </mesh>
          ))}
        </group>

        {/* CRT Monitor housing */}
        <RoundedBox args={[1.48, 1.06, 1.05]} radius={0.055} smoothness={4} position={[0, 0.82, -0.02]} castShadow receiveShadow>
          <meshStandardMaterial color={beigeBody} roughness={0.52} />
        </RoundedBox>
        {/* Outer monitor bezel */}
        <RoundedBox args={[1.28, 0.88, 0.08]} radius={0.04} smoothness={4} position={[0, 0.83, 0.49]}>
          <meshStandardMaterial color={beigeDark} roughness={0.62} />
        </RoundedBox>
        {/* CRT Glass Screen */}
        <mesh position={[0, 0.83, 0.532]} material={crtMat}>
          <planeGeometry args={[1.14, 0.76]} />
        </mesh>
        {/* Side cooling vents */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0.742, 0.96 - i * 0.06, -0.1]}>
            <boxGeometry args={[0.01, 0.024, 0.52]} />
            <meshStandardMaterial color="#4b4c52" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* Mechanical Keyboard */}
      <group position={[-0.12, 0, 0.02]}>
        <RoundedBox args={[1.56, 0.065, 0.72]} radius={0.02} smoothness={4} position={[0, 0.032, 1.06]} castShadow receiveShadow>
          <meshStandardMaterial color={beigeBody} roughness={0.55} />
        </RoundedBox>
        {KEY_ROWS.map((row, rIdx) => {
          const startX = -0.62;
          return Array.from({ length: row.keys }).map((_, kIdx) => {
            const isSpace = rIdx === 4 && kIdx === 4;
            const width = isSpace ? 0.44 : 0.078;
            const x =
              rIdx === 4
                ? kIdx < 4
                  ? startX + kIdx * 0.095
                  : kIdx === 4
                  ? 0
                  : 0.34 + (kIdx - 5) * 0.095
                : startX + kIdx * 0.095;
            const isMod = kIdx === 0 || kIdx === row.keys - 1 || rIdx === 0;
            const currentIdx = keyCounter++;
            return (
              <mesh
                key={`${rIdx}-${kIdx}`}
                ref={(el) => {
                  if (el) {
                    el.userData.baseY = row.y;
                    keyMeshRefs.current[currentIdx] = el;
                  }
                }}
                position={[x, row.y, row.z]}
                castShadow
              >
                <boxGeometry args={[width, 0.03, 0.082]} />
                <meshStandardMaterial color={isMod ? keyMod : keyAlpha} roughness={0.48} />
              </mesh>
            );
          });
        })}
      </group>

      {/* Corded 3-button Mouse */}
      <group position={[1.16, 0.03, 0.92]}>
        <RoundedBox args={[0.26, 0.06, 0.44]} radius={0.028} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial color={beigeBody} roughness={0.5} />
        </RoundedBox>
        {[-0.075, 0, 0.075].map((bx, i) => (
          <mesh key={i} position={[bx, 0.032, -0.11]}>
            <boxGeometry args={[0.062, 0.012, 0.14]} />
            <meshStandardMaterial color={beigeDark} roughness={0.55} />
          </mesh>
        ))}
      </group>
      <mesh geometry={cableGeo} castShadow>
        <meshStandardMaterial color="#8d8b84" roughness={0.68} />
      </mesh>
    </group>
  );
}

export function IntroScene() {
  const introPhase = usePortfolioStore((s) => s.introPhase);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const isMobile = usePortfolioStore((s) => s.isMobile);
  const skipIntro = usePortfolioStore((s) => s.skipIntro);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      skipIntro();
    }
  }, [reducedMotion, skipIntro]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        handleFinish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleFinish = () => {
    if (fadingOut) return;
    setFadingOut(true);
    setTimeout(() => {
      skipIntro();
    }, 520);
  };

  if (introPhase === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="3D workstation boot intro"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-0.65, 0.56, 1.55], fov: 42 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={['#111114']} />
        <fog attach="fog" args={['#111114', 4.5, 11]} />
        <ambientLight intensity={0.42} />
        {/* Large soft key light */}
        <spotLight
          position={[3.5, 5.2, 4.2]}
          angle={0.55}
          penumbra={0.85}
          intensity={42}
          color="#fff7ed"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        {/* Faint blue rim light */}
        <pointLight position={[-3.2, 2.2, -1.8]} intensity={8} color="#3b82ff" distance={10} />
        <RetroWorkstation onBootComplete={handleFinish} />
        <PostFX reducedMotion={reducedMotion} isMobile={isMobile} />
      </Canvas>

      {/* Bottom hint & Skip button */}
      <div className="pointer-events-none fixed inset-x-0 bottom-7 flex items-center justify-center">
        <div className="pointer-events-auto flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[11px] tracking-wider text-zinc-400/80">
            type any key or press esc
          </span>
          <button
            type="button"
            onClick={handleFinish}
            className="glass-pill px-4 py-1.5 rounded-full font-mono text-xs text-zinc-200 hover:text-white hover:border-[#3b82ff]/60 transition-all"
          >
            skip intro →
          </button>
        </div>
      </div>
    </div>
  );
}

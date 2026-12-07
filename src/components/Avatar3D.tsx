import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function StylizedHeadAndShoulders({ pointer, clicked }: { pointer: React.MutableRefObject<{ x: number; y: number }>; clicked: number }) {
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);
  const rootRef = useRef<THREE.Group>(null);
  const blinkState = useRef({ nextBlink: 2.2, blinking: 0 });
  const bounceRef = useRef(0);
  const prevClicked = useRef(clicked);

  useEffect(() => {
    if (clicked !== prevClicked.current) {
      prevClicked.current = clicked;
      bounceRef.current = 1.0;
    }
  }, [clicked]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (headRef.current) {
      const targetRotY = THREE.MathUtils.clamp(pointer.current.x * 0.42, -0.5, 0.5);
      const targetRotX = THREE.MathUtils.clamp(-pointer.current.y * 0.28, -0.32, 0.32);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetRotY, dt * 6);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetRotX, dt * 6);
    }

    // Eye tracking
    const eyeX = THREE.MathUtils.clamp(pointer.current.x * 0.032, -0.035, 0.035);
    const eyeY = THREE.MathUtils.clamp(pointer.current.y * 0.022, -0.025, 0.025);
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.position.x = THREE.MathUtils.lerp(leftEyeRef.current.position.x, -0.155 + eyeX, dt * 10);
      leftEyeRef.current.position.y = THREE.MathUtils.lerp(leftEyeRef.current.position.y, 0.08 + eyeY, dt * 10);
      rightEyeRef.current.position.x = THREE.MathUtils.lerp(rightEyeRef.current.position.x, 0.155 + eyeX, dt * 10);
      rightEyeRef.current.position.y = THREE.MathUtils.lerp(rightEyeRef.current.position.y, 0.08 + eyeY, dt * 10);
    }

    // Natural random blinking
    if (t > blinkState.current.nextBlink) {
      blinkState.current.blinking = 0.16;
      blinkState.current.nextBlink = t + 2.4 + Math.random() * 3.4;
    }
    let lidScaleY = 0.05;
    if (blinkState.current.blinking > 0) {
      blinkState.current.blinking = Math.max(0, blinkState.current.blinking - dt);
      lidScaleY = Math.sin((blinkState.current.blinking / 0.16) * Math.PI) * 1.1 + 0.05;
    }
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = lidScaleY;
      rightLidRef.current.scale.y = lidScaleY;
    }

    // Playful click reaction
    if (rootRef.current) {
      bounceRef.current = Math.max(0, bounceRef.current - dt * 2.8);
      const jump = Math.sin(bounceRef.current * Math.PI) * 0.12;
      rootRef.current.position.y = -0.32 + Math.sin(t * 1.8) * 0.02 + jump;
      rootRef.current.rotation.z = Math.sin(bounceRef.current * Math.PI * 2) * 0.08;
    }
  });

  const skinColor = '#9b6446';
  const hairColor = '#1b191a';
  const shirtColor = '#cdd9ec';

  return (
    <group ref={rootRef} position={[0, -0.32, 0]}>
      {/* Collared shirt & shoulders */}
      <mesh position={[0, -0.44, 0]}>
        <cylinderGeometry args={[0.38, 0.56, 0.55, 24]} />
        <meshStandardMaterial color={shirtColor} roughness={0.65} />
      </mesh>
      {/* Left & right collar lapels */}
      <mesh position={[-0.14, -0.17, 0.22]} rotation={[0.3, 0.2, -0.45]}>
        <boxGeometry args={[0.16, 0.12, 0.04]} />
        <meshStandardMaterial color="#dce6f5" roughness={0.55} />
      </mesh>
      <mesh position={[0.14, -0.17, 0.22]} rotation={[0.3, -0.2, 0.45]}>
        <boxGeometry args={[0.16, 0.12, 0.04]} />
        <meshStandardMaterial color="#dce6f5" roughness={0.55} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.24, 18]} />
        <meshStandardMaterial color={skinColor} roughness={0.55} />
      </mesh>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.24, 0]}>
        {/* Cranium & jaw */}
        <mesh scale={[0.92, 1.06, 0.94]}>
          <sphereGeometry args={[0.41, 28, 28]} />
          <meshStandardMaterial color={skinColor} roughness={0.52} />
        </mesh>
        {/* Subtle stubble jaw tint */}
        <mesh position={[0, -0.16, 0.12]} scale={[0.84, 0.58, 0.78]}>
          <sphereGeometry args={[0.34, 20, 20]} />
          <meshStandardMaterial color="#6a4533" roughness={0.78} />
        </mesh>

        {/* Ears */}
        <mesh position={[-0.38, 0.02, 0]} scale={[0.45, 0.85, 0.55]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>
        <mesh position={[0.38, 0.02, 0]} scale={[0.45, 0.85, 0.55]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>

        {/* Swept short dark hair */}
        <mesh position={[0, 0.22, -0.02]} scale={[0.98, 0.68, 1.02]}>
          <sphereGeometry args={[0.42, 24, 24]} />
          <meshStandardMaterial color={hairColor} roughness={0.72} />
        </mesh>
        {/* Side swept bangs */}
        <mesh position={[-0.1, 0.29, 0.22]} rotation={[0.35, -0.2, -0.25]} scale={[1.1, 0.45, 0.72]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color={hairColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.14, 0.27, 0.2]} rotation={[0.35, 0.22, 0.28]} scale={[0.95, 0.4, 0.68]}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshStandardMaterial color={hairColor} roughness={0.7} />
        </mesh>

        {/* Eyebrows */}
        <mesh position={[-0.15, 0.16, 0.35]} rotation={[0, 0, 0.06]}>
          <boxGeometry args={[0.13, 0.028, 0.04]} />
          <meshStandardMaterial color={hairColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.15, 0.16, 0.35]} rotation={[0, 0, -0.06]}>
          <boxGeometry args={[0.13, 0.028, 0.04]} />
          <meshStandardMaterial color={hairColor} roughness={0.7} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.155, 0.08, 0.33]}>
          <sphereGeometry args={[0.052, 14, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
        <mesh position={[0.155, 0.08, 0.33]}>
          <sphereGeometry args={[0.052, 14, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>

        <group ref={leftEyeRef} position={[-0.155, 0.08, 0.365]}>
          <mesh>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#181210" roughness={0.1} />
          </mesh>
          <mesh position={[0.01, 0.01, 0.02]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        <group ref={rightEyeRef} position={[0.155, 0.08, 0.365]}>
          <mesh>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#181210" roughness={0.1} />
          </mesh>
          <mesh position={[0.01, 0.01, 0.02]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* Eyelids for blinking */}
        <mesh ref={leftLidRef} position={[-0.155, 0.11, 0.365]} scale={[1, 0.05, 1]}>
          <boxGeometry args={[0.11, 0.09, 0.04]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>
        <mesh ref={rightLidRef} position={[0.155, 0.11, 0.365]} scale={[1, 0.05, 1]}>
          <boxGeometry args={[0.11, 0.09, 0.04]} />
          <meshStandardMaterial color={skinColor} roughness={0.55} />
        </mesh>

        {/* Nose */}
        <mesh position={[0, -0.01, 0.39]} rotation={[0.25, 0, 0]}>
          <coneGeometry args={[0.045, 0.11, 12]} />
          <meshStandardMaterial color="#8f593c" roughness={0.55} />
        </mesh>

        {/* Friendly smile */}
        <mesh position={[0, -0.14, 0.35]} rotation={[0.1, 0, Math.PI]}>
          <torusGeometry args={[0.085, 0.016, 10, 20, Math.PI * 0.72]} />
          <meshStandardMaterial color="#3c2119" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

export function Avatar3D({ size = 84 }: { size?: number }) {
  const pointer = useRef({ x: 0, y: 0 });
  const [clicked, setClicked] = useState(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div
      style={{ width: size, height: size }}
      onClick={() => setClicked((c) => c + 1)}
      className="relative rounded-2xl overflow-hidden cursor-pointer bg-gradient-to-b from-[#171b28] to-[#0c0d12] border border-white/15 shadow-lg"
      title="Interactive 3D avatar (click for reaction)"
    >
      <Canvas camera={{ position: [0, 0.08, 1.58], fov: 35 }} dpr={[1, 2]}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[1.8, 2.2, 2.4]} intensity={1.7} color="#fff6eb" />
        <pointLight position={[-1.6, 0.8, 1.5]} intensity={1.2} color="#3b82ff" />
        <StylizedHeadAndShoulders pointer={pointer} clicked={clicked} />
      </Canvas>
    </div>
  );
}

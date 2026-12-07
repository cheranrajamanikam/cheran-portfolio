import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { applyKoiSpineShader, createKoiTexture, KoiPattern } from '../shaders/koiShader';
import { createWaterRippleMaterial } from '../shaders/waterRippleShader';

interface KoiAgent {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  target: THREE.Vector3;
  scale: number;
  pattern: KoiPattern;
  phase: number;
  baseSpeed: number;
  speedRef: { current: number };
  fleeTimer: number;
  depthLayer: 'back' | 'front';
}

function buildKoiBodyGeometry(): THREE.BufferGeometry {
  // Lathe profile along Y then rotated so nose is +Z and tail is -Z
  const points: THREE.Vector2[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = nose, 1 = tail base
    let r = 0;
    if (t < 0.25) {
      r = Math.sin((t / 0.25) * (Math.PI * 0.5)) * 0.145;
    } else {
      r = Math.pow(1 - (t - 0.25) / 0.75, 1.35) * 0.145 + 0.014;
    }
    const y = 0.52 - t * 1.08;
    points.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(points, 18);
  geo.rotateX(Math.PI / 2);
  // Slightly flatten horizontally and deepen dorsoventrally like a real koi
  geo.scale(0.82, 1.05, 1.0);
  geo.computeVertexNormals();
  return geo;
}

function buildTailFinGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.08, 0.22, 0.02, 0.36);
  shape.quadraticCurveTo(-0.02, 0.2, -0.05, 0.06);
  shape.quadraticCurveTo(-0.08, 0.18, -0.02, -0.34);
  shape.quadraticCurveTo(0.06, -0.18, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  // Orient tail vertically in YZ plane behind body (-Z)
  geo.rotateY(Math.PI / 2);
  geo.translate(0, 0, -0.68);
  return geo;
}

function buildPectoralFinGeometry(side: 1 | -1): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.18 * side, 0.08, 0.24 * side, -0.08);
  shape.quadraticCurveTo(0.12 * side, -0.18, 0, -0.06);
  const geo = new THREE.ShapeGeometry(shape, 8);
  geo.rotateX(Math.PI / 2);
  geo.translate(0.09 * side, -0.03, 0.12);
  return geo;
}

interface SingleKoiProps {
  agent: KoiAgent;
  allAgents: React.MutableRefObject<KoiAgent[]>;
  pointerWorld: React.MutableRefObject<THREE.Vector3>;
  pointerSpeed: React.MutableRefObject<number>;
  fleeSignal: React.MutableRefObject<number>;
  bodyGeo: THREE.BufferGeometry;
  tailGeo: THREE.BufferGeometry;
  finLeftGeo: THREE.BufferGeometry;
  finRightGeo: THREE.BufferGeometry;
  texture: THREE.CanvasTexture;
}

function SingleKoi({
  agent,
  allAgents,
  pointerWorld,
  pointerSpeed,
  fleeSignal,
  bodyGeo,
  tailGeo,
  finLeftGeo,
  finRightGeo,
  texture,
}: SingleKoiProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lastFleeHandled = useRef(0);

  const rimColor = useMemo(
    () =>
      agent.pattern === 'biolum'
        ? new THREE.Color('#22d3ee')
        : agent.pattern === 'showa'
        ? new THREE.Color('#8b5cf6')
        : new THREE.Color('#3b82ff'),
    [agent.pattern]
  );

  const { bodyMat, finMat, bodyShader, finShader } = useMemo(() => {
    const bMat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.26,
      metalness: 0.08,
    });
    const fMat = new THREE.MeshPhysicalMaterial({
      color: agent.pattern === 'biolum' ? '#9ee9ff' : '#ffd8c4',
      transparent: true,
      opacity: 0.56,
      roughness: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bSh = applyKoiSpineShader(bMat, agent.phase, agent.speedRef, rimColor, false);
    const fSh = applyKoiSpineShader(fMat, agent.phase, agent.speedRef, rimColor, true);
    return { bodyMat: bMat, finMat: fMat, bodyShader: bSh, finShader: fSh };
  }, [texture, agent.pattern, agent.phase, agent.speedRef, rimColor]);

  useEffect(() => {
    return () => {
      bodyMat.dispose();
      finMat.dispose();
    };
  }, [bodyMat, finMat]);

  const tempSteer = useMemo(() => new THREE.Vector3(), []);
  const tempDiff = useMemo(() => new THREE.Vector3(), []);
  const tempLook = useMemo(() => new THREE.Matrix4(), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Trigger flee on global click/fast pointer pulse
    if (fleeSignal.current !== lastFleeHandled.current) {
      lastFleeHandled.current = fleeSignal.current;
      const dist = agent.position.distanceTo(pointerWorld.current);
      if (dist < 4.5) {
        agent.fleeTimer = 1.25;
      }
    }

    if (pointerSpeed.current > 18 && agent.position.distanceTo(pointerWorld.current) < 2.8) {
      agent.fleeTimer = Math.max(agent.fleeTimer, 0.9);
    }

    if (agent.fleeTimer > 0) {
      agent.fleeTimer = Math.max(0, agent.fleeTimer - dt);
    }

    // Smooth spline-like wander target
    const angle = t * 0.28 + agent.phase;
    const zBase = agent.depthLayer === 'front' ? 1.45 : -2.2;
    agent.target.set(
      Math.sin(angle * 1.15) * 4.4 + Math.cos(angle * 0.5) * 1.4,
      Math.cos(angle * 0.85) * 2.2 + Math.sin(angle * 1.4) * 0.65,
      zBase + Math.sin(angle * 0.7) * 0.9
    );

    // Seek wander target
    tempSteer.copy(agent.target).sub(agent.position).multiplyScalar(0.55);

    // Loose schooling separation
    for (const other of allAgents.current) {
      if (other === agent) continue;
      const d = agent.position.distanceTo(other.position);
      if (d > 0.001 && d < 1.35) {
        tempDiff.copy(agent.position).sub(other.position).normalize().multiplyScalar((1.35 - d) * 1.8);
        tempSteer.add(tempDiff);
      }
    }

    // Gentle curiosity vs fleeing toward cursor
    const distCursor = agent.position.distanceTo(pointerWorld.current);
    if (agent.fleeTimer > 0) {
      tempDiff.copy(agent.position).sub(pointerWorld.current).normalize().multiplyScalar(5.5);
      tempSteer.add(tempDiff);
    } else if (distCursor < 3.6 && distCursor > 0.85) {
      tempDiff.copy(pointerWorld.current).sub(agent.position).normalize().multiplyScalar(0.75);
      tempSteer.add(tempDiff);
    }

    agent.velocity.addScaledVector(tempSteer, dt);
    const maxSpeed = agent.fleeTimer > 0 ? agent.baseSpeed * 2.35 : agent.baseSpeed;
    if (agent.velocity.length() > maxSpeed) {
      agent.velocity.setLength(maxSpeed);
    } else if (agent.velocity.length() < agent.baseSpeed * 0.6) {
      agent.velocity.setLength(agent.baseSpeed * 0.6);
    }

    agent.position.addScaledVector(agent.velocity, dt);
    agent.speedRef.current = agent.velocity.length() / agent.baseSpeed;

    if (groupRef.current) {
      groupRef.current.position.copy(agent.position);
      const dir = tempDiff.copy(agent.velocity).normalize();
      if (dir.lengthSq() > 0.0001) {
        const lookTarget = tempSteer.copy(agent.position).add(dir);
        tempLook.lookAt(lookTarget, agent.position, upVec);
        tempQuat.setFromRotationMatrix(tempLook);
        groupRef.current.quaternion.slerp(tempQuat, Math.min(1, dt * 5.2));
      }
    }

    bodyShader.update(t);
    finShader.update(t);
  });

  return (
    <group ref={groupRef} scale={agent.scale}>
      <mesh geometry={bodyGeo} material={bodyMat} castShadow receiveShadow />
      <mesh geometry={tailGeo} material={finMat} />
      <mesh geometry={finLeftGeo} material={finMat} />
      <mesh geometry={finRightGeo} material={finMat} />
    </group>
  );
}

interface KoiSchoolProps {
  count: number;
  reducedMotion: boolean;
}

export function KoiSchool({ count, reducedMotion }: KoiSchoolProps) {
  const { viewport } = useThree();
  const pointerWorld = useRef(new THREE.Vector3(0, 0, 0));
  const lastPointer = useRef(new THREE.Vector2(0, 0));
  const pointerSpeed = useRef(0);
  const fleeSignal = useRef(0);
  const ripplePulse = useRef(0);

  const bodyGeo = useMemo(() => buildKoiBodyGeometry(), []);
  const tailGeo = useMemo(() => buildTailFinGeometry(), []);
  const finLeftGeo = useMemo(() => buildPectoralFinGeometry(1), []);
  const finRightGeo = useMemo(() => buildPectoralFinGeometry(-1), []);
  const waterMat = useMemo(() => createWaterRippleMaterial(), []);

  const textures = useMemo(() => {
    return {
      kohaku: createKoiTexture('kohaku'),
      showa: createKoiTexture('showa'),
      tancho: createKoiTexture('tancho'),
      biolum: createKoiTexture('biolum'),
    };
  }, []);

  const particlesGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pCount = 90;
    const positions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = -3.5 + Math.random() * 5.5;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const agentsRef = useRef<KoiAgent[]>([]);
  if (agentsRef.current.length !== count) {
    const patterns: KoiPattern[] = ['kohaku', 'showa', 'tancho', 'kohaku', 'biolum', 'showa', 'tancho'];
    agentsRef.current = Array.from({ length: count }, (_, idx) => {
      const angle = (idx / Math.max(1, count)) * Math.PI * 2;
      const depthLayer: 'back' | 'front' = idx % 3 === 0 ? 'front' : 'back';
      return {
        position: new THREE.Vector3(
          Math.cos(angle) * 2.8,
          Math.sin(angle) * 1.4,
          depthLayer === 'front' ? 1.4 : -2.0
        ),
        velocity: new THREE.Vector3(Math.cos(angle + 1.2), Math.sin(angle + 1.2), 0).multiplyScalar(1.2),
        target: new THREE.Vector3(),
        scale: 0.62 + (idx % 3) * 0.14,
        pattern: patterns[idx % patterns.length],
        phase: idx * 1.37,
        baseSpeed: 1.05 + (idx % 4) * 0.16,
        speedRef: { current: 1.0 },
        fleeTimer: 0,
        depthLayer,
      };
    });
  }

  const normalizedPointer = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      normalizedPointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      normalizedPointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onPointerDown = () => {
      fleeSignal.current += 1;
      ripplePulse.current = 1.0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      tailGeo.dispose();
      finLeftGeo.dispose();
      finRightGeo.dispose();
      waterMat.dispose();
      particlesGeo.dispose();
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [bodyGeo, tailGeo, finLeftGeo, finRightGeo, waterMat, particlesGeo, textures]);

  const particleRef = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    const px = (normalizedPointer.current.x * viewport.width) / 2;
    const py = (normalizedPointer.current.y * viewport.height) / 2;
    pointerWorld.current.set(px, py, 0);

    const dx = px - lastPointer.current.x;
    const dy = py - lastPointer.current.y;
    pointerSpeed.current = Math.hypot(dx, dy) / Math.max(delta, 0.016);
    lastPointer.current.set(px, py);

    waterMat.uniforms.uTime.value = state.clock.elapsedTime;
    waterMat.uniforms.uPointer.value.set(
      normalizedPointer.current.x * 0.5 + 0.5,
      normalizedPointer.current.y * 0.5 + 0.5
    );
    ripplePulse.current = Math.max(0, ripplePulse.current - delta * 1.4);
    waterMat.uniforms.uPulse.value = ripplePulse.current;

    if (particleRef.current && !reducedMotion) {
      particleRef.current.rotation.y = state.clock.elapsedTime * 0.015;
    }
  });

  if (reducedMotion) {
    return null;
  }

  return (
    <group>
      <ambientLight intensity={0.48} color="#9cc2ff" />
      <directionalLight position={[4, 6, 5]} intensity={1.35} color="#dcebff" />
      <pointLight position={[-4, -2, 3]} intensity={1.1} color="#8b5cf6" distance={14} />
      <pointLight position={[3, 2, -2]} intensity={0.9} color="#22d3ee" distance={12} />

      {/* Subtle pond ripple caustic plane behind content */}
      <mesh position={[0, 0, -4.4]} material={waterMat}>
        <planeGeometry args={[20, 12]} />
      </mesh>

      {/* Bioluminescent pond motes */}
      <points ref={particleRef} geometry={particlesGeo}>
        <pointsMaterial
          size={0.035}
          color="#60a5fa"
          transparent
          opacity={0.38}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {agentsRef.current.map((agent, idx) => (
        <SingleKoi
          key={idx}
          agent={agent}
          allAgents={agentsRef}
          pointerWorld={pointerWorld}
          pointerSpeed={pointerSpeed}
          fleeSignal={fleeSignal}
          bodyGeo={bodyGeo}
          tailGeo={tailGeo}
          finLeftGeo={finLeftGeo}
          finRightGeo={finRightGeo}
          texture={textures[agent.pattern]}
        />
      ))}
    </group>
  );
}

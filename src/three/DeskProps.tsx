import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { siteMeta } from '../data/portfolio'

interface DeskPropsInput {
  deskMaps: {
    albedo: THREE.Texture
    normal: THREE.Texture
    roughness: THREE.Texture
    ao: THREE.Texture
  }
  metalMaps: {
    normal: THREE.Texture
    roughness: THREE.Texture
  }
  reducedMotion: boolean
}

function createLatteArtTexture(): THREE.CanvasTexture {
  const S = 512
  const canvas = document.createElement('canvas')
  canvas.width = S
  canvas.height = S
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.04, S * 0.5, S * 0.5, S * 0.5)
  grad.addColorStop(0, '#9c5a2c')
  grad.addColorStop(0.55, '#7e431e')
  grad.addColorStop(0.88, '#542911')
  grad.addColorStop(1, '#3b1c0b')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, S, S)

  // Subtle crema micro-bubbles
  ctx.fillStyle = 'rgba(235, 185, 130, 0.14)'
  for (let i = 0; i < 140; i++) {
    const a = (i * 137.5 * Math.PI) / 180
    const r = ((i * 73) % 210) + 18
    ctx.beginPath()
    ctx.arc(S * 0.5 + Math.cos(a) * r, S * 0.5 + Math.sin(a) * r, 1 + (i % 3), 0, Math.PI * 2)
    ctx.fill()
  }

  // Steamed milk heart rosette (matching frame_015)
  ctx.save()
  ctx.translate(S * 0.5, S * 0.52)
  ctx.rotate(-0.18)
  ctx.fillStyle = '#f8f2e8'
  ctx.shadowColor = 'rgba(248, 242, 232, 0.55)'
  ctx.shadowBlur = 14
  ctx.beginPath()
  ctx.moveTo(0, 74)
  ctx.bezierCurveTo(-110, 12, -108, -94, -36, -94)
  ctx.bezierCurveTo(-8, -94, 0, -64, 0, -50)
  ctx.bezierCurveTo(0, -64, 8, -94, 36, -94)
  ctx.bezierCurveTo(108, -94, 110, 12, 0, 74)
  ctx.closePath()
  ctx.fill()

  // Inner crema swirl feather
  ctx.fillStyle = 'rgba(155, 92, 46, 0.28)'
  ctx.beginPath()
  ctx.ellipse(0, -34, 14, 32, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function createRulerScaleTexture(): THREE.CanvasTexture {
  const W = 1024
  const H = 256
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#c8cbd2'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(30, 32, 38, 0.68)'
  for (let i = 0; i <= 80; i++) {
    const x = 32 + (i / 80) * (W - 64)
    const major = i % 10 === 0
    const mid = i % 5 === 0
    ctx.lineWidth = major ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, major ? 56 : mid ? 38 : 22)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function createCardTexture(dark: boolean): THREE.CanvasTexture {
  const W = 512
  const H = 300
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = dark ? '#111114' : '#f4f1ea'
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = dark ? '#f4f4f5' : '#18181b'
  ctx.font = '600 34px "Space Grotesk", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(siteMeta.brandWordmark, W * 0.5, H * 0.46)

  ctx.fillStyle = dark ? 'rgba(255,255,255,0.42)' : 'rgba(20,20,23,0.45)'
  ctx.font = '500 13px "JetBrains Mono", monospace'
  ctx.fillText('AI / ML · FULL-STACK', W * 0.5, H * 0.65)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function DeskProps({ deskMaps, metalMaps, reducedMotion }: DeskPropsInput) {
  const { gl } = useThree()
  const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy())

  useEffect(() => {
    ;[deskMaps.albedo, deskMaps.normal, deskMaps.roughness, deskMaps.ao].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping
      t.wrapT = THREE.RepeatWrapping
      t.repeat.set(3.4, 2.5)
      t.anisotropy = maxAniso
      t.needsUpdate = true
    })
  }, [deskMaps, maxAniso])

  const latteTex = useMemo(() => createLatteArtTexture(), [])
  const rulerTex = useMemo(() => createRulerScaleTexture(), [])
  const darkCardTex = useMemo(() => createCardTexture(true), [])
  const lightCardTex = useMemo(() => createCardTexture(false), [])

  // Procedural Lathe geometries for porcelain saucer & mug
  const { saucerGeo, cupGeo, potGeo, leafGeo } = useMemo(() => {
    const saucerPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.38, 0.028),
      new THREE.Vector2(0.45, 0.068),
      new THREE.Vector2(0.445, 0.075),
      new THREE.Vector2(0.36, 0.036),
      new THREE.Vector2(0.21, 0.018),
      new THREE.Vector2(0.0, 0.018),
    ]
    const sGeo = new THREE.LatheGeometry(saucerPts, 64)

    const cupPts = [
      new THREE.Vector2(0.0, 0.02),
      new THREE.Vector2(0.155, 0.022),
      new THREE.Vector2(0.215, 0.14),
      new THREE.Vector2(0.238, 0.34),
      new THREE.Vector2(0.236, 0.355),
      new THREE.Vector2(0.218, 0.355),
      new THREE.Vector2(0.195, 0.14),
      new THREE.Vector2(0.14, 0.045),
      new THREE.Vector2(0.0, 0.045),
    ]
    const cGeo = new THREE.LatheGeometry(cupPts, 64)

    const potPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.195, 0.0),
      new THREE.Vector2(0.225, 0.32),
      new THREE.Vector2(0.222, 0.335),
      new THREE.Vector2(0.196, 0.335),
      new THREE.Vector2(0.18, 0.25),
      new THREE.Vector2(0.0, 0.25),
    ]
    const pGeo = new THREE.LatheGeometry(potPts, 48)

    // Sculpted curved succulent petal
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(0.034, 0.02, 0.042, 0.095, 0.0, 0.145)
    shape.bezierCurveTo(-0.042, 0.095, -0.034, 0.02, 0, 0)
    const lGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 16,
    })
    // Curve leaf slightly upward
    const pos = lGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      const z = pos.getZ(i)
      pos.setZ(i, z + y * y * 1.4)
    }
    lGeo.computeVertexNormals()

    return { saucerGeo: sGeo, cupGeo: cGeo, potGeo: pGeo, leafGeo: lGeo }
  }, [])

  // Steam shader material
  const steamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            vUv = uv;
            vec3 pos = position;
            pos.x += sin(uv.y * 5.5 - uTime * 1.35) * 0.028 * uv.y;
            pos.z += cos(uv.y * 4.2 - uTime * 1.05) * 0.022 * uv.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
            float radialFade = smoothstep(0.5, 0.05, abs(vUv.x - 0.5));
            float wisp = sin(vUv.y * 9.0 - uTime * 1.6 + vUv.x * 5.0) * 0.5 + 0.5;
            float alpha = verticalFade * radialFade * wisp * 0.11;
            gl_FragColor = vec4(0.95, 0.93, 0.9, alpha);
          }
        `,
      }),
    []
  )

  const succulentRef = useRef<THREE.Group>(null)
  const spoonRef = useRef<THREE.Group>(null)

  useEffect(() => {
    return () => {
      latteTex.dispose()
      rulerTex.dispose()
      darkCardTex.dispose()
      lightCardTex.dispose()
      saucerGeo.dispose()
      cupGeo.dispose()
      potGeo.dispose()
      leafGeo.dispose()
      steamMat.dispose()
    }
  }, [latteTex, rulerTex, darkCardTex, lightCardTex, saucerGeo, cupGeo, potGeo, leafGeo, steamMat])

  const leaves = useMemo(() => {
    const arr: { rotY: number; tilt: number; scale: number; radius: number; y: number; color: string }[] = []
    const count = 26
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      const rotY = i * 2.39996 // Golden angle
      const tilt = 0.25 + t * 0.88
      const scale = 0.58 + t * 0.65
      const radius = 0.012 + t * 0.055
      const y = 0.34 - t * 0.04
      const g = Math.round(115 + (1 - t) * 35)
      const r = Math.round(86 + t * 34)
      const b = Math.round(92 + (1 - t) * 20)
      arr.push({ rotY, tilt, scale, radius, y, color: `rgb(${r},${g},${b})` })
    }
    return arr
  }, [])

  useFrame((state) => {
    if (reducedMotion) return
    const t = state.clock.elapsedTime
    steamMat.uniforms.uTime.value = t
    if (succulentRef.current) {
      succulentRef.current.rotation.y = Math.sin(t * 0.35) * 0.025
    }
    if (spoonRef.current) {
      spoonRef.current.rotation.y = 0.58 + Math.sin(t * 0.6) * 0.008
    }
  })

  return (
    <group>
      {/* 4K Wood Desk Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 18]} />
        <meshStandardMaterial
          map={deskMaps.albedo}
          normalMap={deskMaps.normal}
          normalScale={new THREE.Vector2(0.36, 0.36)}
          roughnessMap={deskMaps.roughness}
          roughness={0.92}
          metalness={0.02}
          aoMap={deskMaps.ao}
          aoMapIntensity={0.65}
        />
      </mesh>

      {/* 1. SUCCULENT IN DARK CERAMIC POT (Top-Left) */}
      <group position={[-2.28, 0, -0.48]}>
        <mesh geometry={potGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#3c3a37" roughness={0.78} metalness={0.05} />
        </mesh>
        {/* Soil bed */}
        <mesh position={[0, 0.265, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.185, 32]} />
          <meshStandardMaterial color="#1f1a17" roughness={0.95} />
        </mesh>
        {/* Rosette Leaves */}
        <group ref={succulentRef}>
          {leaves.map((lf, idx) => (
            <group key={idx} rotation={[0, lf.rotY, 0]} position={[0, lf.y, 0]}>
              <mesh
                geometry={leafGeo}
                position={[0, 0, lf.radius]}
                rotation={[lf.tilt, 0, 0]}
                scale={lf.scale}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial color={lf.color} roughness={0.62} metalness={0.02} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* 2. DIAGONAL PENCIL (Bottom-Left) */}
      <group position={[-2.18, 0.018, 0.54]} rotation={[0, 0.78, 0]}>
        {/* Hexagonal matte black lacquered barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.82, 6]} />
          <meshStandardMaterial color="#18181c" roughness={0.34} metalness={0.12} />
        </mesh>
        {/* Metallic silver ferrule */}
        <mesh position={[-0.435, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.019, 0.019, 0.055, 24]} />
          <meshStandardMaterial
            color="#d4d4d8"
            metalness={0.9}
            roughness={0.22}
            normalMap={metalMaps.normal}
            roughnessMap={metalMaps.roughness}
          />
        </mesh>
        {/* Eraser */}
        <mesh position={[-0.475, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.017, 0.017, 0.025, 20]} />
          <meshStandardMaterial color="#27272a" roughness={0.85} />
        </mesh>
        {/* Sharpened wood cone */}
        <mesh position={[0.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[0.018, 0.085, 24]} />
          <meshStandardMaterial color="#c99c6b" roughness={0.68} />
        </mesh>
        {/* Graphite tip */}
        <mesh position={[0.486, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <coneGeometry args={[0.0052, 0.024, 16]} />
          <meshStandardMaterial color="#1c1c1e" roughness={0.32} metalness={0.35} />
        </mesh>
      </group>

      {/* 3. LATTE CUP + SAUCER + HEART LATTE ART + SPOON + STEAM (Top-Right) */}
      <group position={[2.45, 0, -0.36]}>
        {/* Porcelain Saucer */}
        <mesh geometry={saucerGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#f4f0e8"
            roughness={0.18}
            clearcoat={0.95}
            clearcoatRoughness={0.08}
          />
        </mesh>

        {/* Ceramic Cup */}
        <group position={[0.015, 0.005, -0.01]}>
          <mesh geometry={cupGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#7a746e"
              roughness={0.32}
              clearcoat={0.75}
              clearcoatRoughness={0.14}
            />
          </mesh>
          {/* Cup Handle */}
          <mesh position={[0.24, 0.21, 0]} rotation={[0, 0, -0.15]} castShadow>
            <torusGeometry args={[0.075, 0.019, 16, 32, Math.PI * 1.15]} />
            <meshPhysicalMaterial color="#7a746e" roughness={0.32} clearcoat={0.75} />
          </mesh>
          {/* Espresso + Heart Latte Art */}
          <mesh position={[0, 0.315, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[0.205, 48]} />
            <meshPhysicalMaterial
              map={latteTex}
              roughness={0.28}
              clearcoat={0.55}
              clearcoatRoughness={0.18}
            />
          </mesh>
          {/* Subtle rising steam wisps */}
          {!reducedMotion && (
            <group position={[0, 0.35, 0]}>
              <mesh material={steamMat} position={[0, 0.22, 0]}>
                <planeGeometry args={[0.24, 0.45, 8, 12]} />
              </mesh>
              <mesh material={steamMat} position={[0.02, 0.25, 0]} rotation={[0, Math.PI * 0.42, 0]}>
                <planeGeometry args={[0.22, 0.48, 8, 12]} />
              </mesh>
            </group>
          )}
        </group>

        {/* Brushed-metal spoon resting cleanly on lower-left saucer rim */}
        <group ref={spoonRef} position={[-0.17, 0.082, 0.22]} rotation={[0.04, 0.62, -0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.005, 0.016]} />
            <meshStandardMaterial
              color="#d4d4d8"
              metalness={0.94}
              roughness={0.22}
              normalMap={metalMaps.normal}
              roughnessMap={metalMaps.roughness}
            />
          </mesh>
          <mesh position={[-0.2, 0, 0]} scale={[1.35, 0.35, 1]} castShadow>
            <sphereGeometry args={[0.036, 20, 14]} />
            <meshStandardMaterial color="#d4d4d8" metalness={0.94} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* 4. L-SHAPED METAL CORNER RULER + FANNED CARDS (Bottom-Right) */}
      <group position={[2.46, 0.006, 0.56]}>
        {/* L-shaped brushed metal corner ruler */}
        <group position={[0.12, 0.006, 0.06]} rotation={[0, -0.22, 0]}>
          <mesh position={[-0.16, 0, 0.09]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.009, 0.065]} />
            <meshStandardMaterial
              map={rulerTex}
              metalness={0.86}
              roughness={0.28}
              normalMap={metalMaps.normal}
              roughnessMap={metalMaps.roughness}
            />
          </mesh>
          <mesh position={[0.017, 0, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[0.065, 0.009, 0.34]} />
            <meshStandardMaterial
              map={rulerTex}
              metalness={0.86}
              roughness={0.28}
              normalMap={metalMaps.normal}
              roughnessMap={metalMaps.roughness}
            />
          </mesh>
        </group>

        {/* Fanned Studio Cards (matching frame_015 & frame_016 bottom-right) */}
        <mesh position={[-0.08, 0.005, 0.04]} rotation={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.006, 0.19]} />
          <meshStandardMaterial map={lightCardTex} roughness={0.62} />
        </mesh>
        <mesh position={[-0.04, 0.012, 0.0]} rotation={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.006, 0.19]} />
          <meshStandardMaterial map={darkCardTex} roughness={0.55} />
        </mesh>
      </group>
    </group>
  )
}

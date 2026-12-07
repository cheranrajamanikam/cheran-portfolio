import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

/**
 * Tunable constants for the procedural 3D Mascot widget.
 */
export const MASCOT_CONFIG = {
  // Sizing & responsive bounds
  widgetSizeCss: 'clamp(82px, 11vw, 138px)',
  dprCap: 2,
  coreRadius: 1.0,
  shellRadius: 1.35,

  // Colors & materials (crystal-clear glass shell + deep vibrant royal-blue core)
  coreColor: '#1e40ff',
  coreEmissive: '#1d39f2',
  coreEmissiveIntensity: 0.58,
  shellRoughness: 0.04,
  shellOpacity: 0.04,
  fresnelColor: '#ffffff',
  fresnelIntensity: 1.35,
  faceColor: '#ffffff',
  ringColor: '#ffffff',

  // Orbital rings (fit cleanly inside shellRadius 1.35)
  ring1Radius: 1.13,
  ring2Radius: 1.21,
  ringLineGap: 0.022,
  ringTubeRadius: 0.011,
  ring1TiltDeg: { x: 70, y: 12, z: 18 },
  ring2TiltDeg: { x: -20, y: -15, z: -42 },
  ring1Speed: 1.05,
  ring2Speed: -1.42,

  // Idle & interaction animation
  floatAmplitude: 0.065,
  floatFrequency: 1.85,
  idleCoreYawAmp: 0.16,
  idleShellWobbleAmp: 0.05,
  cursorTiltMax: 0.28,
  cursorLerp: 0.08,
  dragSensitivity: 0.0085,
  dragDamping: 0.91,
  dragReturnSpring: 0.065,
  blinkMinSec: 2.8,
  blinkMaxSec: 5.2,
  transitionDurationSec: 0.85,
} as const;

export interface MascotHandle {
  triggerTransition: (index: number) => void;
}

export interface Mascot3DProps {
  /** Triggers the pop-in intro once the TV/screen is ready (defaults to true). */
  ready?: boolean;
  /** Optional active slide/stop index to auto-trigger transitions on change. */
  slideIndex?: number;
  /** Optional CSS class for extra container alignment inside the TV bounds. */
  className?: string;
}

export const Mascot3D = forwardRef<MascotHandle, Mascot3DProps>(function Mascot3D(
  { ready = true, slideIndex, className = '' },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<{ triggerTransition: (index: number) => void } | null>(null);
  const introPlayedRef = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const prevSlideRef = useRef<number | undefined>(slideIndex);

  useImperativeHandle(
    ref,
    () => ({
      triggerTransition: (index: number) => {
        controllerRef.current?.triggerTransition(index);
      },
    }),
    []
  );

  // Auto-trigger transition whenever slideIndex prop changes after intro
  useEffect(() => {
    if (slideIndex === undefined) return;
    if (prevSlideRef.current === undefined) {
      prevSlideRef.current = slideIndex;
      return;
    }
    if (prevSlideRef.current !== slideIndex) {
      prevSlideRef.current = slideIndex;
      if (readyRef.current) {
        controllerRef.current?.triggerTransition(slideIndex);
      }
    }
  }, [slideIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Renderer (transparent canvas, AA, DPR <= 2)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MASCOT_CONFIG.dprCap));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0.05, 4.9);

    // Environment reflections (kept subtle so core stays rich cobalt blue)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    // Lighting: bright upper-right key + cool rim so core pops like crystal cobalt
    const ambient = new THREE.AmbientLight('#4f6fff', 0.55);
    const keyLight = new THREE.DirectionalLight('#ffffff', 2.8);
    keyLight.position.set(2.8, 3.6, 4.2);
    const frontFill = new THREE.PointLight('#60a5fa', 2.2, 12);
    frontFill.position.set(0.9, 1.1, 3.8);
    const rimLight = new THREE.PointLight('#38bdf8', 4.5, 14);
    rimLight.position.set(-3.2, -1.6, 1.5);
    const bottomRim = new THREE.PointLight('#2563eb', 3.0, 10);
    bottomRim.position.set(1.8, -2.8, 1.5);
    scene.add(ambient, keyLight, frontFill, rimLight, bottomRim);

    // Track disposables cleanly
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Root mascot group (starts dormant / scaled down for pop-in intro)
    const rootGroup = new THREE.Group();
    rootGroup.scale.setScalar(readyRef.current && reducedMotion ? 1 : 0.001);
    scene.add(rootGroup);

    const dragGroup = new THREE.Group();
    rootGroup.add(dragGroup);

    // 1. Core Ball (glossy blue sphere)
    const coreGroup = new THREE.Group();
    dragGroup.add(coreGroup);

    const coreGeo = trackGeo(new THREE.SphereGeometry(MASCOT_CONFIG.coreRadius, 48, 48));
    const coreMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: MASCOT_CONFIG.coreColor,
        emissive: MASCOT_CONFIG.coreEmissive,
        emissiveIntensity: MASCOT_CONFIG.coreEmissiveIntensity,
        roughness: 0.16,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 0.35,
      })
    );
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // 2. Face attached to front (+Z) of core (pure crisp glowing white)
    const faceGroup = new THREE.Group();
    coreGroup.add(faceGroup);

    const faceMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: MASCOT_CONFIG.faceColor,
      })
    );

    const eyeGeo = trackGeo(new THREE.SphereGeometry(0.11, 18, 18));
    const leftEye = new THREE.Mesh(eyeGeo, faceMat);
    leftEye.position.set(-0.27, 0.15, 0.96);
    leftEye.scale.set(0.95, 1.38, 0.35);
    const rightEye = new THREE.Mesh(eyeGeo, faceMat);
    rightEye.position.set(0.27, 0.15, 0.96);
    rightEye.scale.set(0.95, 1.38, 0.35);
    faceGroup.add(leftEye, rightEye);

    // Curved smile (TubeGeometry on a 3D arc hugging the front surface)
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, -0.14, 0.94),
      new THREE.Vector3(-0.13, -0.25, 0.985),
      new THREE.Vector3(0.0, -0.28, 1.0),
      new THREE.Vector3(0.13, -0.25, 0.985),
      new THREE.Vector3(0.26, -0.14, 0.94),
    ]);
    const smileGeo = trackGeo(new THREE.TubeGeometry(smileCurve, 24, 0.032, 10, false));
    const smileMesh = new THREE.Mesh(smileGeo, faceMat);
    faceGroup.add(smileMesh);

    // 3. Two thin orbital rings (white glowing double-line look, fitting inside shellRadius 1.35)
    const ringsContainer = new THREE.Group();
    dragGroup.add(ringsContainer);

    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: MASCOT_CONFIG.ringColor,
        transparent: true,
        opacity: 0.98,
      })
    );

    const makeDoubleRing = (
      radius: number,
      tiltDeg: { x: number; y: number; z: number }
    ) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(
        THREE.MathUtils.degToRad(tiltDeg.x),
        THREE.MathUtils.degToRad(tiltDeg.y),
        THREE.MathUtils.degToRad(tiltDeg.z)
      );
      const spinner = new THREE.Group();
      const innerTorus = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(radius, MASCOT_CONFIG.ringTubeRadius, 10, 72)),
        ringMat
      );
      const outerTorus = new THREE.Mesh(
        trackGeo(
          new THREE.TorusGeometry(
            radius + MASCOT_CONFIG.ringLineGap,
            MASCOT_CONFIG.ringTubeRadius * 0.78,
            10,
            72
          )
        ),
        ringMat
      );
      // Slight radial gap notch look via slight phase offset
      outerTorus.rotation.z = 0.25;
      spinner.add(innerTorus, outerTorus);
      pivot.add(spinner);
      return { pivot, spinner };
    };

    const ring1 = makeDoubleRing(MASCOT_CONFIG.ring1Radius, MASCOT_CONFIG.ring1TiltDeg);
    const ring2 = makeDoubleRing(MASCOT_CONFIG.ring2Radius, MASCOT_CONFIG.ring2TiltDeg);
    ringsContainer.add(ring1.pivot, ring2.pivot);

    // 4. Outer glass shell (1.35x inner core) — crystal clear center with crisp luminous white Fresnel rim
    const shellGroup = new THREE.Group();
    dragGroup.add(shellGroup);

    const shellGeo = trackGeo(new THREE.SphereGeometry(MASCOT_CONFIG.shellRadius, 48, 48));
    const shellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: MASCOT_CONFIG.shellRoughness,
        metalness: 0.0,
        transparent: true,
        opacity: MASCOT_CONFIG.shellOpacity,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 0.65,
        depthWrite: false,
      })
    );

    // Sharp pure-white Fresnel rim glow so glass bubble matches reference cleanly without hazing the core
    shellMat.onBeforeCompile = (shader) => {
      shader.uniforms.uRimCol = { value: new THREE.Color(MASCOT_CONFIG.fresnelColor) };
      shader.uniforms.uRimAmt = { value: MASCOT_CONFIG.fresnelIntensity };
      shader.fragmentShader =
        `
        uniform vec3 uRimCol;
        uniform float uRimAmt;
        ` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 vDir = normalize(vViewPosition);
        float ndotv = clamp(abs(dot(normalize(vNormal), vDir)), 0.0, 1.0);
        float rimSharp = pow(1.0 - ndotv, 3.4);
        float rimSoft = pow(1.0 - ndotv, 1.8) * 0.22;
        float rimTotal = clamp(rimSharp * uRimAmt + rimSoft, 0.0, 1.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uRimCol, 0.85) + uRimCol * rimSharp * 0.75;
        gl_FragColor.a = clamp(0.02 + rimTotal * 0.92, 0.0, 0.98);
        #include <dithering_fragment>
        `
      );
    };
    shellMat.customProgramCacheKey = () => 'mascot-crystal-fresnel-v2';

    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    shellGroup.add(shellMesh);

    // 5. Crisp bright white specular highlight streaks on upper-right glass arc (matching reference)
    const streakMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      })
    );
    const streakCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.18, 1.18, 0.62),
      new THREE.Vector3(0.45, 1.08, 0.66),
      new THREE.Vector3(0.68, 0.94, 0.66),
    ]);
    const streak1 = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(streakCurve1, 16, 0.032, 8, false)),
      streakMat
    );
    const streakCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.76, 0.82, 0.7),
      new THREE.Vector3(0.92, 0.62, 0.72),
    ]);
    const streak2 = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(streakCurve2, 12, 0.028, 8, false)),
      streakMat
    );
    const streakDot = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.022, 0.06, 6, 10)),
      streakMat
    );
    streakDot.position.set(0.02, 1.22, 0.56);
    streakDot.rotation.set(0.1, 0.1, 1.38);
    shellGroup.add(streak1, streak2, streakDot);

    // Animation state
    const animState = {
      spinYaw: 0,
      ringBurst: 1.0,
      eyeSquint: 0,
      smileBoost: 0,
    };

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    // Drag-to-rotate state with inertial damping
    const drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      rotX: 0,
      rotY: 0,
      velX: 0,
      velY: 0,
    };

    // Pop-in intro helper
    const playIntro = () => {
      if (introPlayedRef.current) return;
      introPlayedRef.current = true;
      if (reducedMotion) {
        rootGroup.scale.setScalar(1);
        ringsContainer.scale.setScalar(1);
        return;
      }
      ringsContainer.scale.setScalar(0.2);
      gsap.to(rootGroup.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.75,
        ease: 'back.out(1.75)',
      });
      gsap.to(ringsContainer.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.85,
        delay: 0.1,
        ease: 'elastic.out(1, 0.65)',
      });
    };

    // Transition animation API
    let transitionTl: gsap.core.Timeline | null = null;
    const triggerTransition = (_index: number) => {
      if (!introPlayedRef.current) playIntro();
      if (reducedMotion) return;

      transitionTl?.kill();
      animState.spinYaw = animState.spinYaw % (Math.PI * 2);

      transitionTl = gsap.timeline();
      transitionTl
        // Fast eased 360° spin on Y
        .to(
          animState,
          {
            spinYaw: animState.spinYaw + Math.PI * 2,
            duration: MASCOT_CONFIG.transitionDurationSec,
            ease: 'power3.inOut',
          },
          0
        )
        // Ring speed burst
        .to(
          animState,
          {
            ringBurst: 4.2,
            eyeSquint: 1,
            smileBoost: 1,
            duration: 0.24,
            ease: 'power2.out',
          },
          0
        )
        .to(
          animState,
          {
            ringBurst: 1.0,
            eyeSquint: 0,
            smileBoost: 0,
            duration: 0.62,
            ease: 'power2.inOut',
          },
          0.26
        )
        // Squash & stretch
        .to(
          rootGroup.scale,
          { x: 1.12, y: 0.88, z: 1.12, duration: 0.16, ease: 'power2.out' },
          0
        )
        .to(
          rootGroup.scale,
          { x: 0.93, y: 1.08, z: 0.93, duration: 0.24, ease: 'power2.inOut' },
          0.16
        )
        .to(
          rootGroup.scale,
          { x: 1, y: 1, z: 1, duration: 0.42, ease: 'elastic.out(1, 0.55)' },
          0.4
        );
    };

    controllerRef.current = { triggerTransition };

    // Resize handling
    const updateSize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const resizeObs = new ResizeObserver(updateSize);
    resizeObs.observe(container);

    // Visibility & offscreen pause
    let isTabHidden = document.hidden;
    let isVisibleInViewport = true;
    const onVisibility = () => {
      isTabHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const interObs = new IntersectionObserver(
      (entries) => {
        isVisibleInViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    interObs.observe(container);

    // Global mouse follow (subtle tilt)
    const onWindowMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerTarget.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };
    window.addEventListener('pointermove', onWindowMove, { passive: true });

    // Widget drag-to-rotate with inertia
    const onDown = (e: PointerEvent) => {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      container.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag.active) return;
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.velY = dx * MASCOT_CONFIG.dragSensitivity;
      drag.velX = dy * MASCOT_CONFIG.dragSensitivity;
      drag.rotY += drag.velY;
      drag.rotX = THREE.MathUtils.clamp(drag.rotX + drag.velX, -0.9, 0.9);
    };
    const onUp = (e: PointerEvent) => {
      if (!drag.active) return;
      drag.active = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    container.addEventListener('pointerdown', onDown);
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);

    // Blink timer
    let nextBlinkAt = MASCOT_CONFIG.blinkMinSec + Math.random() * 2;
    let blinkRemaining = 0;

    // Single rAF render loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isTabHidden || !isVisibleInViewport) return;

      if (readyRef.current && !introPlayedRef.current) {
        playIntro();
      }

      const motionScale = reducedMotion ? 0.25 : 1.0;
      elapsed += dt * motionScale;

      // Idle float bob
      rootGroup.position.y = Math.sin(elapsed * MASCOT_CONFIG.floatFrequency) * MASCOT_CONFIG.floatAmplitude;

      // Smooth cursor follow
      pointerCurrent.x = THREE.MathUtils.lerp(
        pointerCurrent.x,
        THREE.MathUtils.clamp(pointerTarget.x * MASCOT_CONFIG.cursorTiltMax, -0.32, 0.32),
        MASCOT_CONFIG.cursorLerp
      );
      pointerCurrent.y = THREE.MathUtils.lerp(
        pointerCurrent.y,
        THREE.MathUtils.clamp(-pointerTarget.y * MASCOT_CONFIG.cursorTiltMax * 0.75, -0.24, 0.24),
        MASCOT_CONFIG.cursorLerp
      );

      // Core slow idle yaw + cursor tilt + transition 360° spin
      const idleYaw = Math.sin(elapsed * 0.85) * MASCOT_CONFIG.idleCoreYawAmp;
      coreGroup.rotation.y = idleYaw + pointerCurrent.x + animState.spinYaw;
      coreGroup.rotation.x = pointerCurrent.y;

      // Shell slight wobble
      shellGroup.rotation.z = Math.sin(elapsed * 1.1) * MASCOT_CONFIG.idleShellWobbleAmp;
      shellGroup.rotation.x = Math.cos(elapsed * 0.9) * (MASCOT_CONFIG.idleShellWobbleAmp * 0.6);

      // Independent orbital rings
      ring1.spinner.rotation.z += dt * MASCOT_CONFIG.ring1Speed * animState.ringBurst * motionScale;
      ring2.spinner.rotation.z += dt * MASCOT_CONFIG.ring2Speed * animState.ringBurst * motionScale;

      // Drag inertia + smooth spring back to idle
      if (!drag.active) {
        drag.rotY += drag.velY;
        drag.rotX = THREE.MathUtils.clamp(drag.rotX + drag.velX, -0.9, 0.9);
        drag.velY *= MASCOT_CONFIG.dragDamping;
        drag.velX *= MASCOT_CONFIG.dragDamping;
        drag.rotY = THREE.MathUtils.lerp(drag.rotY, 0, MASCOT_CONFIG.dragReturnSpring);
        drag.rotX = THREE.MathUtils.lerp(drag.rotX, 0, MASCOT_CONFIG.dragReturnSpring);
      }
      dragGroup.rotation.y = drag.rotY;
      dragGroup.rotation.x = drag.rotX;

      // Occasional blink + transition happy squint
      if (elapsed > nextBlinkAt && !reducedMotion) {
        blinkRemaining = 0.15;
        nextBlinkAt =
          elapsed +
          MASCOT_CONFIG.blinkMinSec +
          Math.random() * (MASCOT_CONFIG.blinkMaxSec - MASCOT_CONFIG.blinkMinSec);
      }
      let blinkFactor = 1.0;
      if (blinkRemaining > 0) {
        blinkRemaining = Math.max(0, blinkRemaining - dt);
        blinkFactor = 1.0 - Math.sin((blinkRemaining / 0.15) * Math.PI) * 0.9;
      }

      const squintScaleY = 1.38 * blinkFactor * (1 - animState.eyeSquint * 0.58);
      const squintScaleX = 0.95 * (1 + animState.eyeSquint * 0.28);
      leftEye.scale.set(squintScaleX, Math.max(0.08, squintScaleY), 0.35);
      rightEye.scale.set(squintScaleX, Math.max(0.08, squintScaleY), 0.35);

      smileMesh.scale.set(
        1 + animState.smileBoost * 0.22,
        1 + animState.smileBoost * 0.35,
        1
      );

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      transitionTl?.kill();
      gsap.killTweensOf(rootGroup.scale);
      gsap.killTweensOf(ringsContainer.scale);
      resizeObs.disconnect();
      interObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onWindowMove);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      controllerRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive 3D mascot companion (drag to rotate)"
      title="Drag to rotate"
      style={{
        width: MASCOT_CONFIG.widgetSizeCss,
        height: MASCOT_CONFIG.widgetSizeCss,
        filter: 'drop-shadow(0 0 22px rgba(59, 130, 255, 0.55))',
      }}
      className={`pointer-events-auto cursor-grab active:cursor-grabbing select-none ${className}`}
    />
  );
});

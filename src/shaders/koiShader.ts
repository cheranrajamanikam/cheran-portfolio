import * as THREE from 'three';

export type KoiPattern = 'kohaku' | 'showa' | 'tancho' | 'biolum';

export function createKoiTexture(pattern: KoiPattern): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Base scales coat
  if (pattern === 'biolum') {
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, '#e5eefc');
    grad.addColorStop(0.5, '#f4f7ff');
    grad.addColorStop(1, '#cbdcf8');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = '#f5f1ea';
  }
  ctx.fillRect(0, 0, 512, 256);

  const drawPatch = (x: number, y: number, rx: number, ry: number, rot: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (pattern === 'kohaku') {
    drawPatch(110, 128, 86, 62, 0.15, '#e85226');
    drawPatch(265, 118, 76, 54, -0.2, '#ef5d2c');
    drawPatch(385, 134, 52, 38, 0.1, '#e1491f');
    drawPatch(180, 146, 40, 28, 0.3, '#f26a36');
  } else if (pattern === 'showa') {
    drawPatch(90, 125, 72, 56, 0.12, '#e64d21');
    drawPatch(195, 112, 58, 44, -0.25, '#191a1f');
    drawPatch(290, 132, 74, 54, 0.18, '#eb5829');
    drawPatch(365, 120, 48, 36, -0.15, '#16171c');
    drawPatch(430, 135, 32, 22, 0.1, '#1d1e24');
  } else if (pattern === 'tancho') {
    // Classic white koi with bright vermilion crown & subtle charcoal speckles
    drawPatch(78, 128, 34, 28, 0.0, '#ea4124');
    drawPatch(240, 108, 20, 14, 0.4, '#242730');
    drawPatch(320, 144, 18, 12, -0.3, '#242730');
  } else {
    drawPatch(120, 128, 70, 50, 0.1, '#3b82ff');
    drawPatch(255, 120, 62, 44, -0.18, '#22d3ee');
    drawPatch(370, 132, 44, 30, 0.2, '#8b5cf6');
  }

  // Subtle scale diamond sheen
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 16; x < 512; x += 14) {
    for (let y = 12; y < 256; y += 14) {
      ctx.beginPath();
      ctx.arc(x + ((y / 14) % 2) * 7, y, 6, -Math.PI * 0.4, Math.PI * 0.4);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function applyKoiSpineShader(
  material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
  phaseOffset: number,
  speedRef: { current: number },
  rimColor: THREE.Color,
  isFin = false
): { update: (time: number) => void } {
  const uniforms = {
    uTime: { value: 0 },
    uPhase: { value: phaseOffset },
    uSpeed: { value: 1.0 },
    uRimColor: { value: rimColor },
    uIsFin: { value: isFin ? 1.0 : 0.0 },
  };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uPhase = uniforms.uPhase;
    shader.uniforms.uSpeed = uniforms.uSpeed;
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uIsFin = uniforms.uIsFin;

    shader.vertexShader =
      `
      uniform float uTime;
      uniform float uPhase;
      uniform float uSpeed;
      uniform float uIsFin;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      // Body runs along Z from +0.55 (nose) to -0.65 (tail)
      float spineNorm = clamp((0.55 - transformed.z) / 1.2, 0.0, 1.0);
      float wave = sin(uTime * (3.8 * uSpeed) - spineNorm * 4.4 + uPhase);
      float amp = mix(0.015, 0.145, spineNorm * spineNorm);
      transformed.x += wave * amp;
      if (uIsFin > 0.5) {
        transformed.y += sin(uTime * (5.2 * uSpeed) + uPhase + transformed.x * 4.0) * 0.025 * abs(transformed.x);
      }
      `
    );

    shader.fragmentShader =
      `
      uniform vec3 uRimColor;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 viewDirRim = normalize(vViewPosition);
      float fresnelRim = pow(1.0 - clamp(abs(dot(normalize(vNormal), viewDirRim)), 0.0, 1.0), 2.4);
      gl_FragColor.rgb += uRimColor * fresnelRim * 0.42;
      #include <dithering_fragment>
      `
    );
  };
  material.customProgramCacheKey = () => `koi-spine-${isFin ? 'fin' : 'body'}-${phaseOffset.toFixed(2)}`;

  return {
    update: (time: number) => {
      uniforms.uTime.value = time;
      uniforms.uSpeed.value = THREE.MathUtils.lerp(uniforms.uSpeed.value, speedRef.current, 0.12);
    },
  };
}

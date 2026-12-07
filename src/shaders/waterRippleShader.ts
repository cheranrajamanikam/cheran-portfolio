import * as THREE from 'three';

export const WATER_RIPPLE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const WATER_RIPPLE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPulse;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - 0.5;
    float dCenter = length(p);
    float dPointer = length(vUv - uPointer);

    // Gentle concentric ambient pond ripples
    float ambientRing = sin(dCenter * 28.0 - uTime * 1.1) * 0.5 + 0.5;
    ambientRing = smoothstep(0.92, 1.0, ambientRing) * exp(-dCenter * 3.5) * 0.085;

    // Interactive cursor ripple
    float pointerRing = sin(dPointer * 42.0 - uTime * 4.2) * 0.5 + 0.5;
    pointerRing = smoothstep(0.9, 1.0, pointerRing) * exp(-dPointer * 7.0) * (0.1 + uPulse * 0.25);

    // Subtle deep-water caustics
    float caustic = sin(p.x * 16.0 + uTime * 0.6) * cos(p.y * 16.0 - uTime * 0.5);
    caustic = smoothstep(0.65, 1.0, caustic * 0.5 + 0.5) * 0.03;

    vec3 col = vec3(0.23, 0.51, 1.0) * (ambientRing + pointerRing) + vec3(0.45, 0.35, 0.95) * caustic;
    float alpha = clamp(ambientRing + pointerRing + caustic, 0.0, 0.28);

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createWaterRippleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPulse: { value: 0 },
    },
    vertexShader: WATER_RIPPLE_VERTEX,
    fragmentShader: WATER_RIPPLE_FRAGMENT,
  });
}

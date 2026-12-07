import * as THREE from 'three';

export const CRT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CRT_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uStatic;
  uniform float uFlicker;
  uniform float uGlow;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 barrelDistort(vec2 uv, float amt) {
    vec2 cc = uv - 0.5;
    float dist = dot(cc, cc);
    return uv + cc * dist * amt;
  }

  void main() {
    vec2 uv = barrelDistort(vUv, 0.16);

    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.015, 0.015, 0.02, 1.0);
      return;
    }

    // Subtle chromatic aberration near edges
    float chroma = 0.0028 * (1.0 + uStatic * 2.0);
    float r = texture2D(uTexture, vec2(uv.x + chroma, uv.y)).r;
    float g = texture2D(uTexture, uv).g;
    float b = texture2D(uTexture, vec2(uv.x - chroma, uv.y)).b;
    vec3 col = vec3(r, g, b);

    // Horizontal scanlines & rolling refresh band
    float scanline = 0.88 + 0.12 * sin(uv.y * 420.0 + uTime * 8.0);
    float roll = 0.94 + 0.06 * sin(uv.y * 8.0 - uTime * 3.2);
    col *= scanline * roll;

    // Animated CRT static noise
    float noise = hash(uv * vec2(420.0, 260.0) + fract(uTime * 19.3) * 100.0);
    float burst = step(0.965, sin(uTime * 17.0) * 0.5 + 0.5) * 0.18;
    col = mix(col, vec3(noise * 0.72, noise * 0.76, noise * 0.84), clamp(uStatic + burst, 0.0, 0.95));

    // Phosphor glow & flicker
    col *= (0.94 + 0.06 * sin(uTime * 42.0) * uFlicker);
    col += vec3(0.03, 0.06, 0.12) * uGlow;

    // Vignette inside CRT glass
    vec2 vigUv = uv * (1.0 - uv.yx);
    float vig = pow(clamp(vigUv.x * vigUv.y * 16.0, 0.0, 1.0), 0.32);
    col *= mix(0.28, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createCRTMaterial(texture: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTime: { value: 0 },
      uStatic: { value: 0.85 },
      uFlicker: { value: 1.0 },
      uGlow: { value: 0.6 },
    },
    vertexShader: CRT_VERTEX_SHADER,
    fragmentShader: CRT_FRAGMENT_SHADER,
  });
}

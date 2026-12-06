import * as THREE from 'three'

export const BOOK_PAGE_WIDTH = 2.08
export const BOOK_PAGE_HEIGHT = 1.435 // ~1.45:1 landscape art book proportion
export const BOOK_COVER_OVERHANG = 0.055
export const BOOK_COVER_THICKNESS = 0.036
export const BOOK_BLOCK_THICKNESS = 0.145

export interface PageShaderUniforms {
  uFrontMap: { value: THREE.Texture | null }
  uBackMap: { value: THREE.Texture | null }
  uFlip: { value: number } // 0 = flat on right, 1 = flat on left
  uRevealProgress: { value: number } // 0..1 pixel-mosaic loading dissolve
  uUseReveal: { value: number } // 1 only on hero loading page
  uHoverRect: { value: THREE.Vector4 } // (u0, v0, u1, v1)
  uHoverIntensity: { value: number } // 0..1
  uHoverSide: { value: number } // 0 = front, 1 = back
  uTime: { value: number }
  uEdgeTint: { value: THREE.Color }
  uPaperTint: { value: THREE.Color }
  uIsSpineEdgeLeft: { value: number } // 1 if spine is on right edge (static left page), 0 if spine on left edge
}

const VERTEX_DISPLACE_GLSL = /* glsl */ `
  uniform float uFlip;
  uniform float uPageWidth;
  uniform float uPageHeight;

  vec3 deformPage(vec3 p) {
    float nx = clamp(p.x / uPageWidth, 0.0, 1.0);
    float nz = clamp(p.z / (uPageHeight * 0.5), -1.0, 1.0);
    float theta = clamp(uFlip, 0.0, 1.0) * 3.14159265;
    float s = sin(theta);

    // Subtle book gutter arch when lying flat
    float flatWeight = 1.0 - s;
    float gutterArch = sin(min(1.0, nx / 0.24) * 3.14159265) * 0.022 * flatWeight;

    // Realistic parabolic curl: outer fore-edge lifts & curves gracefully
    float cornerBias = (0.35 - nz * 0.35) * 0.16 * s;
    float localTheta = clamp(
      theta + s * (-0.42 * (1.0 - nx) + 0.52 * pow(nx, 1.45)) + cornerBias * nx,
      0.0,
      3.14159265
    );

    // Slight radial contraction near spine during curl
    float r = p.x;
    float xRot = cos(localTheta) * r;
    float yRot = sin(localTheta) * r + gutterArch + s * 0.032 * sin(nx * 3.14159265);
    return vec3(xRot, max(0.0, yRot), p.z);
  }
`

export function createPageMaterial(
  paperNormal: THREE.Texture | null,
  paperRoughness: THREE.Texture | null,
  cacheKey: string,
  initialUniforms?: Partial<PageShaderUniforms>
): { material: THREE.MeshStandardMaterial; depthMaterial: THREE.MeshDepthMaterial; uniforms: PageShaderUniforms } {
  const uniforms: PageShaderUniforms = {
    uFrontMap: { value: initialUniforms?.uFrontMap?.value ?? null },
    uBackMap: { value: initialUniforms?.uBackMap?.value ?? null },
    uFlip: { value: initialUniforms?.uFlip?.value ?? 0 },
    uRevealProgress: { value: initialUniforms?.uRevealProgress?.value ?? 1 },
    uUseReveal: { value: initialUniforms?.uUseReveal?.value ?? 0 },
    uHoverRect: { value: initialUniforms?.uHoverRect?.value ?? new THREE.Vector4(0, 0, 0, 0) },
    uHoverIntensity: { value: initialUniforms?.uHoverIntensity?.value ?? 0 },
    uHoverSide: { value: initialUniforms?.uHoverSide?.value ?? 0 },
    uTime: { value: 0 },
    uEdgeTint: { value: new THREE.Color('#ff6a1a') },
    uPaperTint: { value: new THREE.Color('#ffffff') },
    uIsSpineEdgeLeft: { value: initialUniforms?.uIsSpineEdgeLeft?.value ?? 1 },
  }

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.02,
    normalMap: paperNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughnessMap: paperRoughness,
    side: THREE.DoubleSide,
  })

  material.customProgramCacheKey = () => `cheran-book-page-${cacheKey}`

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      uPageWidth: { value: BOOK_PAGE_WIDTH },
      uPageHeight: { value: BOOK_PAGE_HEIGHT },
    })

    shader.vertexShader =
      /* glsl */ `
      varying vec2 vPageUv;
      ${VERTEX_DISPLACE_GLSL}
    ` + shader.vertexShader

    shader.vertexShader = shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      /* glsl */ `
      #include <beginnormal_vertex>
      vPageUv = uv;
      float epsX = 0.015;
      float epsZ = 0.015;
      vec3 p0 = deformPage(position);
      vec3 px = deformPage(position + vec3(epsX, 0.0, 0.0));
      vec3 pz = deformPage(position + vec3(0.0, 0.0, epsZ));
      vec3 tangentX = normalize(px - p0);
      vec3 tangentZ = normalize(pz - p0);
      // Cross product yields +Y normal when flat
      objectNormal = normalize(cross(tangentZ, tangentX));
      `
    )

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      /* glsl */ `
      vec3 transformed = deformPage(position);
      `
    )

    shader.fragmentShader =
      /* glsl */ `
      uniform sampler2D uFrontMap;
      uniform sampler2D uBackMap;
      uniform float uFlip;
      uniform float uRevealProgress;
      uniform float uUseReveal;
      uniform vec4 uHoverRect;
      uniform float uHoverIntensity;
      uniform float uHoverSide;
      uniform float uTime;
      uniform vec3 uEdgeTint;
      varying vec2 vPageUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
    ` + shader.fragmentShader

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `
      vec2 activeUv = gl_FrontFacing ? vPageUv : vec2(1.0 - vPageUv.x, vPageUv.y);
      vec4 pageTex = gl_FrontFacing ? texture2D(uFrontMap, activeUv) : texture2D(uBackMap, activeUv);

      // Loading pixel-mosaic dissolve on the hero spread
      if (uUseReveal > 0.5 && uRevealProgress < 0.999) {
        float rev = clamp(uRevealProgress, 0.0, 1.0);
        // Coarse blocks (24x16) refining exponentially into crisp 4K image
        float gridCols = mix(18.0, 320.0, pow(rev, 1.85));
        float gridRows = gridCols * 0.689;
        vec2 cell = floor(activeUv * vec2(gridCols, gridRows));
        vec2 cellUv = (cell + 0.5) / vec2(gridCols, gridRows);
        vec4 blocky = gl_FrontFacing ? texture2D(uFrontMap, cellUv) : texture2D(uBackMap, cellUv);
        float cellRand = hash21(cell);
        float revealMask = smoothstep(cellRand * 0.65, cellRand * 0.65 + 0.35, rev);

        // Luminous sky blue base gradient matching reference loading shot
        vec3 skyTop = vec3(0.06, 0.48, 0.88);
        vec3 skyBot = vec3(0.54, 0.72, 0.88);
        vec3 skyBase = mix(skyBot, skyTop, activeUv.y);
        vec3 dissolved = mix(skyBase, blocky.rgb, smoothstep(0.04, 0.45, rev));
        pageTex.rgb = mix(dissolved, pageTex.rgb, smoothstep(0.55, 0.98, rev));
        // Subtle crisp mosaic block shimmer during transition
        float blockEdge = step(0.88, hash21(cell + floor(uTime * 6.0))) * (1.0 - rev) * 0.18;
        pageTex.rgb += vec3(0.18, 0.45, 0.85) * blockEdge * revealMask;
      }

      // Hover FX: animated orange pixel-block mosaic glitch over hovered region
      bool onHoveredSide = (gl_FrontFacing && uHoverSide < 0.5) || (!gl_FrontFacing && uHoverSide > 0.5);
      if (onHoveredSide && uHoverIntensity > 0.005) {
        vec2 inBox = step(uHoverRect.xy, activeUv) * step(activeUv, uHoverRect.zw);
        float inside = inBox.x * inBox.y;
        if (inside > 0.5) {
          vec2 localUv = (activeUv - uHoverRect.xy) / max(vec2(0.001), uHoverRect.zw - uHoverRect.xy);
          float aspect = (uHoverRect.z - uHoverRect.x) / max(0.001, uHoverRect.w - uHoverRect.y);
          vec2 mosaicGrid = vec2(max(4.0, floor(14.0 * aspect)), 6.0);
          vec2 mCell = floor(localUv * mosaicGrid);
          float tStep = floor(uTime * 9.0);
          float rndA = hash21(mCell + tStep * 0.37);
          float rndB = hash21(mCell * 1.7 - tStep * 0.19);
          float cellActive = smoothstep(0.22, 0.85, rndA) * uHoverIntensity;

          // Feather slightly at the rect boundary
          vec2 edgeDist = min(localUv, 1.0 - localUv);
          float softMask = smoothstep(0.0, 0.08, min(edgeDist.x, edgeDist.y));

          // Bright orange / amber mosaic square tint + slight luminance inversion
          vec3 mosaicColor = mix(vec3(0.96, 0.36, 0.08), vec3(1.0, 0.62, 0.16), rndB);
          float overlayStrength = cellActive * softMask * 0.72;
          pageTex.rgb = mix(pageTex.rgb, mosaicColor, overlayStrength);
        }
      }

      // Subtle book gutter shadow near spine
      float spineProx = gl_FrontFacing ? activeUv.x : (1.0 - activeUv.x);
      float gutterShade = smoothstep(0.0, 0.065, spineProx);
      pageTex.rgb *= mix(0.76, 1.0, gutterShade);

      diffuseColor *= pageTex;
      `
    )
  }

  // Matching depth material so curled pages cast accurate real-time shadows onto desk and spreads
  const depthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    side: THREE.DoubleSide,
  })
  depthMaterial.customProgramCacheKey = () => `cheran-book-page-depth-${cacheKey}`
  depthMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uFlip = uniforms.uFlip
    shader.uniforms.uPageWidth = { value: BOOK_PAGE_WIDTH }
    shader.uniforms.uPageHeight = { value: BOOK_PAGE_HEIGHT }
    shader.vertexShader =
      /* glsl */ `
      ${VERTEX_DISPLACE_GLSL}
    ` + shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `vec3 transformed = deformPage(position);`
    )
  }

  return { material, depthMaterial, uniforms }
}

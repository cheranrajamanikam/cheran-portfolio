import { EffectComposer, Bloom, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

interface PostFXProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function PostFX({ reducedMotion, isMobile }: PostFXProps) {
  if (reducedMotion || isMobile) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.28} luminanceThreshold={0.78} luminanceSmoothing={0.45} mipmapBlur />
        <Vignette eskil={false} offset={0.22} darkness={0.62} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.36} luminanceThreshold={0.75} luminanceSmoothing={0.5} mipmapBlur />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={new THREE.Vector2(0.00045, 0.00045)}
        radialModulation={false}
        modulationOffset={0.15}
      />
      <Noise opacity={0.025} />
      <Vignette eskil={false} offset={0.2} darkness={0.68} />
    </EffectComposer>
  );
}

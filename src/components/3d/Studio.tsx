'use client';

import { Environment, Lightformer } from '@react-three/drei';

/**
 * Lighting rendered once into an environment map. Broad panels keep every face of the
 * metal readable from any angle the scroll choreography reaches (narrow sources made
 * faces flip to black with a few degrees of rotation); one thin strip adds crisp edge
 * highlights and two lime accents behind the object give coloured rims.
 */
export function Studio({ quality }: { quality: 'high' | 'low' }) {
  return (
    <>
      <Environment resolution={quality === 'high' ? 256 : 128} frames={1}>
        {/* Wide soft box behind the camera: faces turned to the viewer read as satin graphite. */}
        <Lightformer form="rect" intensity={0.42} position={[0, 1.5, 9]} scale={[14, 6, 1]} />
        {/* Overhead panels, front and back: top faces are the brightest planes. */}
        <Lightformer form="rect" intensity={1.1} position={[0, 8, 1]} scale={[11, 6, 1]} />
        <Lightformer form="rect" intensity={0.9} position={[0, 7, -5]} scale={[10, 5, 1]} />
        {/* Large key panels on the left, high and low, so left-facing planes never go flat black. */}
        <Lightformer form="rect" intensity={0.7} position={[-7.5, 2.5, 2.5]} scale={[4, 8, 1]} />
        <Lightformer form="rect" intensity={0.38} position={[-6, -4.5, 1.5]} scale={[7, 4, 1]} />
        {/* Thin bright strip behind on the left for crisp edges. */}
        <Lightformer form="rect" intensity={3} position={[-5, 0.5, -4]} scale={[0.45, 9, 1]} />
        {/* Cooler, dimmer fills on the right, beside and behind, for the side (K) planes. */}
        <Lightformer form="rect" intensity={0.32} position={[8, 0, 1.5]} scale={[3, 9, 1]} />
        <Lightformer form="rect" intensity={0.36} position={[7, -2, -4]} scale={[4.5, 7, 1]} />
        {/* Low front panel: the chamfered corner between the A and the K faces the camera and reflects it. */}
        <Lightformer form="rect" intensity={0.62} position={[1, -6, 5.5]} scale={[7, 5, 1]} />
        {/* Faint floor bounce. */}
        <Lightformer form="rect" intensity={0.18} position={[0, -7, 0]} scale={[12, 12, 1]} />
        {/* Lime accents behind the object for coloured rims. */}
        <Lightformer form="rect" intensity={2} color="#c6ff3b" position={[3.5, 1.8, -6.5]} scale={[5, 0.4, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#c6ff3b" position={[-4.5, -3, -5.5]} scale={2.8} />
      </Environment>
      <directionalLight position={[3, 5, 4]} intensity={1.1} />
    </>
  );
}

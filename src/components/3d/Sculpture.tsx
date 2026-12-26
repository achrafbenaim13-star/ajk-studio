'use client';

import { useEffect, useMemo } from 'react';
import { createLineGeometry, createSculptureGeometry } from '@/components/3d/sculpture-geometry';

/** Dark metal body plus the lime line inlay. Centred on the origin, 1 unit tall. */
export function Sculpture() {
  const body = useMemo(() => createSculptureGeometry(), []);
  const line = useMemo(() => createLineGeometry(), []);

  useEffect(
    () => () => {
      body.dispose();
      line.dispose();
    },
    [body, line],
  );

  return (
    <group>
      <mesh geometry={body}>
        <meshPhysicalMaterial color="#888d97" metalness={1} roughness={0.34} clearcoat={0.4} clearcoatRoughness={0.26} envMapIntensity={1} />
      </mesh>
      <mesh geometry={line}>
        <meshBasicMaterial color="#c6ff3b" toneMapped={false} />
      </mesh>
    </group>
  );
}

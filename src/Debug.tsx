import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { EffectComposer } from "@react-three/postprocessing";
import { ToneMappingEffect, ToneMappingMode } from "postprocessing";
const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
import { AbsoluteFill, useCurrentFrame } from "remotion";
export const Debug: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#ff00ff" }}>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, position: [0, 0, 5] }}>
        <ambientLight intensity={2} />
        <mesh rotation={[0.5, f * 0.05, 0]}><boxGeometry args={[1.5, 1.5, 1.5]} /><meshStandardMaterial color="orange" /></mesh>
        <EffectComposer multisampling={4}><primitive object={tone} dispose={null} /></EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

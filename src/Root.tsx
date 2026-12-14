import React from "react";
import { Composition } from "remotion";
import { BridgeShort as EmuShort, BRIDGE_FRAMES as EMU_FRAMES } from "./videos/emu/Bridge";
import { Debug } from "./Debug";
import { Sheet } from "./Sheet";

export const Root: React.FC = () => (
  <>
    <Composition id="EmuShort" component={EmuShort} durationInFrames={EMU_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Debug" component={Debug} durationInFrames={30} fps={30} width={1080} height={1920} />
  </>
);

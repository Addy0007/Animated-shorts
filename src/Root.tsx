// Registers every video in videos/ (via the generated videos/registry.ts) plus the library sheet.
// Per video: <slug> (3D picture), <slug>-captions (transparent caption layer), <slug>-preview (both).
import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { VIDEOS } from "../videos/registry";
import lab from "../videos/_lab";
import look from "../videos/_lab/look";
import { SceneView } from "./engine/Renderer";
import { Captions } from "./engine/Captions";
import { FPS, W, H } from "./engine/format";
import { Sheet } from "./library/LibrarySheet";
import type { VideoDef } from "./engine/video";

const CaptionLayer: React.FC<{ v: VideoDef }> = ({ v }) =>
  v.captions === false ? null : <Captions words={v.words} style={v.captions ?? {}} />;

export const Root: React.FC = () => (
  <>
    {[...VIDEOS, lab, look].map((v) => (
      <React.Fragment key={v.slug}>
        <Composition id={v.slug} component={() => <SceneView def={v.scene} />} durationInFrames={v.scene.frames} fps={FPS} width={W} height={H}
          defaultProps={{ title: v.title, folder: v.folder, coverFrame: v.coverFrame ?? Math.round(v.scene.frames / 3), qa: v.qa ?? null, captions: v.captions !== false }} />
        <Composition id={`${v.slug}-captions`} component={() => <CaptionLayer v={v} />} durationInFrames={v.scene.frames} fps={FPS} width={W} height={H} />
        <Composition id={`${v.slug}-preview`} component={() => <AbsoluteFill><SceneView def={v.scene} /><CaptionLayer v={v} /></AbsoluteFill>}
          durationInFrames={v.scene.frames} fps={FPS} width={W} height={H} />
      </React.Fragment>
    ))}
    <Composition id="library-sheet" component={Sheet} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);

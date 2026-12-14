// usage: node scripts/stills-multi.mjs <outdir> <comp> <frame,frame,...> [scale]
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, comp, frames, scale = "0.5"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp });
for (const f of frames.split(",")) {
  const o = path.join(out, `f${f.padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, frame: Number(f), output: o, imageFormat: "png", scale: Number(scale),
    onBrowserLog: (l) => { if (!/404|Clock/.test(l.text)) console.log(`[${l.type}]`, l.text.slice(0, 200)); } });
  console.log("ok", o);
}

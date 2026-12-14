// usage: node scripts/still-test.mjs <out.jpg> <frame> <gl> '<inputProps json>'
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, frame, gl, props = "{}"] = process.argv.slice(2);
const inputProps = JSON.parse(props);
const chromiumOptions = gl === "default" ? {} : { gl };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "EmuShort", chromiumOptions, inputProps });
await renderStill({ composition, serveUrl, frame: Number(frame), output: out, imageFormat: "jpeg", scale: 0.5, chromiumOptions, inputProps,
  onBrowserLog: (l) => { if (!/404|Clock/.test(l.text)) console.log(`[${l.type}]`, l.text.slice(0, 300)); } });
console.log("ok", out);

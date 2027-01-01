// One CLI for the whole pipeline. Run through npm (see package.json):
//   npm run new -- <slug> "<Title>" [category]     new videos/<today>_<slug>/ from videos/_template + a STORIES.md row
//   npm run still -- <slug> <f,f,...> [scale]      test stills (picture + captions) -> .work/stills/<slug>/
//   npm run draft -- <slug>                        quick 540x960 full video with captions + audio -> .work/drafts/
//   npm run render -- <slug> [--reuse-picture]     final 1440x2560 -> ~/Desktop/Work/Vids/<YYYY-MM>/<folder>/, then cleans up
//   npm run recaption -- <slug>                    re-burn captions on the delivered picture (no 3D re-render)
//   npm run posted -- <slug> [yt|ig|both]          mark posted in STORIES.md, delete the delivery's extras/ to save space
//   npm run clean                                  delete .work/ (all frames, bundles, drafts, stills)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const WORK = path.join(ROOT, ".work");
const VIDS = path.join(os.homedir(), "Desktop", "Work", "Vids");
const PY = path.join(ROOT, ".venv", "bin", "python");
const FINAL_SCALE = 1.3333333333333333;
const today = () => process.env.DATE ?? new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time; DATE=2026-12-29 npm run new ... plans a video for another day
const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: "inherit", ...opts });
const rm = (p) => fs.rmSync(p, { recursive: true, force: true });
const mb = (p) => (fs.statSync(p).size / 1e6).toFixed(1) + " MB";

// Remotion bundles + Chrome temp files go to .work/tmp (deleted by clean / after a final render)
const TMP = path.join(WORK, "tmp");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = TMP;
process.chdir(ROOT);

const folderOf = (slug) => {
  if (slug === "motion-lab" || slug === "look-lab") return "_lab"; // the engine's motion and look tests (videos/_lab), drafts only
  const all = fs.readdirSync(path.join(ROOT, "videos")).filter((d) => /^\d{4}-\d{2}-\d{2}_/.test(d));
  const hit = all.filter((d) => d.slice(11) === slug);
  if (!hit.length) throw new Error(`no videos/<date>_${slug}/ folder (have: ${all.map((d) => d.slice(11)).join(", ")})`);
  return hit[hit.length - 1];
};

const bundleOnce = async () => {
  sh("node", [path.join(ROOT, "tools", "registry.mjs")]);
  const { bundle } = await import("@remotion/bundler");
  return bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public") });
};
const remotion = () => import("@remotion/renderer");
const GL = { gl: process.env.REMOTION_GL || "angle" }; // Metal-backed WebGL on Mac; REMOTION_GL=swiftshader to fall back
const quietLog = (l) => { if (!/404|Clock|GL Driver|PCFSoft|swiftshader/.test(l.text)) console.log(`[${l.type}]`, l.text.slice(0, 200)); };

async function renderPicture(serveUrl, slug, out, scale) {
  const { selectComposition, renderMedia } = await remotion();
  const composition = await selectComposition({ serveUrl, id: slug, chromiumOptions: GL });
  let last = -1;
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 12, scale, outputLocation: out, chromiumOptions: GL, onBrowserLog: quietLog,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; process.stdout.write(`\r  picture ${p * 5}%`); } } });
  console.log(`\n  picture -> ${out} (${mb(out)})`);
  return composition.props;
}
async function renderCaptions(serveUrl, slug, out, scale) {
  const { selectComposition, renderMedia } = await remotion();
  const composition = await selectComposition({ serveUrl, id: `${slug}-captions` });
  await renderMedia({ composition, serveUrl, codec: "prores", proResProfile: "4444", pixelFormat: "yuva444p10le", imageFormat: "png", scale, outputLocation: out });
  console.log(`  captions -> ${out}`);
}
async function propsOf(serveUrl, slug) {
  const { selectComposition } = await remotion();
  return (await selectComposition({ serveUrl, id: slug })).props;
}

/** picture (+ caption layer) + audio -> one H.264/AAC mp4 ready for YouTube Shorts and Instagram Reels */
function compose(picture, captions, audio, out) {
  const args = ["-y", "-v", "error", "-i", picture];
  if (captions) args.push("-i", captions);
  if (audio) args.push("-i", audio);
  const v = captions ? ["-filter_complex", "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]", "-map", "[v]"] : ["-map", "0:v", "-pix_fmt", "yuv420p"];
  const a = audio ? ["-map", `${captions ? 2 : 1}:a`, "-c:a", "aac", "-b:a", "320k", "-ar", "48000"] : [];
  sh("ffmpeg", [...args, ...v, ...a, "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-profile:v", "high", "-r", "30",
    "-movflags", "+faststart", "-shortest", out]);
  console.log(`  final -> ${out} (${mb(out)})`);
}
const audioOf = (folder) => {
  for (const p of ["audio/mix.wav", "voice/voice.wav"]) { const f = path.join(ROOT, "videos", folder, p); if (fs.existsSync(f)) return f; }
  console.log("  (no audio/mix.wav or voice/voice.wav: silent video)");
  return null;
};
function qa(video, props, outdir) {
  const meta = path.join(outdir, "qa_meta.json");
  fs.mkdirSync(outdir, { recursive: true });
  fs.writeFileSync(meta, JSON.stringify(props.qa ?? {}));
  if (!fs.existsSync(PY)) return console.log("  (no .venv: QA skipped)");
  try { sh(PY, [path.join(ROOT, "tools", "short_qa.py"), video, outdir, meta]); } catch { console.log("  QA script failed (video still delivered)"); }
}

// ---------------- STORIES.md ----------------
const STORIES = path.join(ROOT, "STORIES.md");
function setStoryStatus(folder, fn) {
  const s = fs.readFileSync(STORIES, "utf8").split("\n");
  const i = s.findIndex((l) => l.startsWith("|") && l.includes(`\`${folder}\``));
  if (i < 0) return console.log(`  (no STORIES.md row for ${folder})`);
  const cells = s[i].split("|");
  fn(cells); // cells: ["", #, date, title, category, folder, status, yt, ig, ""]
  s[i] = cells.join("|");
  fs.writeFileSync(STORIES, s.join("\n"));
}

// ---------------- commands ----------------
const [cmd, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith("--")));
const args = rest.filter((a) => !a.startsWith("--"));

if (cmd === "new") {
  const [slug, title = slug, category = "history"] = args;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) throw new Error("slug: lower-case words joined by hyphens, e.g. great-molasses-flood");
  const s = fs.readFileSync(STORIES, "utf8");
  if (new RegExp(`_${slug}\``).test(s)) throw new Error(`"${slug}" is already in STORIES.md`);
  const folder = `${today()}_${slug}`, dst = path.join(ROOT, "videos", folder);
  fs.cpSync(path.join(ROOT, "videos", "_template"), dst, { recursive: true });
  for (const f of ["index.ts", "script.md", "upload.md", "notes.md", "audio/mix.py"]) {
    const p = path.join(dst, f);
    if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("__SLUG__", slug).replaceAll("__FOLDER__", folder).replaceAll("__TITLE__", title));
  }
  const n = (s.match(/^\| *\d+ *\|/gm) ?? []).length + 1;
  const row = `| ${n} | ${today()} | ${title} | ${category} | \`${folder}\` | scripting | - | - |`;
  fs.writeFileSync(STORIES, s.replace("<!-- new rows above this line -->", `${row}\n<!-- new rows above this line -->`));
  sh("node", [path.join(ROOT, "tools", "registry.mjs")]);
  console.log(`created videos/${folder}/ and STORIES.md row #${n}`);
} else if (cmd === "still") {
  const [slug, frames = "0", scale = "0.5"] = args;
  const serveUrl = await bundleOnce();
  const { selectComposition, renderStill } = await remotion();
  const composition = await selectComposition({ serveUrl, id: `${slug}-preview`, chromiumOptions: GL });
  const dir = path.join(WORK, "stills", slug);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of frames.split(",")) {
    const o = path.join(dir, `f${f.padStart(4, "0")}.jpg`);
    await renderStill({ composition, serveUrl, frame: Number(f), output: o, imageFormat: "jpeg", scale: Number(scale), chromiumOptions: GL, onBrowserLog: quietLog });
    console.log("  ", o);
  }
} else if (cmd === "draft" || cmd === "render") {
  const [slug] = args;
  const folder = folderOf(slug), final = cmd === "render";
  const scale = final ? FINAL_SCALE : 0.5;
  if (final) {
    const ix = path.join(ROOT, "videos", folder, "scene/index.ts");
    if (fs.existsSync(ix) && /cast:\s*"rich"/.test(fs.readFileSync(ix, "utf8")) && !fs.existsSync(path.join(ROOT, "src/library/characters/rich.local.ts")))
      throw new Error("rich.local.ts is missing: this video would render with the old plain characters. Restore the file first.");
    if (/cast:\s*"rich"/.test(fs.readFileSync(ix, "utf8")) && !flags.has("--wobbly")) { // user rule: people must not wobble
      try { sh("node", [path.join(ROOT, "tools/wobble.mjs"), slug]); } catch { console.error("STOPPED: people wobble too much (see above). Calm the beats, then render again. Nothing was rendered."); process.exit(1); }
    }
    for (const t of ["pace.mjs", "frame.mjs"]) { try { sh("node", [path.join(ROOT, "tools", t), slug]); } catch { console.log(`(${t} could not run)`); } }
  }
  const work = path.join(WORK, final ? folder : "drafts");
  fs.mkdirSync(work, { recursive: true });
  const t0 = Date.now();
  const serveUrl = await bundleOnce();
  const pic = path.join(work, final ? "picture.mp4" : `${slug}_picture.mp4`);
  const props = flags.has("--reuse-picture") && fs.existsSync(pic) ? await propsOf(serveUrl, slug) : await renderPicture(serveUrl, slug, pic, scale);
  const cap = props.captions ? path.join(work, final ? "captions.mov" : `${slug}_captions.mov`) : null;
  if (cap) await renderCaptions(serveUrl, slug, cap, scale);
  const out = path.join(work, final ? `${folder}.mp4` : `${slug}_draft.mp4`);
  compose(pic, cap, audioOf(folder), out);
  if (!final) {
    qa(out, props, path.join(work, `${slug}_qa`)); // brightness and loudness LOOK lines while they are still cheap to fix
    console.log(`draft ready: ${out}  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
  } else {
    qa(out, props, path.join(work, "qa"));
    // deliver: ~/Desktop/Work/Vids/<YYYY-MM>/<folder>/
    const dst = path.join(VIDS, folder.slice(0, 7), folder), extras = path.join(dst, "extras");
    fs.mkdirSync(extras, { recursive: true });
    fs.copyFileSync(out, path.join(dst, `${folder}.mp4`));
    sh("ffmpeg", ["-y", "-v", "error", "-ss", String(props.coverFrame / 30), "-i", pic, "-frames:v", "1", "-q:v", "2", path.join(dst, "thumbnail.jpg")]);
    const up = path.join(ROOT, "videos", folder, "upload.md");
    if (fs.existsSync(up)) fs.copyFileSync(up, path.join(dst, "upload.txt"));
    fs.copyFileSync(pic, path.join(extras, "picture_no_captions.mp4"));
    for (const p of ["voice/voice.wav", "audio/mix.wav", "audio/stem_voice.wav", "audio/stem_music.wav", "audio/stem_sfx.wav"]) {
      const f = path.join(ROOT, "videos", folder, p);
      if (fs.existsSync(f)) fs.copyFileSync(f, path.join(extras, path.basename(f)));
    }
    if (fs.existsSync(path.join(work, "qa", "report.md"))) fs.copyFileSync(path.join(work, "qa", "report.md"), path.join(extras, "qa_report.md"));
    setStoryStatus(folder, (c) => { c[6] = " rendered "; });
    rm(work); rm(TMP);
    console.log(`\nDONE in ${((Date.now() - t0) / 60000).toFixed(1)} min -> ${dst}`);
  }
} else if (cmd === "recaption") {
  const [slug] = args;
  const folder = folderOf(slug), dst = path.join(VIDS, folder.slice(0, 7), folder);
  const pic = path.join(dst, "extras", "picture_no_captions.mp4");
  if (!fs.existsSync(pic)) throw new Error(`no ${pic} (extras deleted after posting?): use npm run render`);
  const serveUrl = await bundleOnce();
  const props = await propsOf(serveUrl, slug);
  const work = path.join(WORK, folder); fs.mkdirSync(work, { recursive: true });
  const cap = props.captions ? path.join(work, "captions.mov") : null;
  if (cap) await renderCaptions(serveUrl, slug, cap, FINAL_SCALE);
  compose(pic, cap, audioOf(folder), path.join(dst, `${folder}.mp4`));
  rm(work); rm(TMP);
} else if (cmd === "posted") {
  const [slug, where = "both"] = args;
  const folder = folderOf(slug), d = today();
  setStoryStatus(folder, (c) => {
    if (where !== "ig") c[7] = ` ${d} `;
    if (where !== "yt") c[8] = ` ${d} `;
    c[6] = c[7].trim() !== "-" && c[8].trim() !== "-" ? " posted " : " posted (partly) ";
  });
  const extras = path.join(VIDS, folder.slice(0, 7), folder, "extras");
  if (fs.existsSync(extras)) { rm(extras); console.log(`deleted ${extras}`); }
  console.log(`marked ${folder} posted (${where})`);
} else if (cmd === "clean") {
  rm(WORK);
  console.log("deleted .work/");
} else {
  console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(0, 9).join("\n"));
}

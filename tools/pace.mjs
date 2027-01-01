// npm run pace -- <slug>   editor's rhythm check on the timeline, before any rendering (takes a second).
import fs from "node:fs";
import path from "node:path";
import { buildSync } from "esbuild";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), slug = process.argv[2];
const dir = path.join(ROOT, "videos"), folder = slug === "motion-lab" ? "_lab" : fs.readdirSync(dir).filter((d) => d.slice(11) === slug).pop();
if (!folder || !fs.existsSync(path.join(dir, folder, "scene/story.ts"))) { console.error(`no videos/<date>_${slug}/scene/story.ts`); process.exit(1); }
const js = buildSync({ entryPoints: [path.join(dir, folder, "scene/story.ts")], bundle: true, format: "esm", write: false, logLevel: "error" }).outputFiles[0].text;
const S = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
const words = JSON.parse(fs.readFileSync(path.join(dir, folder, "voice/words.json"), "utf8")), FPS = 30;
const len = S.SHOTS.map((s) => (s.b - s.a) / FPS), total = S.TOTAL / FPS, avg = len.reduce((a, b) => a + b, 0) / len.length;
const sd = Math.sqrt(len.reduce((a, b) => a + (b - avg) ** 2, 0) / len.length), trans = Object.keys(S.TRANS ?? {}).length + Object.keys(S.XFADE ?? {}).length;
const out = [], T = (ok, name, val, want) => out.push(`${ok ? "  ok  " : " LOOK "} ${name.padEnd(26)} ${String(val).padEnd(12)} ${ok ? "" : want}`);
T(total >= 30 && total <= 45, "length", total.toFixed(1) + " s", "aim for 30-45 s, never over 60");
T((words[0]?.s ?? 9) <= 0.3, "first word at", (words[0]?.s ?? NaN).toFixed(2) + " s", "start talking by 0.3 s");
T(len[0] <= 2.2, "first cut at", len[0].toFixed(1) + " s", "cut or big change within 2 s");
T(Math.max(...len) <= 5.2, "longest shot", `${Math.max(...len).toFixed(1)} s (#${S.SHOTS[len.indexOf(Math.max(...len))].id})`, "5 s at most: split it");
const long = len.map((l, i) => [l, S.SHOTS[i].id]).filter(([l]) => l > 3.65); // the breathers (user decision 2027-01-01)
T(long.length >= 1 && long.length <= 2 && long.every(([l]) => l >= 3.95 && l <= 5.2), "long shots (4-5 s)", long.map(([l, id]) => `#${id} ${l.toFixed(1)}s`).join(" ") || "none", "want 1-2 of 4-5 s, every other shot 3.6 s at most");
T(avg >= 1.75 && avg <= 3.25, "average shot", avg.toFixed(1) + " s", "1.8-3.2 s");
T(sd / avg >= 0.28, "rhythm variation", (sd / avg).toFixed(2), "too even: cluster quick cuts, then hold before the joke");
T(trans >= 2 && trans <= 6, "designed transitions", trans, "3-5 with a reason (whip / into / drop / pull / crossfade)");
T(total - (words.at(-1)?.e ?? 0) <= 1.3, "tail after last word", (total - (words.at(-1)?.e ?? 0)).toFixed(1) + " s", "end within ~1 s so it loops");
if (S.blurAt) { let n = 0; for (let f = 0; f < S.TOTAL; f++) if (S.blurAt(f) > 1) n++; T(n / S.TOTAL <= 0.05, "motion-blurred frames", ((100 * n) / S.TOTAL).toFixed(1) + " %", "user dislikes blur: max 5 %, drop FAST windows or transitions"); }
if (S.DOF) { const m = Math.max(...S.DOF.map((d) => d.cInf)); T(m <= 4, "background softness", m, "cInf max 4: the set must stay readable"); }
const wpm = words.length / ((words.at(-1)?.e ?? 60) / 60); T(wpm >= 180 && wpm <= 215, "voice pace", wpm.toFixed(0) + " wpm", "185-210: cut pauses or add words, never speed up the voice");
// the opening must not repeat the form of the last five shorts (user decision 2027-01-01). Only the wording is compared: judge the idea yourself
const opener = (d) => { const f = path.join(dir, d, "voice/script.txt"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim().split("\n")[0] : ""; };
const form = (l) => { const w = l.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" "); return /^(in|on)$/.test(w[0]) && /^\d{4}$/.test(w[1]) ? "in <year>" : /^(you|i)$/.test(w[0]) ? w[0] : w.slice(0, 2).join(" "); };
const mine = opener(folder), last = fs.readdirSync(dir).filter((d) => /^\d{4}-\d\d-\d\d_/.test(d) && d < folder && opener(d)).sort().slice(-5);
if (mine) { const same = last.filter((d) => form(opener(d)) === form(mine)); T(!same.length, "new opening", `"${form(mine)}..."`, `same opening as ${same.map((d) => d.slice(11)).join(", ")}: find another`); }
console.log(`\n${slug}: ${len.length} shots\n${out.join("\n")}\n\n  ${len.map((l, i) => S.SHOTS[i].id + ":" + "#".repeat(Math.max(1, Math.round(l * 4)))).join("\n  ")}\n${mine ? `\n  last openings:\n${last.map((d) => `    ${d.slice(11)}: ${opener(d)}`).join("\n")}\n  this one: ${mine}\n` : ""}`);

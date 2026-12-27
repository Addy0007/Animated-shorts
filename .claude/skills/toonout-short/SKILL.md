---
name: toonout-short
description: Direct, animate and edit a toonout.shorts cartoon short like a professional video designer - hook, shot rhythm, character acting, transitions, motion blur, focus, captions, loop. Use whenever making, restyling, animating or reviewing a short in my-shorts, or when the user says a video looks stiff, slow, boring, flat or not catchy.
---

# Toonout short: direct it, then animate it

Project: `~/Desktop/Work/my-shorts` (its `CLAUDE.md` has the pipeline, commands and rules; read it too). This skill is how a
short should LOOK and MOVE. Living examples: `videos/_lab/index.ts` (`npm run draft -- motion-lab`: acting, transitions)
and `videos/_lab/look.ts` (`look-lab`: light, weather, impacts, calm camera). Older videos are not models, except sun-vanished and santa-hotline for pacing.

The rule behind all others: **the viewer decides in 2 seconds, then again at every shot.** Each shot shows one idea, somebody
acts it out, and something changes before the eye gets bored.

## 1. Before building: write the shot list (in the video's notes.md)
One row per shot: time · what the viewer must look at · who does what (verb) · framing · how we enter it. Reject a row if:
- the verb is "stands", "talks" or "is": give them something to do with their hands or a reaction to have;
- the picture only repeats the narration: show the consequence, the reaction or the joke;
- framing equals the previous shot: alternate close-up / wide / low / over-the-shoulder / insert of an object.

**Hook (0-2 s):** open on the strangest picture in the story, already moving on frame 0, voice by 0.3 s, a reaction or
reframe before 2 s. No establishing shot, no title card, nobody simply standing in a room.
(The hotline video opened on a kid in a living room; it should have opened on the red phone screaming.)

**Rhythm:** average 1.4-2.8 s per shot, but never even. Cluster quick cuts (0.7-1.2 s) as it builds, then HOLD (about 0.5 s of
stillness, idle only) right before the punchline. **Ending:** the last shot matches the first (same framing, object or
gesture) and the voice ends within 1 s of the end, so the replay is seamless.
Check with `npm run pace -- <slug>`; fix or justify every LOOK line.

## 2. Acting: `src/engine/perform.ts` (never `person()` with a bare expression)
Write beats, not poses. The engine adds a small wind-up, arcs, a clean stop, late hat / hair and blinks.
```ts
const HERO: Beat[] = [
  { t: 0, expr: "smile", L: "hips", R: "hips" },
  { t: 1.3, expr: "shock", hop: 0.09, L: "shrug", R: "shrug", lean: -4, look: 1, speed: 1.5 },
  { t: 2.0, R: [0.84, 0.3], lean: 9, look: 1 },                        // reach (custom hand target)
  { t: 2.3, R: "ear", hold: "phone_red", cord: [0.98, 0.62], hit: 0.06 }, // grab
];
act(out, cam, t, 50, COLONEL, "col", at, HERO, { talk: lipsync(words, 5.1, 6.4) }); // act() is in the template's cast.ts
```
- Hands: `hang hips ear chest belly chin cheek face up cheer out shrug point pointUp desk salute stop` or `[x, y]`.
- **No wobble (user rule, 2026-12-27).** People snap into a pose and HOLD it. `perform()` does that by default; do not work around it:
  - Hero: one clear pose change every 1-1.5 s, on a word. Between them only blinks, a look, or a new expression.
  - Everyone else holds still. At most one reaction per shot, usually just the face.
  - `lean` / `head` only when they mean something, one per pose, never alternating left-right. `hop` / `hit`: one per shot at most.
  - No `Math.sin` sway on anybody who is not dancing, walking or shaking on purpose. This includes animals and costumes: the check cannot see them.
  - `bounce` (0-0.5) loosens ONE big reaction; never set it for a whole video.
  - `npm run wobble -- <slug>` measures it (max 3.5 swings per person per second); the final render refuses to start above that. A shot may be skipped only
    through `WOBBLE_OK` in story.ts, with a real reason. Then watch the draft **in motion** (consecutive frames), stills hide wobble.
- Order inside a pose change: look first, then the head, then the hand, 2-4 frames apart.
- Three-step action: anticipation (pull back) -> action -> reaction. A big reaction needs a still moment before it.
- `hop` 0.05-0.12 for surprise or joy, `hit` for impacts, `speed` 1.4-2 for snaps and 0.5-0.7 for heavy or sad.
- One hero moves big; others react 2-4 frames later and smaller. Never everybody in sync.
- Someone quoted on screen lip-syncs: `lipsync(words, from, to)`. The narrator does not.
- Land the action on the word (0-3 frames early), using voice/words.json.
- `perform()` drives front-view humans. Animals, vehicles, props and side views: use `track()` / `spring()` / `windup()` from
  the same file for the same feel. No linear moves, no value that jumps.

## 3. Transitions and blur: `src/engine/transitions.ts`
3-5 designed ones per video; every other change is a plain cut on a word. Each needs a reason:
| kind | reason |
|---|---|
| `whip` | meanwhile, somewhere else; answer to a look (pan the way they look) |
| `into` | dive into an object, a map, a mind |
| `pull` | reveal: it was part of something bigger |
| `drop` | fall, sky to ground, bad news |
| match cut | same shape in the same screen place (phone dial -> radar); just align the two cameras |
| crossfade | time passes (once at most) |

`TRANS = { 4: { kind: "whip", dir: 1 } }` leads INTO shot 4. Put quick actions (a grab, a jump) in `FAST` windows for motion
blur. 30 fps stays.
**Blur rule (user, 2026-12-26: "some frames are blurry")**: a paused frame must look clean.
- Never blur text, the countdown, a face that is acting or a held pose. On-screen lettering only through `pin()` (always sharp).
- Motion blur only on designed transitions and at most 3 `FAST` windows of about 0.1-0.2 s; max 5 % of all frames; `SHUTTER` <= 0.3.
- Background softness `cInf` max 4 (0 for wide shots). `npm run pace` checks both limits: fix every LOOK line.
- Before the final: full-size stills of every shot with text, plus a frame either side of each transition.

Each transition gets a whoosh in the mix, peaking on the cut.

## 4. Composition
- **One focus per shot.** Hero fills 45-70 % of the frame height, inside SAFE, above the caption. Squint test: at thumbnail size
  you must still see who and what.
- **Three layers:** something soft in front (`foreground()`), hero, calm background. `focusVeil(out, cam, heroChest, 0.8)`
  darkens a busy set behind the hero (`src/library/environments/depth.ts`). Not both in every shot.
- Hero's colour must be the opposite of the set's (yellow on teal). One accent colour, kept for the thing that matters.
- If someone grabs or points at an object, the object is fully in frame.
- Camera: still when the shot lands, one move, then a slow drift (`settled`, below); push in on tension, pull back on reveals. Never move the camera and the hero big together.
- Words on screen: 1-2 as `fxShout`, 3 times at most. Captions (72 px, springy) are automatic: leave their band clear.
- **Mascot `TOON`** (red cap, orange shirt: the profile picture): put them in every video as witness, victim or the one who asks
  the question. Never change the colours.

### Light, weather and the calm camera (living example: `npm run draft -- look-lab`)
- **Camera:** `settled(a, b, t0, t1, { at })`: the shot lands still for 0.45 s so the eye finds the face, makes ONE move, then drifts. Put `at`
  on the word that matters. Keep `pushK` for tension and `makeKicks` for a hard hit.
- **Shadows on** (`AIR[id].shadows`) in every shot with a floor. Sun to the side or past the hero; never flat from behind the camera.
- **One mood per scene**, changed only when the story changes. Weather needs a reason; one weather video in three at most.
- **An impact is a chain:** cause, 2-4 frames, reaction, dust, silence. `boom` + `withShake` + face. Once per video, or it stops counting.

## 5. Sound: `audio/mix.py`, finished by `tools/audio/master.py`
A track that is equally loud everywhere is wallpaper. Contrast makes a joke land.
- **2-4 `drops`** (music stops dead, 0.3-2.5 s): before the snap, under the hardest fact, before the last line. The music comes back ON the hit or
  the reaction, never in mid-sentence. A small sound inside the drop (cricket, blink, clock) makes the silence louder.
- **`lifts`**: climb 3-5 dB over 1.5-4 s into a drop or a reveal.
- **The tune changes with the story**: at least 2 different sections (instrument, tempo or key). A new tune for every video.
- Every hit the viewer sees has a sound on the same frame; one clear effect at a time, details at -20 or lower.
- `npm run mix` prints LOOK lines: fix them. Then ask the user to listen: only they can hear it.

## 6. Review like an editor (in this order, fix before the final render)
1. `npm run pace` and `npm run frame` (heads cut, faces behind captions, early camera moves, shot sizes), then stills of every shot at full size: focus, hands, crop, eyeline, veil edges.
2. `npm run draft`, then look at the MOTION: tile consecutive frames of each key action
   (`ffmpeg -i draft.mp4 -vf "select='between(n,A,B)',scale=300:-1,tile=7x3" -fps_mode vfr -frames:v 1 x.jpg`).
   Look for pops (a pose or face that changes in one frame), dead shots (tiles all alike) and hands lost on a dark ground.
3. First 2 s and last 1 s side by side: would you stay, and does it loop?
4. Ask of each shot "what if I delete it?" If nothing is lost, delete it.
Say honestly what was only seen as frames, and that audio was not heard.

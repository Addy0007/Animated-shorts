---
name: toonout-short
description: Direct, animate and edit a toonout.shorts cartoon short like a professional video designer - hook, shot rhythm, character acting, transitions, motion blur, focus, captions, loop. Use whenever making, restyling, animating or reviewing a short in my-shorts, or when the user says a video looks stiff, slow, boring, flat or not catchy.
---

# Toonout short: direct it, then animate it

Project: `~/Desktop/Work/my-shorts` (its `CLAUDE.md` has the pipeline, commands and rules; read it too). This skill is how a
short should LOOK and MOVE. Living examples: `videos/_lab/index.ts` (`npm run draft -- motion-lab`: acting, transitions)
and `videos/_lab/look.ts` (`look-lab`: light, weather, impacts, calm camera). Older videos are not models, except sun-vanished and santa-hotline for pacing.

**The model for every new video: `videos/2027-01-01_eleven-days-awake/`** (user approved draft 1 and draft 2, 2027-01-01; draft 2 added weight, touching hands and a hero who wears out).
Open its `scene/story.ts`, `cast.ts`, `world.ts` and `audio/mix.py` before starting, and copy the structure, never the story, jokes, sets or tune. What it does:
- **Story:** one true, absurd human story told through one hero with a clear want: hook -> surprising win -> the test he fails -> deadpan payoff -> quiet ending.
- **Numbers:** 195 words a minute, 11 shots, 2.2 s on average, one 4.2 s long shot, 3 designed transitions, 3 drops, loudness range 1.6 LU, darkest shot 46/255.
- **Three places, three colours:** warm orange room, purple neon arcade, blue night bedroom. Each place has its own palette, mood and music; the hero's clothes pop in all three.
- **Small cast, clear jobs:** hero, doubting friend(s), one expert. The same outfits all the way through; 1-3 people per shot.
- It is a 24 s test: real videos still run 30-45 s. Its known flaws are listed in its notes.md: do not copy those.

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

**Grade the opening before animating anything (user decision, 2027-01-01).** Take the first sentence and the picture of second 0 (who, how close, doing what), and write
the answers in script.md. Any "no": rewrite the line or the picture first, and show the user both versions.
1. **Already happening?** Frame 0 is in the middle of an action, with something to lose. Best form: a person doing something absurd or risky, as a statement
   ("He ate forty burgers and sold his toilet"), not a question or a fact about a topic.
2. **A face close to the camera** within the first second?
3. **Does someone doubt, laugh at or challenge the hero** within 3 seconds? A smirk or a raised eyebrow counts.
4. **New device?** Compare with the last five shorts (`npm run pace` lists them). The same form again ("What if...", "You...", a date, "A or B?") counts as a no, even if it worked
   before. Half of the first 16 shorts open with "What if": keep that for the title. Facts stay true: never invent an event for the hook.
5. **Mute test:** show frames 0, 15 and 30 without captions or sound. Is it clear what is happening and what is at stake? If not, change the picture, not the words.

Evidence is thin (31 shorts of one other channel, self-reported). As soon as the user shares their own YouTube "stayed to watch" numbers, grade against those instead.

**Rhythm:** average 1.8-3.2 s per shot, but never even. **One or two long shots of 4-5 s per video** (user decision, 2027-01-01), the rest 3.6 s at most: the breather
between fast talking and a moving camera. Put them on the wow shot, or on the scene that explains the idea, never on the hook. A long shot needs a new pose or event
halfway and a bigger push (`travel(..., { from: d / 0.6 })`); it is never a pause. Cluster quick cuts (0.7-1.2 s) as it builds, then HOLD (about 0.5 s of
stillness, idle only) right before the punchline. **Ending:** the last shot matches the first (same framing, object or
gesture) and the voice ends within 1 s of the end, so the replay is seamless.
Check with `npm run pace -- <slug>`; fix or justify every LOOK line.

**Narration (user approved the test draft at 189, 2027-01-01; for every new video):** about 190, range 185-210 words a minute from first to last word, pauses included.
- The voice is already quick enough (about 215-240 while it speaks): **remove pauses and write more words, never raise the voice speed.** Older shorts lost 8-17 s each to silence.
- About 95-115 words for 30 s, 140-155 for 45 s. Over ~155: two parts.
- Write connected sentences of 9-18 words, with a 2-5 word punch between them, not a row of fragments. Open about a third of them with So / But / And / Then.
- `npm run voice` already uses the short pauses (0.15 s between sentences, 0.25 s between lines). A new line in script.txt is a longer pause: start one only at a real beat.
- No gap over 0.5 s, except ONE before the punchline (1 s at most). Every shot is spoken over, silent acting shots included: at most one shot without words.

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
- **The expression tells the story** (approved model): give the hero a new face at each story beat, and the reverse face to the person opposite (he grins, the expert goes smug -> nervous -> shock).
  Blank face + stillness is the joke when something goes wrong: no big gesture there.
- **Props in hands** (clipboard, phone): card at chest to hip height, below the chin. Short characters (`TOON`) need it lower (y 0.5) and smaller (0.36) than adults (y 0.72, 0.42).
- **People and furniture:** whoever stands by a bed or table stands in front of it or beside it, never inside its box; someone lying down touches the surface. Check with a still of the landing.
- **Weight (user approved, 2027-01-01; every fall, jump, landing or heavy lift):** a small move the other way first, a slow start that speeds up, a clear contact point that
  he pivots on, then 1-2 bounces, each smaller, and stillness. Never slide or float someone into the end pose with one eased curve. Feet stay on the floor until something
  lifts them; the impact sound lands on the contact frame; the camera follows so that head and landing place stay in frame. A bounce after a landing is not wobble; it
  ends within about 0.35 s. Example: `plank()` in eleven-days-awake `cast.ts`. `npm run wobble` does not see `roll` or moved positions: view every 3rd frame of the move.
- **Hands really touch things (user approved, 2027-01-01; every time someone uses an object):** the hand is ON the object, and the object answers on the same frame (a button goes
  down, a line gets written, a lid opens). Writing needs a pencil that follows the line; holding needs fingers over the edge. No hand hovering near a prop, no arm that ends in the
  air. Examples: flipper buttons (shot 4) and `fxLog` with a sleeve colour (shot 2). Check a full-size still of every contact.
- **The hero changes when the story changes them (user approved, 2027-01-01):** only when it fits (tired, older, richer, hurt, dirty). Show it on the body in 3-4 steps, never all at once, and never
  backwards unless the story goes back in time. Tired or wrecked: `worn: 0..1` on the outfit, one value per shot (`WORN` in the same `cast.ts`). Same clothes and colours, so they
  stay recognisable. Someone the story does not change keeps one look.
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
- Camera: lands softly, then one clear travelling move that fills most of the shot (`settled`, below); push in on tension, pull back on reveals. On the hero's big pose change, let the camera only drift.
- **Words and numbers that belong to the scene are written in the set** (blackboard, clock, screen, sign) and change on the word, so `fxShout` stays rare. Never put an `fxShout` over other lettering.
  Keep them inside the frame at the END of the push too. `fxShout` draws "..." as boxes: letters, digits and ! only.
- Side characters: whole head in frame on the last frame of the push, and no face at caption height (a short person close to the lens lands there: move them back).
- Words on screen: 1-2 as `fxShout`, 3 times at most. Captions (72 px, springy) are automatic: leave their band clear.
- **Mascot `TOON`** (red cap, orange shirt: the profile picture): put them in every video as witness, victim or the one who asks
  the question. Never change the colours.

### Light, weather and the travelling camera (light and weather example: `npm run draft -- look-lab`; its camera is the old calm one)
- **Camera (user approved the test draft, 2027-01-01; for every new video):** use `travel(look, az, el, d, dir, t0, t1, { from, at })` from the template's story.ts.
  It is `settled()` with the approved settings: lands softly, pushes in, travels sideways, `look` and `az` already opposed. Approved example: `~/Desktop/Work/Vids/motion-test/2027-01-01_new-voice-and-camera.mp4`.
  - **Push in about 25 %** (6-13 % a second) in most shots, **and travel sideways** (12-20 % of the frame width a second). Never `{ drift: 1 }` with a 5 % push: that reads as a still.
  - **`look` and `az` go opposite ways** (look right = `az` falls). The same way, they cancel out and the picture stands still.
  - Scale the numbers with `d`: closer shots need a smaller `look` shift. Shots over 2.5 s need a bigger move or a second one. Change direction from shot to shot.
  - Learned in the test draft: travel TOWARDS an off-centre hero (away from them cuts the head). Two subjects, or a gag at the side: push about 12-20 %, a third of the sideways travel, both in frame on the last frame. Shots under 1 s: 10 % push, a third of the travel.
  - Exceptions: shots with text to read (push only, no sideways travel) and the hold before the punchline.
  - Smooth only: no shake or wobble, people still snap and hold, and the blur limits stay. `npm run frame` must not report early camera moves, heads cut or faces behind captions.
  - Put `at` on the word that matters. Keep `pushK` for tension and `makeKicks` for a hard hit.
- **Shadows on** (`AIR[id].shadows`) in every shot with a floor. Sun to the side or past the hero; never flat from behind the camera.
- **At least one dark shot per video** (user decision, 2027-01-01): night, a dark room, space, a power cut, a nightmare. Use `mood: "night"` or a dark set, with a bright accent (lamp, screen,
  moon) and a rim of light on the hero: one strong colour, never grey, the face still easy to read. Next to a bright shot it hits hardest. The story picks the place; the draft's QA measures it.
- **One mood per scene**, changed only when the story changes. Weather needs a reason; one weather video in three at most.
- **An impact is a chain:** cause, 2-4 frames, reaction, dust, silence. `boom` + `withShake` + face. Once per video, or it stops counting.

## 5. Sound: `audio/mix.py`, finished by `tools/audio/master.py`
A track that is equally loud everywhere is wallpaper. Contrast makes a joke land.
- **2-4 `drops`** (music stops dead, 0.3-2.5 s): before the snap, under the hardest fact, before the last line. The music comes back ON the hit or
  the reaction, never in mid-sentence. A small sound inside the drop (cricket, blink, clock) makes the silence louder.
- **Steady overall** (user decision, 2027-01-01): loudness range of the whole mix 4 LU at most. The drops stay, they are short. What breaks it is stretches without speech
  (seat-14b: 10 LU): keep the narrator talking, or fill a wordless beat of over 1 s with music and a clear effect. Never turn the voice up and down.
- **`lifts`**: climb 3-5 dB over 1.5-4 s into a drop or a reveal.
- **The tune changes with the story**: at least 2 different sections (instrument, tempo or key). A new tune for every video.
- Every hit the viewer sees has a sound on the same frame; one clear effect at a time, details at -20 or lower.
- `npm run mix` prints LOOK lines: fix them. Then ask the user to listen: only they can hear it.

## 6. Review like an editor (in this order, fix before the final render)
1. `npm run pace` and `npm run frame` (heads cut, faces behind captions, early camera moves, shot sizes), then stills of every shot at full size: focus, hands, crop, eyeline, veil edges.
2. `npm run draft`, then look at the MOTION: tile consecutive frames of each key action
   (`ffmpeg -i draft.mp4 -vf "select='between(n,A,B)',scale=300:-1,tile=7x3" -fps_mode vfr -frames:v 1 x.jpg`).
   Look for pops (a pose or face that changes in one frame), dead shots (tiles all alike) and hands lost on a dark ground. Falls: wind-up, contact, bounce, still? Hands: touching the object?
3. First 2 s and last 1 s side by side: would you stay, and does it loop?
4. Ask of each shot "what if I delete it?" If nothing is lost, delete it.
Say honestly what was only seen as frames, and that audio was not heard.

# You Will Miss This — build notes
**The trick:** the video does to the viewer what the study did. Three things are really on screen and never hidden or cut away:
1. exactly **six passes** (TOON → LEO → GUS → TOON, twice; `THROW` in story.ts), 2. a **dancing dinosaur** behind the players during the
count (walks in at 5.6 s, dances 6.3-7.9 s, gone at 8.6 s), 3. the **shop name**: HAT (0:00) → CAT (0:01) → BAT (0:03) → RAT (0:37). It changes on
cuts; the last shot shows all four with their times, so people go back and check. If a cut moves, fix the times in cast.ts (shot 20).
The rewind and replay (7, 8) run the same game function as shot 4, so the replay is honest.
Title, cover, hashtags and pinned comment never mention the dinosaur, the gorilla or the sign.

## Voice
Kokoro `adam`; 4.0 s of silence was cut in after "Go." for the game and words.json moved by hand. Re-voicing needs that again.

## Shots (s)
| # | from | picture | why |
|---|---|---|---|
| 1 | 0.0 | ball flies from your nose into TOON's hands | hook in frame 1; HAT SHOP |
| 2 | 1.0 | three players, ball spins on a finger | the game's cast; CAT |
| 3 | 2.3 | TOON tosses the ball | what to watch |
| 4 | 3.75 | the game, one steady take | a fair test cannot cut or move |
| 5 | 9.5 | "Six" + wink | reward |
| 6 | 11.4 | "did you see the dinosaur?", it peeks in behind him | joke: he misses it too |
| 7-8 | 14.0 | tape rewind, replay, push in, yellow circle | proof (wow shot) |
| 9-11 | 17.1 | lift hall 1999, gorilla suit, stop, look, thump | the real study |
| 12-13 | 25.7 | viewers: three scream, three saw nothing; the man who does not believe it | half |
| 14-16 | 30.4 | lung scan, 24 doctors (4 hands up), the gaze rests on the gorilla and moves on | the experts |
| 17-18 | 37.0 | TOON searches with the dinosaur dancing next to him | the idea, shown |
| 19-20 | 40.5 | "And the shop sign?", all four names with times, ball flies at you | callback, loops into frame 1 |

## Checks: LOOK lines explained
- longest shot 5.7 s (#4): it is the test itself, with a throw every 0.66 s.
- voice pace below 145 wpm: the 4 s of silence in the game are counted.
- #8 heads cut at the side: on purpose, the camera pushes past the players to the dinosaur. #10: two onlookers at the edges for a moment.

## Sound
The dinosaur's dance tune is already there, very quietly, under the game, and loud in the replay and the end. Clock ticks land on throws and
catches. Lift music in the lift hall. Drops: before "Six", around "dinosaur?", before the first thump, around "Oh."

## New library items made for this video
- `characters/lab.ts` (shown on the library sheet): `gorilla` (suit), `coolRex`, `fxBall`, `fxScan`, `fxTape`

## Wobble (v2)
The user saw people wobbling in v1: 8.7 visible swings per person per second. Calm acting in the engine, throw / catch / hold only in the game and the lift hall,
no idle sway on gorilla and dinosaur: 3.1. Check: `npm run wobble`.

## Final
Rendered 2026-12-27: 44.8 s, 1440x2560, -15.0 LUFS, 1344 frames, nothing frozen or black. QA "pop" at frame 391 = TOON's hop on the shrug (fine). Speech recognition on the final file reads every line ("lung" comes back as "long", also from the raw voice).

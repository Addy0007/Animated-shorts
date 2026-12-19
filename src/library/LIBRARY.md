# Library — everything reusable we have drawn, built or synthesized

Check here **before** drawing anything new. Add every new item to this list (and to `LibrarySheet.tsx` CELLS for
drawings), then re-render the sheet: `node tools/stills.mjs .work/sheet library-sheet 0 0.5` → save as `library-sheet.jpg`.

![library sheet](library-sheet.jpg)

## Characters — `characters/people.ts` (flat 2D, design space 600×1000, `bodyFront` / `bodySide`)
| Outfit | Look | First used |
|---|---|---|
| `FARMER` | blue shirt, slouch hat, moustache | emu-war |
| `GUNNER`, `GUNNER2` | WW1 Australian khaki, slouch hat (army) | emu-war |
| `MAJOR` | khaki officer, peaked cap | emu-war |
| `RIFLEMAN`, `OFFICER` | green 1800s infantry, shako (officer: sash, sword) | template |
| `KID`, `PARENT` | townsfolk | template |
| `SCIENTIST` | lab coat, grey hair + moustache | dino-asteroid |
| `YOU`, `MUM`, `DAD`, `DATE`, `commuter(v)` | pyjamas, family, date, office/bus crowd | hear-thoughts |

Poses / props (FrontOpts/SideOpts): stand, walk, push, sit; props hips, beg, salute, notebook, wave …; expressions
grin, stern, nervous, smug …

## Animals — `characters/animals.ts`
| Item | Notes | First used |
|---|---|---|
| `emuSide` / `emuFront` | poses walk, run, peck, stand, look; chew, hat, smug eye | emu-war |
| `rabbit` | hopping, phase | emu-war |
| `pigeon` | flapping, phase | emu-war |

## Prehistoric — `characters/dinos.ts` (WIDE ones use a 1500×1000 design space: give them a wide card, see dino-asteroid world.ts)
| Item | Notes | First used |
|---|---|---|
| `trex` (wide) | walk/phase, roar (jaw), head tilt, bob + arms (dance), expr neutral/happy/shock/smug | dino-asteroid |
| `sauropod` (wide) | neck sway, expr | dino-asteroid |
| `shrew` | early mammal, shake (tremble), expr | dino-asteroid |
| `dinosauroid` | 1982 "smart dinosaur", wave, blink, `stone` | dino-asteroid |
| `fern` | prehistoric fern clump, sway | dino-asteroid |
| `fxCrown`, `fxSheet` | crown card; reveal sheet (lift 0..1) | dino-asteroid |

## Bubbles — `characters/bubbles.ts` (640×440 cards, `\n` lines, fit-to-box text)
`fxThought` (cloud + dot trail, tail -1/0/1, fill), `fxSpeech` (rounded + pointed tail), `fxBulb` (idea light bulb, 400×400), `fxWaves` (ear/sound waves), `fxHearBadge` (round portrait + ear waves + label: the "viewer hears this" cue, pinned on screen via the camera basis in hear-thoughts cast.ts). First used: hear-thoughts.

## Plant people — `characters/leafy.ts`
`greenOf(outfit)` (green skin), `fxLeafWings` (droop 0..1, any colour), `fxLeaf`, `fxSun` (smug / sunglasses), `fxBattery` (pct + label), `fxReceipt`, `fxCross`, `fxDrop` / `fxFlake` (rain / snow). First used: photosynthesis.

## Labels + crowd — `characters/labels.ts`
`fxTag(text, fill)` (600×260 rounded tag, `\n` for two lines: "1 km", "LESS THAN\n1 km³", "NO GAPS"), `fxMark(t)` (pulsing target ring, 300×300), `paintCrowd` (tiled heads-and-shoulders texture for a solid "everyone" block). First used: everyone-in-a-box.

## Icons / effect cards
- `people.ts`: `fxNote`, `fxBurst`, `fxSplash`, `fxPuff`, `fxStars`, `fxCreak`, `fxRing`, `fxSign`, `fxCloud`, `fxShadow`,
  `fxContact`, `fxPlank`, `fxDrum`, `fxBlob`
- `animals.ts`: `fxTick` (green check), `fxLetter`, `fxTally` (tally card), `fxDust`, `fxDirt`, `fxSpeed` (speed lines)

## Environments / sets
| Set | Where | Contents |
|---|---|---|
| Wheat farm, outback | `environments/farm/paint.ts` + `videos/2026-12-14_emu-war/scene/world.ts` | wheat rows (eatable), fence + wires, red dirt road, scrub, gum trees, homestead + windpump + tank, army camp + tent, army truck, fire engine, Lewis guns |
| Rooms | `videos/2026-12-18_hear-thoughts/scene/world.ts` | open-front `room()` helper; bedroom, bus, office, dining room, restaurant, street (move to environments/ on reuse) |
| Field, parking lot, office+skylight | `videos/2026-12-19_photosynthesis/scene/world.ts` | grass + tree line, 3-space lot with cars + unfurling sheet, desk office with sun beam, lawnmower, grey clouds |
| Squash arena, country box, real 1 km box + toy town, Earth, armrest seats | `videos/2026-12-20_everyone-in-a-box/scene/world.ts` | `frame()` (box edges with fixed bar thickness: resize without fattening), cardboard giant box, crowd-textured cube with growing dimension bars, painted Earth globe + atmosphere + stars, two-seat bench with armrest |
| Generic | `src/engine/build.ts` | `house()`, `addVeg()` trees/bushes (round, fat, tall, cone, bush, hedge), boxes, `Batch` |

When a second video reuses a set from a video's `world.ts`, move that part into `environments/<name>/`.

## Sounds — synthesized in Python (numpy/scipy), no licences needed
- `tools/audio/sfx_gen.py` (generic): creak, clink, rattle, boot, whoosh, wood crack, splash, water, voices (oof, whoa,
  babble, hurrah), applause, birds, crickets, breeze, flag, hammer, steps …
- `tools/audio/instruments.py` (music instruments) · `tools/audio/dsp.py` (filters, loudness, reverb)
- `sounds/dino_gen.py`: T-Rex roar, asteroid fly-by, impact boom, rumble bed, magic poof, squeak, glass tap
- `sounds/emu_gen.py`: Lewis gun, dirt hit, truck engine, brake, fire bell, pigeon coo/flap, emu step/boom/grunt, chew,
  wheat rustle, post fall, wire twang, rabbit hop, tick pop, paper, pencil, tally, heel click, ratchet, tank clank

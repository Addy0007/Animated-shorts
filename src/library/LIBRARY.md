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
| `GRANDMA`, `GRANDPA`, `elder(v)`, `STUDENT` | grey-haired grandparents (cardigans), schoolkid | no-ww2 |
| `COLONEL`, `airman(v)` | 1950s US Air Force blue uniform (colonel: peaked cap, stout; airmen bare-headed). Give either `hat: "santa", cap: "#d8323a"` for a Santa-hat version | santa-hotline |
| `SANTA` | red suit, `hat: "santa"` (floppy cap + fur band + pompom), `beard` (new Outfit field: fluffy beard, any colour; put it on DAD for a fake-Santa dad) | santa-one-night |

Poses / props (FrontOpts/SideOpts): stand, walk, push, sit; props hips, beg, salute, notebook, wave …; expressions
grin, stern, nervous, smug …

### Acting (use this for every new video) — `src/engine/perform.ts`
`perform(t, beats, opts)` drives `bodyFront` through its `act` option: hand targets (`HANDS`), melting expressions, lip sync, handset +
curly cord (`hold`, `cord`), pointing finger, trailing Santa hat / hair tuft, hopping hat. **`TOON`** = the channel mascot (red cap, orange
shirt). First used: videos/_lab.

### Depth — `environments/depth.ts`
`focusVeil` (dark veil behind the hero), `foreground` (blurred leaves / pine / cable / shoulder / blob in front of the lens), `pin` (on-screen lettering, never blurred: use it for ALL text on screen). First used: videos/_lab.

## Animals — `characters/animals.ts`
| Item | Notes | First used |
|---|---|---|
| `emuSide` / `emuFront` | poses walk, run, peck, stand, look; chew, hat, smug eye | emu-war |
| `rabbit` | hopping, phase | emu-war |
| `pigeon` | flapping, phase | emu-war |

## Time is money — `characters/watches.ts` (first used: life-watch-1 / -2)
Outfit fields for anybody (people.ts): `watch: colour` glowing wrist watch (`watchL` = left arm), `cuff` sleeves over the wrists, `torn: "L" | "R"`. `worn: 0..1` (rich only) = eye bags, hair standing up, crumpled stained clothes; raise it from shot to shot (eleven-days-awake, draft 2).
Cast `GUARD`, `GUARD2` (time bank), `SLEEPER` (old man, white beard, purple coat), `THIEF`. `bigWatch()` = watch close-up pinned to the lens (LED digits via `led()`,
`loose` = lying on the ground, `bare` = arm without a watch), `flow()` = glowing digits streaming from a to b, `snore()`, `baby`, `fxBurger`, `fxCash`, `fxDrop` (loose watch), `fxZ`, `fxCoat` (empty coat), `fxSentence` (court paper with a stamp); `bigWatch({ bare, pull })` = a sleeve that slides back.
Shared acting helpers `act()` (with `walk` = legs march, `sit`), `card()`, `shout()`, `add()`: import them instead of copying them into cast.ts.

## Night flight — `characters/flight.ts` + `environments/cabin.ts` (first used: seat-14b-1)
Cast `MAYA` (coral coat, bob), `GREY` (grey suit); `fxNote14` (handwritten note in two hands, any lines), `fxNoteBack`, `fxFolded` ("READ ME"), `fxReach` (arm from above, grip 0..1), `fxBuckle` (seat belt, full frame, u 0..1 opens). `act(..., { stare: true })` = never blinks.
Set `cabin(root)`: rows 14+, `SEAT_A` (window) / `SEAT_B` (aisle), `light(0..1)`, `alarm(0..1)` red floor glow. `nightFlight(root)`: airliner over moonlit clouds, `update(t)`.
Part 2 added: `PILOT`; `silhouette(out, side)` turns the person placed last into a black shape with a lit edge, `eyesOn()` puts white eyes on it (people in the dark); `fxBadge`, `fxWanted` (question mark pops), `fxTip` (phone message), `fxSpeaker` (full frame), `fxTape`, `fxChute`, `fxSheetFly`; `cockpit(root)` = `back` (door, `door(0..1)`) and `front` (windscreen, empty chair).
Several speakers in one video: `voice/cast.txt` + `tools/voice/dialogue.py` (`a+b` = together, `~` = loudspeaker).

## Inside the belly — `characters/guts.ts`, `environments/gut.ts`, `environments/home.ts` (first used: absorb-everything)
`fxToilet(mood, look)` (happy / worried / sad), `cell({ c, mood, stache, hat, cane, suitcase, halo, squash })` round body cell with legs, `fxCase` suitcase, `fxTruck` (from behind, empty bed),
`fxBigEyes(yellow 0..1, look)` full-frame eyes, `fxBottle`, `fxAura` (soft glow), `fxNoToilet` (dashed outline), `crumb`, `mixHex(a, b, u)`. Microbes: `critter` (deepsea.ts). `baby({ text: null })` = no watch.
Sets: `gutCity(root, o)` neon villi city, `door(0..1)` shuts the EXIT, `exit(false)` hides it, `update(t)` twinkles; `kitchen`, `bathroom`, `nursery` (root, origin), plus `shell()`, `dayWindow()`, `checker()`.

## Zooming into a touch: `characters/tiny.ts` + `environments/microworld.ts` (first used: fingers-never-touch)
`fxFingers(press)` two fists, index fingers tip to tip, held in front of a chest; `fxTips(press, nerve)` the same tips huge (pin it); `fxCloudlet(rgb, v)` SOFT electron cloud + `fxAtomFace(mood, look)`
(put together by `atom()` in the video's cast.ts, `sq` squeezes it); `fxBrain(open, happy)` brain on a red phone, `fxBill` $100, `fxPalm` SOFT slap print.
Sets: `skinRange` (skin mountains + a second range hanging above, `MEET` / `MISS` peaks), `diveTunnel` (cells, molecules, nothing; `update(z)`), `atomVoid` (dark space, glowing floor). `pow()` impact star: cast.ts of the video.

## Attention lab — `characters/lab.ts`
| Name | What | First video |
|---|---|---|
| `gorilla` | person in a gorilla suit with a zip, front view, soles y 975: `L`/`R` hands, `step`, `look`, `tilt`, `bob`, `blink`, `mouth` | invisible-gorilla |
| `coolRex` | `trex` with sunglasses (1500×1000); dance = `bob` + `arms` + flipping the card (`rex()` in invisible-gorilla cast.ts) | invisible-gorilla |
| `fxBall` | 200×200 ball, "red" (star) or "basket", any spin angle | invisible-gorilla |
| `fxScan` | 1000×800 lung scan with nodules and a hidden gorilla (`gor` 0..1) | invisible-gorilla |
| `fxTape` | 540×960 stripes of a tape running backwards, frames 0..5 | invisible-gorilla |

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

## Space cast + sunny day — `characters/cosmos.ts`
`fxSunFace` (puff 0..1 = swelling before it pops), `fxGone` (dashed outline), `fxShard`, `fxMoonFace` (smug / caught, dim), `fxPriceTag`, `fxPhoton` (light particle, panic), `fxEyesDark` (eyes in the dark; `ol` on light ground), `fxLolly` (melt), `fxSunscreen`, `fxCream`, `fxCan`, `fxFlower` (frozen), `fxIceBlock` / `fxPhoton` / `fxSmoke` (need soft cards), `fxIcicles`, `fxSweat`. First used: sun-vanished

## Deep sea — `characters/deepsea.ts`
`critter` (round microbe, dance phase, happy / smile / puzzled, talk), `tubeWorm`, `jelly` (soft card). First used: sun-vanished

## Labels + crowd — `characters/labels.ts`
`fxTag(text, fill)` (600×260 rounded tag, `\n` for two lines: "1 km", "LESS THAN\n1 km³", "NO GAPS"), `fxMark(t)` (pulsing target ring, 300×300), `paintCrowd` (tiled heads-and-shoulders texture for a solid "everyone" block). First used: everyone-in-a-box.

## Flags — `characters/flags.ts`
`paintFlag(g, code, w, h)` / `fxFlag(p, code)` (600×400 card): FRA, DEU, POL, GBR, IND, USA, SOV, UN, KOR_N, KOR_S, KOR_U (unification), WHITE. Simplified drawings. 3D waving flag on a pole: `Flagpole` in worldmap/map.ts. First used: no-ww2.

## Christmas — `characters/christmas.ts`
`reindeer(p, {phase, heat, soot, nose, eye})` (flying gallop, side view facing right, 1000×700: heat 0..1 glows orange, soot 0..1 burnt + smudged, red nose, eye open/shock/dazed), `sleigh(p, {heat, soot})` (1000×600, side view facing right), `fxGift(p, box, ribbon)` (400×400 present), `fxGlow` (soft radial glow), `fxTrail(p, ph)` (meteor fire trail 600×240), `fxLid` (black eyelid card for a camera "blink": two pinned in front of the lens). First used: santa-one-night (see its cast.ts `team()` for Santa + sleigh + 4 reindeer as one group).

## Sleigh team — `characters/sleighteam.ts`
`sleighTeam(out, cam, t, centre, k, {heat, soot, eye, santa, sq, noSanta})`: sleigh + Santa sitting in it + presents + 4 reindeer as one placement (cam needs `fwd`; the world must honour `place.sx / sy` for the squash). `giftAt()` one present card. Moved out of santa-one-night on its second use (santa-hotline).

## 1950s props + tablet — `characters/retro.ts`
`fxNews(p, circle, typo, number)` (800×1000 newspaper with a "call Santa" ad; red pen circle + typo strike), `fxRotary(p, colour, ring, lifted)` (500×400 rotary desk phone, rattles when ringing), `fxHandset(p, colour)` (300×160, rotate ~-1.35 to hold at an ear), `fxRadar(p, sweep, blip, bx, by)` (600×600 scope with a sleigh blip), `fxTablet(p, u)` (700×480 Santa-tracker map). First used: santa-hotline.

## Lettering — `characters/labels.ts`
`fxShout(p, text, fill)` (800×360): fat sticker lettering with no box, white rim + dark outline (use this instead of `fxTag` for big words). First used: santa-hotline.

## Two looks: classic and rich
`cast: "rich"` in the scene's `SceneDef` (on in the template) draws every person with real hair, clothes and faces; leave it out for the
classic look of the videos up to 2026-12-26. Same skeleton, so hands, props, phone and lip sync match in both.
- **Drawing code is private:** `characters/rich.local.ts` is adapted from the purchased cartoon-shorts pack, whose licence forbids sharing it.
  It is git-ignored: never commit, push or paste it. Without it (fresh clone) everything falls back to classic. Back it up yourself.
- **Regulars:** `MAX` (quiff, glasses), `IVY` (bob, coral coat), `LEO` (curls, stripes), `GUS` (bald, moustache), `BOSS` (pinstripe suit), `ENGINEER` (hard hat, hi-vis).
- **Outfit extras (rich only):** `wear` zip | coat | cardigan | stripes | suit | vest | tunic, `hairdo` quiff | bob | curls | part | fringe | tufts | bald, `glasses`, `tie`, `scarf`. Left out, they are picked to fit.
- **New expressions:** deadpan, smug, mean, terror, panic, angry, suspicious, sad, tired, asleep, wink (classic shows its nearest).
- **New hand poses:** think, pockets, hug, head, slump; beat field `crouch` 0-1 (0.4 slumped, 1 ducking), both looks.

## Holding a phone — `characters/people.ts`
`prop: "phone"` (black) or `"phone_red"`: the screen-right hand holds the handset at the ear; moves with the head.

## Gadgets — `characters/labels.ts`
`fxPhone` (300×500 smartphone), `fxRadio` (500×360 old valve radio). First used: no-ww2.

## Things that happen: `environments/impact.ts`
Push into any shot's Stage; seconds of the film; all shown in `look-lab`. `boom` (flash, fireball, smoke, debris, ring; pair with `withShake`,
a reaction 2-4 frames later and a boom sound), `debris`, `shockRing`, `smoke` (steady), `fire`, `soundRings`, `dustKick` (landing, hard stop).

## Light, mood, weather: `src/engine/atmos.ts` (SceneDef `atmosOf`, per shot)
`{ shadows, sun, mood, weather, strength, wind, ground, snowCover, lightning }`. mood: day dawn golden dusk night overcast storm; weather: rain
snow fog leaves dust embers. It lies over ANY set; without `atmosOf` a video renders exactly as before. `sunBehind(cam, az, el)` puts
the sun past the hero so the shadow runs toward the lens. A wall behind the cast blocks that sun: come from the open side.

## Icons / effect cards
- `people.ts`: `fxNote`, `fxBurst`, `fxSplash`, `fxPuff`, `fxStars`, `fxCreak`, `fxRing`, `fxSign`, `fxCloud`, `fxShadow`,
  `fxContact`, `fxPlank`, `fxDrum`, `fxBlob`
- `animals.ts`: `fxTick` (green check), `fxLetter`, `fxTally` (tally card), `fxDust`, `fxDirt`, `fxSpeed` (speed lines)

## Environments / sets
| Set | Where | Contents |
|---|---|---|
| Wheat farm, outback | `environments/farm/paint.ts` + `videos/2026-12-14_emu-war/scene/world.ts` | wheat rows (eatable), fence + wires, red dirt road, scrub, gum trees, homestead + windpump + tank, army camp + tent, army truck, fire engine, Lewis guns |
| Rooms (sets) | `videos/2026-12-18_hear-thoughts/scene/world.ts` | open-front `room()` helper; bedroom, bus, office, dining room, restaurant, street (move to environments/ on reuse) |
| Field, parking lot, office+skylight | `videos/2026-12-19_photosynthesis/scene/world.ts` | grass + tree line, 3-space lot with cars + unfurling sheet, desk office with sun beam, lawnmower, grey clouds |
| Squash arena, country box, real 1 km box + toy town, Earth, armrest seats | `videos/2026-12-20_everyone-in-a-box/scene/world.ts` | `frame()` (box edges with fixed bar thickness: resize without fattening), cardboard giant box, crowd-textured cube with growing dimension bars, painted Earth globe + atmosphere + stars, two-seat bench with armrest |
| **World map** | `environments/worldmap/map.ts` + `countries.ts` (generated by `tools/geo/make_map.py` from Natural Earth, public domain) | `WorldMap(origin, {S, depth})`: every country an extruded tile (`tiles[k].set(color, lift, scale, dx, dz)`), painted ocean, `at(lon, lat)`, `wall(line)` / `ring()` for border walls & fences, `Flagpole` (waving flag), `paintMap()` / `fxAtlas()` for a flat 2D map. Extra regions: DEU_W, DEU_E, KORU, GERU, GERX, POL38; `BORDERS.DEU` / `BORDERS.KOR` lines. Mercator. |
| Tech props | `environments/props/tech.ts` | `jet()`, `computer()` (valve cabinets + tape drive), `rocket()` (Moon rocket), `moon(r)` |
| Globe (real map) | `environments/worldmap/globe.ts` | `globeTexture()` paints the Natural Earth countries on an equirectangular texture; `globe(r)` mesh with lon 0 facing +z (santa-one-night adds a half-sphere night shell that sweeps round) |
| Cosy interiors + light | `environments/cosy.ts` | materials `wallpaper()`, `wood()`, `rug()`, `tbox()`; light `hdr()` (blooms), `glow()` sprite, `pool()` on floors, `Lights` (coloured bulbs, `.string()`, `.twinkle(t)`); things `fancyTree()`, `present()`, `fireplace()` (returns the fire update), `nightWindow()` |
| Winter / Christmas | `environments/props/winter.ts` | `snowHouse()` (snowy roof + chimney, returns the chimney top), `HouseCrowd` (instanced houses for hundreds of pop-ins), `snowPine()`, `xmasTree()` (baubles + twinkle lights + star) |
| Rooms | `environments/rooms.ts` | `room()` open-front room, `bx()` box helper (living room + classroom in no-ww2) |
| Lift hall 1999, viewing room, scan room, 24-doctor risers, shop sign that changes its name | `videos/2026-12-27_invisible-gorilla/scene/world.ts` | small sets built with `shell()` (wallpaper + floor + trim), `poster()`, `signTex()` |
| Project room with blackboard (numbers switch on the word), pinball arcade (neon, glowing table), night bedroom (bed, lamp, snowy window) | `videos/2027-01-01_eleven-days-awake/scene/world.ts` | `den()`, `arcade()`, `bedroom()`, each (root, origin), plus `panel()` for unlit painted boards; its cast.ts has `fxLog` (clipboard, lines fill up) and `fxClock` (LED alarm clock). Move to environments/ on reuse |
| **Shopping street** | `environments/street.ts` | `street(root, { clear })`: 6 shop fronts, pavement, road, houses across, trees, lamps, bench, hydrant, letter box; `night(true)` lights lamps and windows. Cast at z -2.2 .. 0.8; camera az 0.5 .. 1.0 looks down the street. First used: template, look-lab |
| **Time city** | `environments/timecity.ts` (origins: `timeplaces.ts`) | `timeCity(root)`: shopping street with park bench + lamp, burger stall, warning poster, siren light (`siren(r, b)`); nursery with cot; hallway with red door; Time Bank front with a vault door that opens (`vault(0..1)`) |
| Generic | `src/engine/build.ts` | `house()`, `addVeg()` trees/bushes (round, fat, tall, cone, bush, hedge), boxes, `Batch` |

When a second video reuses a set from a video's `world.ts`, move that part into `environments/<name>/`.

## Sounds — synthesized in Python (numpy/scipy), no licences needed
- `tools/audio/sfx_gen.py` (generic): creak, clink, rattle, boot, whoosh, wood crack, splash, water, voices (oof, whoa,
  babble, hurrah), applause, birds, crickets, breeze, flag, hammer, steps …
- `tools/audio/master.py`: `finish(..., drops, lifts)` = the final mix of every new video; `at(words, "click")` finds the second a word is spoken
- `tools/audio/instruments.py` (music instruments) · `tools/audio/dsp.py` (filters, loudness, reverb)
- `sounds/dino_gen.py`: T-Rex roar, asteroid fly-by, impact boom, rumble bed, magic poof, squeak, glass tap
- `sounds/time_gen.py`: watch beep, flat-line alarm, tick, shimmer (flowing time), heartbeat, snore, siren, cloth tear, vault slam, watch dropping on stone
- `sounds/phone_gen.py`: old twin-bell phone ring (+ ring pattern), rotary dial clicks, handset pick-up, rubber stamp, alarm buzzer, radar ping
- `sounds/xmas_gen.py`: sleigh bells (continuous), jingle shake, boing (spring), sizzle (fire/heat), eyelid blink, sonic boom
- `sounds/emu_gen.py`: Lewis gun, dirt hit, truck engine, brake, fire bell, pigeon coo/flap, emu step/boom/grunt, chew,
  wheat rustle, post fall, wire twang, rabbit hop, tick pop, paper, pencil, tally, heel click, ratchet, tank clank

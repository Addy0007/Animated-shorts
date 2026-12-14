# The Army That Lost to Birds - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,120,000 samples = 65.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-15.0 LUFS**, true peak **-2.3 dBTP**, LRA 1.4 LU, max momentary -12.0 LUFS, max short-term -13.9 LUFS
- Stems: voice -15.4 LUFS, music -26.0 LUFS, sfx -32.4 LUFS (voice gain -1.77 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.2 dBTP): max gain reduction -0.00 dB, active (>0.1 dB) on 0.00 % of samples, >0.5 dB on 0.00 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -15.0 LUFS
    Threshold: -25.0 LUFS
  Loudness range:
    LRA:         1.4 LU
    Threshold: -35.0 LUFS
    LRA low:   -15.6 LUFS
    LRA high:  -14.3 LUFS
  True peak:
    Peak:       -2.3 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook (1) | 0.00-4.63 | -15.2 | -24.2 | -42.1 | -24.4 | 9.1 | 8.7 | 7.1 |
| farm (2) | 4.63-9.60 | -15.4 | -26.7 | -42.6 | -26.6 | 11.2 | 11.0 | 7.6 |
| herd (3-4) | 9.60-16.63 | -15.4 | -26.3 | -33.6 | -25.6 | 10.1 | 10.4 | 6.7 |
| plea (5-6) | 16.63-22.67 | -15.2 | -25.6 | -36.0 | -25.3 | 10.1 | 10.4 | 6.7 |
| army (7) | 22.67-26.37 | -15.0 | -24.5 | -37.8 | -24.3 | 9.2 | 9.7 | 4.7 |
| fire (8) | 26.37-31.77 | -14.9 | -25.8 | -24.6 | -24.0 | 9.1 | 9.3 | 5.3 |
| lookout (9) | 31.77-35.73 | -15.5 | -27.2 | -39.8 | -26.9 | 11.4 | 11.2 | 9.4 |
| track (10) | 35.73-38.00 | -15.5 | -27.5 | -27.0 | -24.3 | 8.8 | 8.9 | 7.4 |
| truck (11-12) | 38.00-43.73 | -15.6 | -25.5 | -31.6 | -24.6 | 9.0 | 8.9 | 6.5 |
| analogy (13) | 43.73-47.67 | -15.5 | -26.5 | -32.3 | -25.5 | 10.0 | 10.3 | 8.3 |
| tanks (14) | 47.67-52.27 | -15.0 | -27.5 | -31.7 | -26.4 | 11.3 | 12.2 | 6.8 |
| home (15) | 52.27-54.53 | -15.6 | -26.6 | -34.9 | -26.0 | 10.4 | 9.7 | 6.5 |
| tally (16) | 54.53-60.07 | -15.5 | -27.0 | -39.7 | -26.8 | 11.3 | 11.4 | 9.2 |
| birds (17) | 60.07-65.00 | -15.1 | -24.6 | -39.7 | -24.5 | 9.4 | 10.4 | 5.8 |

## Music map (original comic march, G major, 120 bpm)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -9.0, story -11.0, plea -12.0, army -9.5, chase -10.0, lookout -11.5, track -12.0, truck -10.0, analogy -11.0, tanks -12.5, home -11.0, tally -11.5, field -11.5, finale -9.5. Applied section gains (dB): hook -3.2, story -0.1, plea -4.8, army -3.9, chase -4.7, lookout -5.1, track -2.9, truck -4.7, analogy -1.3, tanks -3.7, home -2.9, tally -0.2, field -4.0, finale -3.8, dropout -3.9.

Rides (music only, dB): 33.25-33.80 s -2.0, 59.00-60.10 s -2.0 - so quiet sentence-final words stay on top.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: theme bars 1-2 tutti (fife + horn lead, tuba, after-beats, snare, cymbal) |
| 4.36 | 131 | brass 'wah-wah-waah' sagging down a semitone right after 'And lost.', cut by the white flash at 4.63 |
| 4.75 | 142 | story: theme bars 1-6, glock over pizzicato bass; light snare from the herd arriving |
| 13.47 | 404 | timpani + soft cymbal as the first fence post hits the ground |
| 16.75 | 502 | plea: soft pad Em - C - D, vibes rising under 'begged the defence minister' |
| 19.63 | 589 | triangle ting with the tick on 'agreed', march begins 19.75 (theme bars 1-4, fife + brass + snare) |
| 26.75 | 802 | snare roll crescendo 26.75-27.36 - DEAD STOP on 'opened fire' (27.43): the guns take over |
| 28.75 | 862 | galop: theme bars 5-7 in double time (fife up an octave, bouncing tuba, driving snare) as the emus scatter |
| 31.85 | 956 | lookout: sneaky staccato pizzicato in E minor; two vibes notes as the lookout turns on 'watching' |
| 35.75 | 1072 | tracking: bouncing tuba Em-B7 + snare drive under the swinging gun |
| 38.00 | 1140 | truck galop: theme bars 1-4 double time, fife + horns, bouncing tuba |
| 42.50 | 1275 | brass chord slides down (a deflating fall) on 'faster' as the emus overtake; tuba sags under it |
| 43.80 | 1314 | analogy: music-box theme bars 1-2 over soft pizzicato (golden light) |
| 47.75 | 1432 | deadpan: low Em drone under the major's report and the emu walking through the bullets |
| 52.30 | 1569 | timpani roll 50.6-51.7 then brass stab + timpani + cymbal right after 'tanks.' (ends 52.28) |
| 52.60 | 1578 | going home: a slow sad soft-brass line B-A-G-F# over Em - B7 |
| 54.95 | 1648 | tally: glock plinks scurrying up with the tally marks (bragging) |
| 56.60 | 1698 | field: sly walking pizzicato + vibes; snare pickup roll 60.1-61.05 |
| 61.10 | 1833 | finale: theme bars 7-8 tutti under 'who won the Emu War' |
| 64.10 | 1923 | final G chord + cymbal right after 'birds.' (64.0); rings out, fades to silence at 65.0 |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -15.4 LUFS integrated). Distant sources also get a low-pass and more reverb.

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_day (bed, integrated) | outback day air: dry breeze, far birds, insect hum (shots 1-12) | -30 | -30.0 | -45.4 | +0.00 |
| 2 | 2.900 | 87.0 | chew_hook | the hook emu crunching its wheat stalk (3 bites/s) | -18 | -24.0 | -39.4 | +0.00 |
| 3 | 4.633 | 139.0 | flash | white flash cut: whoosh into a soft low thump | -8 | -14.0 | -29.4 | +0.00 |
| 4 | 4.633 | 139.0 | windpump | far windpump turning, a squeak per turn (shot 2) | -24 | -30.0 | -45.4 | +0.40 |
| 5 | 9.600 | 288.0 | herd_steps | about 90 emus walking over the hard ground: a soft patter of big feet | -15 | -21.0 | -36.4 | +0.00 |
| 6 | 11.533 | 346.0 | wheat_rustle | emus pushing into the wheat | -20 | -26.0 | -41.4 | +0.00 |
| 7 | 12.233 | 367.0 | peck | the big peck on 'ate it': a beakful of wheat crunched | -11 | -17.0 | -32.4 | +0.00 |
| 8 | 12.500 | 375.0 | fence_steps | four emus stepping up to the fence | -16 | -22.0 | -37.4 | +0.00 |
| 9 | 13.470 | 404.1 | post_fall1 | gap post 1 creaks over and hits the ground ('fences') | -6 | -12.0 | -27.4 | -0.30 |
| 10 | 13.490 | 404.7 | wire1 | slack wire springs as post 1 falls | -13 | -19.0 | -34.4 | -0.30 |
| 11 | 13.650 | 409.5 | post_fall2 | gap post 2 creaks over and hits the ground ('fences') | -8 | -14.0 | -29.4 | +0.00 |
| 12 | 13.670 | 410.1 | wire2 | slack wire springs as post 2 falls | -14 | -20.0 | -35.4 | +0.00 |
| 13 | 13.830 | 414.9 | post_fall3 | gap post 3 creaks over and hits the ground ('fences') | -10 | -16.0 | -31.4 | +0.30 |
| 14 | 13.850 | 415.5 | wire3 | slack wire springs as post 3 falls | -15 | -21.0 | -36.4 | +0.30 |
| 15 | 14.550 | 436.5 | rabbit_hops | seven rabbits hopping through the gap toward the lens | -19 | -25.0 | -40.4 | +0.00 |
| 16 | 18.167 | 545.0 | letter | the letter flutters off to the minister | -16 | -22.0 | -37.4 | +0.00 |
| 17 | 19.633 | 589.0 | tick | the tick pops in on 'agreed' | -8 | -14.0 | -29.4 | +0.20 |
| 18 | 20.667 | 620.0 | truck_arrive | the army truck rumbles in along the road and stops (engine idles on) | -12 | -18.0 | -33.4 | +0.00 |
| 19 | 21.900 | 657.0 | brakes | brake squeak as it stops | -18 | -24.0 | -39.4 | -0.20 |
| 20 | 23.533 | 706.0 | salute | the major's heels click for the salute | -13 | -19.0 | -34.4 | -0.20 |
| 21 | 27.430 | 822.9 | lewis_A | Lewis gun A: 1.2 s burst (~9 rounds/s) on 'opened fire' | -2 | -8.0 | -23.4 | +0.00 |
| 22 | 27.430 | 822.9 | lewis_B | Lewis gun B, a frame behind | -4 | -10.0 | -25.4 | +0.00 |
| 23 | 27.500 | 825.0 | dirt_fire | rounds kicking dirt among the emus out in the wheat | -17 | -23.0 | -38.4 | +0.00 |
| 24 | 27.730 | 831.9 | scatter_run | dozens of emus sprinting off in every direction: drumming feet thinning out | -13 | -19.0 | -34.4 | +0.00 |
| 25 | 27.730 | 831.9 | startle | the emus ahead grunt and bolt | -16 | -22.0 | -37.9 | +0.00 |
| 26 | 31.967 | 959.0 | chew_flock | the rest of the group keep eating | -22 | -28.0 | -43.4 | +0.00 |
| 27 | 32.000 | 960.0 | boom_far | an emu drumming somewhere in the flock (a real emu call: low booming) | -18 | -24.0 | -39.4 | -0.50 |
| 28 | 33.667 | 1010.0 | boom_lookout | the lookout's own low boom as it turns to watch us | -15 | -21.0 | -36.4 | -0.15 |
| 29 | 35.733 | 1072.0 | dirt_track | every round kicks dirt where the emu just was | -14 | -20.0 | -40.3 | +0.00 |
| 30 | 35.733 | 1072.0 | lewis_track | the gun swings after the zig-zagging emu, 8 rounds/s, ratchet of the traverse | -5 | -11.0 | -26.4 | +0.00 |
| 31 | 38.000 | 1140.0 | truck_run | the truck flat out on the road: engine, rattling body and gun mount | -11 | -17.0 | -32.4 | +0.00 |
| 32 | 41.467 | 1244.0 | overtake_feet | six emus come up from behind and overtake: thundering feet left to right | -12 | -18.0 | -33.4 | +0.00 |
| 33 | 42.467 | 1274.0 | pass1 | air of an emu shooting past | -17 | -23.0 | -38.4 | +0.30 |
| 34 | 42.917 | 1287.5 | pass2 | air of an emu shooting past | -17 | -23.0 | -38.4 | +0.30 |
| 35 | 43.367 | 1301.0 | pass3 | air of an emu shooting past | -17 | -23.0 | -38.4 | +0.30 |
| 36 | 43.733 | 1312.0 | amb_golden (bed, integrated) | golden hour: soft breeze, crickets (shot 13) | -31 | -31.0 | -46.4 | +0.00 |
| 37 | 43.733 | 1312.0 | fire_engine | a fire engine crawling after the pigeons | -17 | -23.0 | -38.4 | +0.00 |
| 38 | 43.733 | 1312.0 | pigeons | every pigeon flutters round on its own beat; a few coo | -16 | -22.0 | -37.4 | +0.00 |
| 39 | 43.933 | 1318.0 | bell | its brass bell clanging | -12 | -18.0 | -33.4 | +0.00 |
| 40 | 47.667 | 1430.0 | amb_day (bed, integrated) | day air (shot 14) | -30 | -30.0 | -45.4 | +0.00 |
| 41 | 47.867 | 1436.0 | pencil | the major scribbling his report | -15 | -21.0 | -36.4 | +0.00 |
| 42 | 48.900 | 1467.0 | dirt_hero | dirt kicking up all round the walking emu | -13 | -19.0 | -34.4 | +0.00 |
| 43 | 48.900 | 1467.0 | hero_steps | the emu's calm steps toward the lens | -17 | -23.0 | -38.4 | +0.00 |
| 44 | 48.900 | 1467.0 | lewis_far | guns firing from off screen | -11 | -17.0 | -32.4 | +0.00 |
| 45 | 52.267 | 1568.0 | amb_golden (bed, integrated) | golden hour (shot 15) | -31 | -31.0 | -46.4 | +0.00 |
| 46 | 52.267 | 1568.0 | truck_home | the truck drives off home, receding | -18 | -24.0 | -39.4 | +0.00 |
| 47 | 52.300 | 1569.0 | tank | a low armoured clang right after 'tanks' | -7 | -13.0 | -28.4 | +0.00 |
| 48 | 54.533 | 1636.0 | amb_day (bed, integrated) | day air (shots 16-17) | -30 | -30.0 | -45.4 | +0.00 |
| 49 | 54.933 | 1648.0 | tally | the major's pencil racing through the tally marks | -15 | -21.0 | -36.4 | +0.00 |
| 50 | 56.533 | 1696.0 | field_flock | a field full of emus: chewing everywhere, two far booms | -19 | -25.0 | -40.4 | +0.00 |
| 51 | 60.067 | 1802.0 | chew_final | the hat-wearing emu chewing | -19 | -25.0 | -40.4 | +0.00 |
| 52 | 64.120 | 1923.6 | boom_final | a satisfied emu boom after 'birds' | -14 | -20.0 | -35.4 | +0.00 |

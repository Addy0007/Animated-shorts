# Build log: no-ww2
- Voice: Kokoro adam, 55.5 s (92 words); captions show "II" and "70". Video 57.2 s (1716 f), 12 shots.
- New library: toy 3D world map (environments/worldmap/, data from tools/geo/make_map.py + Natural Earth 50m, shapely in .venv),
  waving Flagpole, flags.ts (11 flags), tech props (jet, valve computer, Moon rocket, Moon), rooms.ts (room() moved from
  hear-thoughts), GRANDMA / GRANDPA / elder(v) / STUDENT, fxPhone / fxRadio, fxAtlas.
- Shots: 1 Europe from high, "WW II 1939-1945" tag stamped with a cross · 2 survivors pop up across Europe, French flag, "≈ ALL OF FRANCE" ·
  3 crane-up while tiles ripple from central Europe · 4 West/East halves + wall, merge on "one piece", German flag, wall falls ·
  5 Korea halves + DMZ fence merge, N/S flags -> unification flag · 6 Poland lifts, slides east and becomes POL38, Germany fills GERX ·
  7 UK red + Union Jack, whip-pan to India, glide to Africa (red flip wave by distance, flags) · 8 UN flag in New York crossed and sunk,
  iron curtain rises + USA / USSR flags, crossed "COLD WAR", curtain falls · 9 field: fast-forward, jet fly-by, computer, rocket ·
  10 lift-off toward the Moon, "MOON: 1969" crossed on "slip", sputter + sag, "MAYBE 2000s?" · 11 living room: grandparents pop in,
  phone poofs into a radio · 12 classroom: atlas of the other world, kid's "?!", push into the wall map (loops to shot 1).
- Map state per tile lives in scene/mapstate.ts (colour, lift, scale, slide); the merged tiles (DEU, KORU, GERU) swap in after each
  merge so no inner border line is left.
- Gotcha: a 9:16 frame is only ~23° wide: at 30 m distance that is 12 m, so sets must be stacked vertically / kept tight.
- Gotcha: map tiles that overlap (POL38 over LTU/BLR/UKR, GERX over Kaliningrad) sit 0.06 m higher to avoid z-fighting.

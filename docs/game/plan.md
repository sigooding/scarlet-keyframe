# The game: plan and decisions

**After the Last Train** (working title): a third-person story game set in the film's 3D Kanda, loosely based on Nobody's Witness. One player, on PC.
The plan as a page, with the map, the missions and the budget: `docs/game/plan-page/` (the user's private copy: https://claude.ai/artifact/2RAu9hxXZjYURUwLSZt4nE). The game itself: `game/`, and as a page: https://claude.ai/artifact/UNBPt4wqHJ2oJdcRDwF7PP (private to the user).

## Decided by the user (2 Jan 2027)
- Stage one, the walk around Kanda in the browser, is a yes. Built the same day.
- Mara can live, only in the game. The film stays as it is.
- The songs are theirs, so the game can use them.
- Their PC has an RTX 3080 with 10 GB. Still to ask, before stage four: how much memory (Unreal's makers recommend 32 GB).
- They have 27,000 ElevenLabs credits (their figure; the balance can't be read). Stage one spends none.
- Stage two, mission one, is a yes, for about 2,325 credits. "I can add credits later if need more": still say so before going over.
- Missions needn't follow the film exactly: "dosen't have to be exactly the same as the film if its easier to create missions that way".
- Their notes on the walk: they didn't like Jack's running sound (rebuilt from the crisp walking steps) and the rain was a bit too loud (5 dB lower).

## The idea
In the film Jack tells the wrong man (Ishida) and Mara dies. In the game you decide who hears what. The goal: both sisters on Kaneko's stools, alive.
You play Mara (hides and watches), Vera (asks and follows) and Jack (looks and takes the punches).
Five rules: **Who knows** (secrets are cards; people pass them on), **Look, then draw** (Mara draws only what you made her look at), **Cover** (rain and trains hide footsteps), **Favours** (each one opens a door in the Hive on the night of the raid), **No gun**.
Ten chapters and five endings are on the page.

## Stages
1. Walk around Kanda, in the browser. No credits.
2. Mission one in grey (scenes 1 and 2), 2,325 credits. The user decides: is it tense?
3. "Who knows" over three nights, plus three favours. Do the choices matter?
4. Mission one in Unreal on their PC. Does it look like the film?
5. The rest, a chapter at a time.

Credits, adding up to 27,000: 25 lines + 15 sounds 2,325; 95 lines 5,700; 45 sounds 2,475; 40 surface pictures 3,920; 14 character sheets 2,856; a 90 s chase tune 2,475; kept back 7,249. No video. Prices from `estimate_only`: a sound 55, music 27.5 a second, a picture 98, a character sheet 204, speech about 1 a letter.

## What the tests of the map found (1 Jan 2027)
- `world.html` loads 12,807 meshes, 415,612 triangles, 25 places, about 216 by 216 m.
- `game/tools/unreal/`: `export-glb.cjs` saves it as a valid 30 MB GLB; `merge-glb.mjs` turns 10,075 solid pieces into 289 (20 MB, no errors); `walk-test.cjs` floods it at body height.
- Every street joins up. 8 places are upstairs with no stairs; 6 at street level are shut (hotel, Okada's bar, police reception, service room, breakfast counter, Kaneko's new counter); the rest can be walked into. The longest walk between story places is about 229 m.
- Not tried yet: opening it in Unreal.

## Tools, with their terms (read at the source unless marked)
three.js, three-mesh-bvh, recast-navigation-js, glTF-Transform, ink, TRELLIS.2 (needs Linux and a 24 GB card), PLATEAU SDK for Unreal: MIT. MakeHuman's people: CC0. Carnegie Mellon's motion recordings: free for use in research and commercial projects worldwide, with their credit line (`game/README.md`).
Stage one uses only the last two: it draws the city and stops you at the walls with its own small code, so it loads 9 MB and no library.
From search results, so check before selling: Unreal 5.9 (free until a product has earned $1 million, then 5%), MetaHuman (included), PLATEAU city data (CC BY 4.0), Poly Haven, ambientCG, Kenney, Quaternius (CC0).
Left out: Hunyuan3D 2.1, whose licence excludes the EU, the UK and South Korea.
NVIDIA's SimReady assets and Omniverse downloadable packs (the user asked, 2 Jan 2027): of no use to stage one. Maybe props for stage four in Unreal, after reading their licence. Don't download them yet.

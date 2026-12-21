# Vera's character sheet in the wine-red dress (Nano Banana 3, 21 Dec 2026)

The user, 21 Dec 2026, after the 45 s run take had already started on the six boards:
- "actually create a character ref first - isnt that in the wan skill?" and "use nano banana 3 if so";
- "use the getting ready with lipstick on and the room pics they are better look of her";
- "make her have lipstick on" "in the character sheet";
- "make sure cinematic is in the happywan prompt".

It is in the skills: Route 2 gives the model each character's cast picture on plain grey (`happywan-video`), and
HappyWan's own prompt guide (`happywan-pe-en`) asks for a clear face photo for close-ups plus front, profile and back
views on a plain background when a shot turns or follows someone from behind. The cast README listed the wine-red dress
as a missing look.

## Result

- `public/film/img/cast/nw_vera/dress-sheet.jpg` (3200×1800, from the 5440×3060 master): a head-and-shoulders close-up
  (left third), then full length from the front, her right side (facing the right edge) and the back, on plain mid-grey.
- `public/film/img/cast/nw_vera/dress-head.jpg`: the close-up panel cut out (1065×1800), for close-ups.
- Indexed in `public/film/img/cast/README.md` and `index.json`.
- On the ElevenLabs flow `cB26AsKFjJ0Yo9lHXAdc` (the run's flow): the generated image node `3Pvk1F29r2sQ7ue4i7az`
  (generation `YWW5wifUnlvdBXhatfdT`), so it can be wired straight into a HappyWan node there.
- **Price:** 1,374 credits (4K, thinking level high).

What to know when using it:
- The face, hair, lipstick, dress colour and cowl neck match the s65 pictures well.
- The straps came out thinner than in s65 (277 shows straps about 2 cm wide); the bag is dark brown leather rather than
  black; the heels are glossy dark red pumps with a medium-high heel rather than thin stilettos. Say the shoes in words
  ("dark red patent stiletto heels") when a shot shows them, and wire b11's heels board too.
- She is dry and neat here. A take in the rain says how wet she gets in words.

## Sources (wired in this order, as the prompt's references 1 to 4)

1. `public/film/img/s65/489-out-of-practice.jpg` (flow node `vpVoYPdYSc4zKXNrAhH9`): her face in the mirror, putting on
   the lipstick; the back of the dress.
2. `public/film/img/s65/duplicate-1076-dress-ready.png` (`PsxeD9opjMUBJLIsJr2e`): in the dress in her room, facing us.
3. `public/film/img/s65/277-borrowing-it.jpg` (`4KR7zNuOqt567sVfYc7E`): full length in the dress, the bag on her right
   shoulder.
4. `public/film/img/vera_run_new/73-07-heels-on-wet-pavement.jpg` (b11, `LdrI0f751jhSJ84ApIcD`): the shoes.

Attached from `raw.githubusercontent.com/sigooding/scarlet-keyframe/1a74c65cb73e2ffbb870257aee9edee96b7c7034/...`.

## Prompt (`gemini-nano-banana-3`, `{"aspect_ratio":"16:9","resolution":"4K","thinking_level":"high"}`)

```text
A character reference sheet of one woman, Vera, for a feature film. Photorealistic studio photographs on one sheet, 16:9.

Who she is: reference 1 (she is putting on lipstick at a mirror; her face is seen in the mirror) and reference 2 (standing
in her room in the dress, facing us) give her exactly: her face, her age, her light eyes, her blonde shoulder-length hair
with a soft side-swept fringe, her skin. Reference 3 gives her full-length figure in the dress and the small bag on her
right shoulder. Reference 4 gives her shoes only.

Her look, identical in every view: the wine-red silk slip dress from references 1 to 3, with its draped cowl neckline,
straps, fitted waist and a skirt falling to mid-calf, exactly that colour and sheen. She has lipstick on: deep wine-red
lipstick, freshly applied, exactly as she is putting on in reference 1, with light evening make-up (mascara, a little
eyeliner). Her hair is dry and neat. Dark red patent stiletto heels as in reference 4. A small dark leather bag on a thin
strap over her right shoulder, resting at her right hip. Bare arms, hands empty, nothing in them.

Layout, four panels side by side on one plain mid-grey studio background, the same woman in all four, soft even studio
light:
1. Left, the largest panel, filling the left third: head and shoulders, close, facing the camera, a calm, slightly
guarded expression, lips closed so the lipstick shows clearly.
2. Full length, head to shoes, standing facing the camera, arms relaxed and slightly away from her body, feet on the
floor, room above her head and below her shoes.
3. Full length, the same pose turned so her right side is to the camera: a clean profile, facing the right edge of the
sheet.
4. Full length from behind: the back of her hair, the straps and back of the dress, the bag strap over her right
shoulder, the heels.

The three full-length views are at the same scale and height. No text, no labels, no numbers, no borders or frames, no
props, no furniture. Clean image: no film grain, no colour grade, no vignette.
```

## How a take names it (the `happywan-pe-en` way: bind the views to one person)

`[dress-sheet] is Vera, a character sheet: on the left a close-up of her face, then the same woman full length from the
front, from her right side and from behind. All four show one woman. Use it for her face, her lipstick, her hair, the
wine-red silk slip dress, the bag on her right shoulder and her heels, never for its plain grey studio background.`
`[dress-head] is a clear close-up of the same woman's face, with her wine-red lipstick: use it for every close shot of her
face.`

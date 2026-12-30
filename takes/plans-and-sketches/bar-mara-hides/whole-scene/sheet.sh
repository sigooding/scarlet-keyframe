#!/bin/sh
# Draws the whole-scene sheet, whole-scene/sheet.jpg. Run from the repository's root; views.py draws its pictures first.
T=takes/plans-and-sketches/bar-mara-hides; D=$T/whole-scene; S=/film/img/sets/small-bar-night; C=/film/img/cast
npx vite-node scripts/festival/take-sheet.ts $D/sheet.jpg nw_b49 nw_b53~fc0 nw_b53~fc1 nw_b55 nw_b57 nw_b59 nw_b60 nw_b61 nw_b63 nw_b66 nw_b67 --context 0 --title "The bar, the whole scene again in one take (39 s)" \
 --plan "One HappyWan take at 480p, 39 s, about 11,820 credits. Eleven shots with hard cuts at 4.8, 6.5, 8.3, 11.8, 13.6, 17.8, 22, 25, 28.4 and 31 s." \
 --plan "New: a crane move down to the reporter at the start, and one up from Mara over the empty bar at the end." \
 --plan "\"They're here.\" is now said with both of them in the picture, he left, she right. She runs left, behind his back, to the open end of the counter." \
 --plan "Coloured pictures are from the two earlier takes: those shots came out right, so the new take repeats them. The grey ones are the 3D set." \
 --plan "The film's own voices, shots, laugh and song stay. In the take: no music, no gun in the picture, nobody hurt in the picture." \
 --shot "nw_b49::$D/view-01.jpg::He waits (crane down)::1 (4.8 s): the camera starts under the ceiling, looks along the empty stools and sinks down to him. Beer, notebook, a look at his watch; crates clatter in the back. Behind him we see the way behind the counter." \
 --shot "nw_b53::$D/view-02.jpg::Mara bursts in::2 (1.7 s): the street door flies open and she runs in out of the rain, the key in her fist." \
 --shot "nw_b53~fc1::$D/view-03.jpg::\"Miss Voss?\"::3 (1.8 s): he turns on the last stool and knows her." \
 --shot "nw_b55::$D/view-04.jpg::\"Are you okay? Where's Sakai?\"::4 (3.5 s): both of them in front of the wet windows. She has no breath to answer. Headlights slide over the glass and she turns to them." \
 --shot "nw_b57::$D/view-05.jpg::The car is back::5 (1.8 s): through the window: the black car she is running from stops right outside." \
 --shot "nw_b59::$D/view-06.jpg::\"They're here.\"::6 (4.2 s): she turns back to him and says it. A car door slams; she runs left behind his back and is gone. He doesn't get up. He looks to the street door, his hand on the notebook." \
 --shot "nw_b60::$D/view-07.jpg::Behind the counter::7 (4.2 s): she comes round the far end, runs down the passage and drops down by the crates. The street door opens: she freezes. He sits on, beyond the counter." \
 --shot "nw_b61::$D/view-08.jpg::The two men, from the floor::8 (3 s): his legs on the stool, not moving. Two men in masks and long raincoats walk up to him and stop." \
 --shot "nw_b63::$D/view-09.jpg::Two shots::9 (3.4 s): only her face in the dark. Two shots on the other side. She presses her hand over her mouth." \
 --shot "nw_b66::$D/view-10.jpg::Her clip::10 (2.6 s): the red bird falls out of her wet hair onto the wet floor and slides to the shelf, where Okada finds it later. \"Second position done.\" is heard over it." \
 --shot "nw_b67::$D/view-11.jpg::The empty bar (crane up)::11 (8 s): steps come up to the counter, a shadow over the bottles, the word in the earpiece, and he goes. The camera rises from her over the counter: his beer, his glasses, the stool empty, the notebook gone. The television laughs. Then the title." \
 --alt-ref "$S/in.jpg::The bar, looking in" --alt-ref "$S/out.jpg::Looking out at the street door" --alt-ref "$S/behind-counter.jpg::Behind the counter" \
 --alt-ref "$C/nw_mara/coat-head.jpg::Mara, as in scene 1" --alt-ref "$C/nw_journalist/bar-head.jpg::The journalist" --alt-ref "$C/nw_masked_men/costume-sheet.jpg::The two men" --alt-ref "/film/img/props/red-bird-clip.jpg::Her clip" --alt-ref "/film/img/props/black-saloon.jpg::The men's car"

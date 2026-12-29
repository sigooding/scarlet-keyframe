#!/bin/sh
# Draws the bar's shot sheet, sheet.jpg. Run from the repository's root; sheet-views.py draws its pictures first.
D=takes/plans-and-sketches/bar-mara-hides; S=/film/img/sets/small-bar-night; C=/film/img/cast
npx vite-node scripts/festival/take-sheet.ts $D/sheet.jpg nw_b53 nw_b55 nw_b57 nw_b60 nw_b61 --context 0 --title "Mara in the bar (19 s)" \
 --plan "Nothing is made yet and nothing is spent. One take, about 11,513 credits, seven shots with hard cuts at 1.7, 3.8, 7.7, 10.5, 12.2 and 15.4 s." \
 --plan "Why all of it: today she runs in from another street in a denim jacket and hides by the street door. Here she keeps scene 1's navy coat, jeans and white shoes, and hides by the crates, where Okada finds her clip." \
 --plan "The cheaper way: only shots 4, 5 and 6 (8 s, about 4,848 credits), with the denim jacket kept. The clips of 2:12 and 2:15 and the still of 2:28 then stay as they are." \
 --plan "The two shots are only heard: no gun is seen and nobody is seen hurt. No music in the take. Every line and sound of the film stays." \
 --plan "The two pairs of shoes (2:23) stay between shots 5 and 6. Her hand by the crates (2:32) follows shot 7, its blue sleeve darkened by hand." \
 --shot "nw_b53::$D/views-1-2.jpg::She bursts in, he knows her::1 (1.7 s): looking out at the street door. It flies open, and she runs in out of the rain towards us, the key in her fist. 2 (2.1 s): the journalist turns on the last stool: \"Miss Voss?\"" \
 --shot "nw_b55::$D/view-3.jpg::\"Are you okay? Where's Sakai?\"::3 (3.9 s): both of them. He sits on the left at the counter, she stands on the right, out of breath, and does not answer. Behind them the way to the crates." \
 --shot "nw_b57::$D/views-4-5.jpg::The door opens behind her::4 (2.8 s): her face, close and sharp. Far behind her the door starts to open. She drops out of the picture before anyone can see her, and only then two dark figures step in: \"Shitsurei shimasu.\" 5 (1.7 s): behind the counter, low: she folds herself into the gap by the crates." \
 --shot "nw_b60::$D/view-6.jpg::On the floor at the end of the counter::6 (3.2 s): from down there, along the aisle: his legs on the stool, not moving, and two men in black masks and long raincoats walking up to him. Their hands stay low; no gun is shown." \
 --shot "nw_b61::$D/view-7.jpg::Two shots::7 (3.6 s): only her face in the dark. Two shots, a stool falls, the television laughs. She presses her hand over her mouth." \
 --alt-ref "$S/in.jpg::The bar, looking in: shots 2 and 3" --alt-ref "$S/out.jpg::Looking out: shots 1, 4 and 6" --alt-ref "$S/behind-counter.jpg::Behind the counter: shots 5 and 7" \
 --alt-ref "$C/nw_mara/coat-head.jpg::Mara, as in scene 1" --alt-ref "$C/nw_journalist/bar-head.jpg::The journalist" --alt-ref "$C/nw_masked_men/costume-sheet.jpg::The two men" --alt-ref "/film/img/props/red-bird-clip.jpg::Her clip"

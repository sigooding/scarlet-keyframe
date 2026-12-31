#!/bin/sh
# Draws sheet.jpg. Run from the repository's root. Views 1 to 6 and 8 are the 3D rehearsal (greybox/lane.js, job shoot).
D=takes/plans-and-sketches/shooting-one-take; S=/film/img/sets/backstreet-kanda-night; C=/film/img/cast
npx vite-node scripts/festival/take-sheet.ts $D/sheet.jpg nw_b26 nw_b27 nw_b28 nw_b29 nw_b31 nw_b32 nw_b33 nw_b35 nw_b37 nw_b38 nw_b39 nw_b39~fc1 nw_b42 nw_b42~fc1 --context 0 --title "Scene 1, the shooting, as one take (45 s)" \
 --plan "One HappyWan take at 480p, 45 s, about 13,640 credits. Twelve shots with hard cuts at 6, 10, 12.7, 16.7, 19.4, 24, 26.7, 30.7, 34, 39.6 and 42 s." \
 --plan "Why: today the car is black, then white, then black again, Sakai's cap comes and goes, the men wear hoods instead of masks, and two lines of the ending are off the lips." \
 --plan "The song comes back on the headlights and holds its breath over the old man. The one shot falls at 14.0 s, on the beat's return. We don't see it: we see Mara's face." \
 --plan "Mara stays hidden behind the crates until the car has gone. Two men, both in closed balaclavas. No gun and no blood in the picture." \
 --plan "All six lines stay. Two short pieces of today's ending stay as well: his hand pressing the key into hers, and his face when he is gone. No music in the take." \
 --shot "nw_b26::$D/view-01.jpg::The car::1 (6 s): behind Sakai. Headlights slide in from the right, the black car turns into the lane and stops, its beams go up. Two men get out and come." \
 --shot "nw_b28::$D/view-02.jpg::Two backs::2 (4 s): from the bumper: two tall backs walk away from us, and between them he stands, small, and doesn't move." \
 --shot "nw_b31::$D/view-03.jpg::\"After twenty years.\"::3 (2.7 s): his face in the car's light. Only the empty lane behind him." \
 --shot "nw_b32::$D/view-04.jpg::The shot::4 (4 s): Mara, low behind the crates. One dull thud. She flinches, his shadow sinks off the wall behind her, her hand goes over her mouth." \
 --shot "nw_b33::$D/view-05.jpg::He is down::5 (2.7 s): from the wet ground. He lies across the lane, still breathing. Beyond him only their coats and boots." \
 --shot "nw_b35::$D/view-06.jpg::\"First position done.\"::6 (4.6 s): the two of them, black against the lights. One puts two fingers to his ear. They turn and go." \
 --shot "nw_b37::$D/view-07.jpg::What she sees::7 (2.7 s): past the crates, from her doorway: they get into the car without looking round. Two doors shut." \
 --shot "nw_b38::$D/view-08.jpg::The car leaves (crane up)::8 (4 s): the camera rises. The car backs out, its light slides off him, it drives off to the left. He lies there alone." \
 --shot "nw_b39::$D/view-09.jpg::She runs to him::9 (3.3 s), from the other side: she comes out slowly, sees him, runs. Her bag falls open on the road; she doesn't notice." \
 --shot "nw_b39~fc1::$D/view-10.jpg::\"Mr. Sakai?\"::10 (5.6 s): she kneels beside him and takes out her phone. \"Hold on, I'll call an ambulance.\" His hand comes up to hers." \
 --shot "nw_b42::$D/view-11.jpg::\"Don't let them have it.\"::11 (2.4 s): him, close, his hand closed round hers. The key goes into her palm just before this, in the piece that stays." \
 --shot "nw_b42~fc1::$D/view-12.jpg::\"Have what? I don't -\"::12 (3 s): her face from below, the rain falling past it. She stops: he doesn't answer any more." \
 --alt-ref "$S/south.jpg::The lane, to the road" --alt-ref "$S/south-car.jpg::The same, the car stopped" --alt-ref "$S/north.jpg::The other way" \
 --alt-ref "$C/nw_old_man/raincoat-head.jpg::Mr. Sakai" --alt-ref "$C/nw_mara/coat-head.jpg::Mara" --alt-ref "$C/nw_masked_men/costume-sheet.jpg::The two men" --alt-ref "/film/img/props/red-bird-clip.jpg::Her clip" --alt-ref "/film/img/props/black-saloon.jpg::The men's car"

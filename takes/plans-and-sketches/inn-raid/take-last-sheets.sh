#!/bin/sh
# Draws the shot sheets of the raid's last takes: take-1-sheet.jpg, take-3-, take-4- and take-5-sheet.jpg. Run from the repository's root.
D=takes/plans-and-sketches/inn-raid; G=takes/greybox-guides/inn-raid; C=/film/img/cast; B=nw_cut_inn-raid_b
sheet() { npx vite-node scripts/festival/take-sheet.ts "$@"; }
FREE="Nothing is made yet and nothing is spent. The grey pictures only show where the camera stands and where everyone is."
OLD="The other way (route 1) would send the old stills at the right. I'd leave them out: they carry the comic-book look and old mistakes."
MASK="$C/nw_masked_men/costume-sheet.jpg::The mask and coat"; JACK="$C/nw_jack/coat-head.jpg::Jack's face"; COAT="$C/nw_jack/coat-full.jpg::Jack's clothes"
NODA="$C/nw_mr_noda/cardigan-sheet.jpg::Mr. Noda"; MRS="$C/nw_mrs_noda/apron-head.jpg::Mrs. Noda"
sheet $D/take-1-sheet.jpg nw_b789 ${B}2 ${B}3 --context 0 --title "The raid, take 1: they arrive (9 s)" \
 --plan "$FREE" --plan "Price: 5,454 credits. Its three empty places are on picture sheet 2 (about 1,031), which also serves take 3." \
 --plan "Rain in every shot and in the sound. No talking, no music in the take, no gun raised." \
 --plan "Changed: the third man stops at Jack's car. If he went straight round the back, he would be in the yard a whole minute before we see him there." \
 --plan "$OLD Wrong in them: Jack's window is lit while he sleeps, and his car is missing from the first." \
 --shot "nw_b789::$G/take-1-1.jpg::Three black cars, 3.8 s::Low by the roadside, the camera still. Jack's cream car is parked at the right. Three black cars come out of the dark, one after another, turn in and roll up to the doors, slowly, their headlights sweeping over the puddles. Nobody gets out yet." \
 --shot "${B}2::$G/take-1-2.jpg::From Jack's window, 2.8 s::His dark room, looking down past the curtain, moving slowly to the wet glass. Below, two masked men walk to the door, side by side, in no hurry. These are the two he tells of later: “Two that I saw.”" \
 --shot "${B}3::$G/take-1-3.jpg::They split up, 2.4 s::Between the parked cars, the camera still. The two go in at the lit doors. The third stops at Jack's car, bends down and looks in at its window." \
 --map "$D/take-1-map.jpg::The car park from above. The numbers are where the camera stands." \
 --alt-ref "make:$D/sheet-2-ref-layout.jpg::Picture sheet 2: nine empty places. This take gets the first three" --alt-ref "/film/img/props/black-saloon.jpg::All three black cars" --alt-ref "$MASK"
sheet $D/take-3-sheet.jpg ${B}10 ${B}11 ${B}12 ${B}13 ${B}14 ${B}15 --context 0 --title "The raid, take 3: upstairs and out (8 s + 7 s)" \
 --plan "$FREE" --plan "Two short takes, inside and outside. Same price as one, and a mistake costs only its half. Inside (shots 1 to 4) 4,848; outside (5 to 7) 4,242." \
 --plan "Its empty places are the other six on picture sheet 2. No talking, no music in the takes. Whoever shoots is never seen: we see what the shots do." \
 --plan "New: shot 7. It shows why nobody follows Jack to the kitchen." \
 --plan "$OLD Wrong in them: a window where the bathroom door should be, and a lamp post on the wrong side of the yard." \
 --shot "${B}10::$G/take-3-1.jpg::To the bathroom, 2 s::Three steps behind him, at his speed. Jack hurries down the corridor to the bathroom door at its end, the paper screens sliding past on the left." \
 --shot "${B}11::$G/take-3-2.jpg::The screens burst, 2 s::Now ahead of him, moving back as he comes. A line of holes tears through the paper beside him, scraps flying. He throws up an arm and runs faster." \
 --shot "${B}12::$G/take-3-3.jpg::The bolt, 1.4 s::From the corner by the tub, the camera still. He is in, shoulders the door shut and shoots the bolt. His eyes go to the window." \
 --shot "${B}13::$G/take-3-4.jpg::Once. Twice. 2.6 s::Behind him. Up on the edge of the tub he throws his shoulder at the little window, twice. It won't move. He draws back once more." \
 --shot "${B}14::$G/take-3-5.jpg::The third time, 2 s::Outside, low on the tin roof, in the rain. The whole window bursts out and Jack tumbles through it, one arm over his face." \
 --shot "${B}15::$G/take-3-6-and-7.jpg::Down the roof, 2.4 s. And shot 7: under its edge, 2.6 s::6, left: wide, from the yard. He slides down the wet tin, goes over the edge, catches the gutter and drops. 7, right, new: closer. He stands flat against the wall under the edge of the roof, quite still. Above him the masked leader leans out of the broken window, looks left and right, sees nobody and goes back in. Jack's eyes turn to the kitchen door." \
 --map "$D/take-3-map.jpg::Upstairs and the yard from above, with Jack's way out." \
 --alt-ref "make:$D/sheet-2-ref-layout.jpg::Picture sheet 2: this take gets the last six" --alt-ref "$JACK" --alt-ref "$COAT" --alt-ref "$MASK"
sheet $D/take-4-sheet.jpg ${B}16 nw_b817 nw_b818 nw_b819 ${B}26 nw_b837 --context 0 --title "The raid, take 4: the kitchen and the pantry (12 s + 6 s)" \
 --plan "$FREE" --plan "Two short takes, because the lobby plays between them and the lights are out by then. Shots 1 to 4: 7,272. Shots 5 and 6: 3,636." \
 --plan "Its empty rooms are on picture sheet 3 (about 1,031), which also serves take 5. The film's own voices, word for word, on the lips. No music in the takes." \
 --plan "Each line is on one face alone, never over a shoulder. Jack is soaked, and his hands are empty." \
 --plan "$OLD Wrong in them: Jack is dry, and shot 3 is an old clip in another kitchen." \
 --shot "${B}16::$G/take-4-1.jpg::In at the back door, 2.4 s::Eye level, the camera still. Mrs. Noda is crouched by the stove. Jack slips in out of the rain, shuts the door and comes to her, one hand held out." \
 --shot "nw_b817::$G/take-4-2.jpg::“Stay. Whatever you hear.” 3.5 s::From inside the dark pantry, where she sits. Jack crouches in its doorway, dripping, one palm lowered: stay. He whispers it, and nods once." \
 --shot "nw_b818::$G/take-4-3.jpg::“My husband —” 2.4 s::On her alone, on the pantry floor among the tins, looking up at him. She can't finish it." \
 --shot "nw_b819::$G/take-4-4.jpg::“I'll get him.” 3.7 s::From the floor, looking up. He glances back towards the lobby, says it calmly, and draws the door shut. The light goes, all but one thin line." \
 --shot "${B}26::$G/take-4-5.jpg::Together in the dark, 2.5 s::After the lobby. No lamp now, only grey light from the wet window. The old couple sit pressed together, plaster dust in his hair, the phone ringing far off." \
 --shot "nw_b837::$G/take-4-6.jpg::“I'm sorry.” 3.5 s::From their place on the floor. Jack, a dark, wet shape in the doorway. He says it, holds their look, and goes to the back door." \
 --map "$D/take-4-map.jpg::The kitchen from above. Shots 2, 4 and 6 are from the pantry floor." \
 --alt-ref "make:$D/sheet-3-ref-layout.jpg::Picture sheet 3: nine empty places. This take gets the first three; I darken two by hand for shots 5 and 6" --alt-ref "$JACK" --alt-ref "$COAT" --alt-ref "$MRS" --alt-ref "$NODA"
sheet $D/take-5-sheet.jpg ${B}20 ${B}21 ${B}22 nw_b830 ${B}24 ${B}25 ${B}37 --context 0 --title "The raid, take 5: the lobby goes dark (11 s + 5 s)" \
 --plan "$FREE" --plan "Two short takes: the men (shots 1 to 5) 6,666, and the empty room (6 and 7) 3,030. The first is the hardest of all: keep it for last." \
 --plan "Its empty rooms are on picture sheet 3. The machine's voice is the film's own. No music in the takes. No gun is seen firing, nobody is hit, no blood." \
 --plan "Changed: in shot 5 the camera stands where the machine is, so its light shows both faces. Jack wrenches the man's left shoulder, the one he holds at the gate." \
 --plan "$OLD Wrong in them: another lobby, Jack dry, a gun held up and firing, the key case unbroken." \
 --shot "${B}20::$G/take-5-1.jpg::One man on guard, 2.5 s::The whole lobby, the camera still. The guard looks out through the glass doors, Mr. Noda is down behind the counter. At the far corner Jack's face comes round, looks, and draws back." \
 --shot "${B}21::$G/take-5-2.jpg::Lights out, 1.6 s::Jack at the switch, just inside the corridor, his eyes on the guard. Click: everything goes black." \
 --shot "${B}22::$G/take-5-3.jpg::He shoots blind, 1.9 s::We stay on Jack, crouched at the door frame. Weak flashes on his wet face, plaster jumping out of the wall high above him. He doesn't move." \
 --shot "nw_b830::$G/take-5-4.jpg::“Thank you very much.” 2.7 s::In the dark, the guard a black shape by the doors. The drinks machine flickers, lights up by itself and thanks him. He spins round to it." \
 --shot "${B}24::$G/take-5-5.jpg::Jack has him, 2.3 s::From the machine, looking back at the guard, his mask lit white. Behind his shoulder Jack's face rises out of the dark. One arm round his chest, his left shoulder wrenched back; the gun skids away, and they go down out of the light." \
 --shot "${B}25::$G/take-5-6.jpg::The phone starts to ring, 2.2 s::Nobody there. Moving in slowly on the pink phone. With each ring the loose keys in the broken case swing and tick." \
 --shot "${B}37::$G/take-5-7.jpg::Still ringing, 2.8 s::After the yard. The whole dark lobby, the camera moving slowly back. Only the machine is lit. The phone rings on, and nobody comes." \
 --map "$D/take-5-map.jpg::The lobby from above. The numbers are where the camera stands." \
 --alt-ref "make:$D/sheet-3-ref-layout.jpg::Picture sheet 3: this take gets the last six" --alt-ref "$JACK" --alt-ref "$COAT" --alt-ref "$MASK" --alt-ref "$NODA"

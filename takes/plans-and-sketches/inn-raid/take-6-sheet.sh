#!/bin/sh
# Draws take-6-sheet.jpg, the yard take's shot sheet. Run from the repository's root: sh takes/plans-and-sketches/inn-raid/take-6-sheet.sh [out.jpg]
D=takes/plans-and-sketches/inn-raid; G=takes/greybox-guides/inn-raid; I=/film/img; B=nw_cut_inn-raid_b
npx vite-node scripts/festival/take-sheet.ts "${1:-$D/take-6-sheet.jpg}" ${B}28 ${B}29 ${B}34 ${B}35 nw_b854 --context 0 \
 --title "The raid: the yard" \
 --plan "Nothing is made yet and nothing is spent. The grey pictures only show where the camera stands and where everyone is." \
 --plan "Two short takes, because the truck take plays in the middle. Same price as one long take, and if one goes wrong only that one is made again." \
 --plan "Price: pictures of the empty yard, about 1,030 credits. First take (shots 1 and 2, 5 s) 3,030. Second take (shots 3 to 5, 9 s) 5,454. All together about 9,500." \
 --plan "Rain in every shot and in the sound. No music in the takes. Nobody is hit, and no gun is seen firing: we see what the shots do." \
 --plan "The other way (route 1) would send the old stills at the right. I'd leave them out: they show a different truck, lit windows downstairs and the gun firing." \
 --shot "${B}28::$G/take-6-shot-1.jpg::Jack runs, 2.2 s::Low in the mud behind the pickup, the camera still. Jack comes out of the dark back door and runs straight at us. Far behind him, at the left, the third man comes round the shed. Mud jumps up at Jack's heels, and he throws himself past us, behind the pickup." \
 --shot "${B}29::$G/take-6-shot-2.jpg::Behind the pickup, 2.8 s::Low, along the side the men can't see. He slides in on his hip and sits with his back against the pickup. Three holes burst through the steel, the last just above his head. He looks up at the door and reaches for its handle." \
 --shot "${B}34::$G/take-6-shot-3.jpg::Through the gate, 2.3 s::Outside the gate, low on the track. The headlights rush at us and the pickup smashes out through the gate. A flying board breaks its windscreen: that is why it is shattered, and his head cut, in the next scene. It tears past us on the right." \
 --shot "${B}35::$G/take-6-shot-4.jpg::They don't chase him, 2.7 s::From inside the yard, behind the three masked men. They stand quite still in the broken gateway while the red tail lights get smaller and smaller. The one on the right holds his sore shoulder." \
 --shot "nw_b854::$G/take-6-shot-5.jpg::“He's gone.” 4 s::Close on the leader's eyes, moving in very slowly, the rain running off the wool. The mask covers his whole mouth. Into the phone at his ear: “He's gone. He has what she gave him.”" \
 --map "$D/take-6-map.jpg::The yard from above. The numbers are where the camera stands for each shot." \
 --alt-ref "make:$D/sheet-yard-ref-layout.jpg::The yard with nobody in it, from cameras 1 to 4: made to look like the film's own yard and the pickup of the truck take" \
 --alt-ref "$I/cast/nw_masked_men/costume-sheet.jpg::The mask and coat of all three men" \
 --alt-ref "$I/cast/nw_jack/coat-head.jpg::Jack's face (he is soaked in the take)" \
 --alt-ref "$I/cast/nw_jack/coat-full.jpg::Jack's clothes and shoes"

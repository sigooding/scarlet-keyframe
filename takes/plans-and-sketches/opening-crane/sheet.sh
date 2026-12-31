#!/bin/sh
# Draws sheet.jpg. Run from the repository's root; view.py draws its picture first.
D=takes/plans-and-sketches/opening-crane; S=/film/img/sets/backstreet-kanda-night
npx vite-node scripts/festival/take-sheet.ts $D/sheet.jpg nw_b6 --context 1 --title "A new opening: over the city, then down to Mara (13 s)" \
 --plan "One HappyWan take at 480p, 13 s, 3,939 credits. Two shots, one hard cut at 5.6 s, both sinking at the same slow speed." \
 --plan "It takes the place of the still view of the lane (4 s). Then the vending machine and Mara coming round the corner, as now." \
 --plan "Sound: rain over the roofs and a far train, then rain on the street, the machine's hum and her steps. No music in the take; your song still starts where it does now, against the picture." \
 --shot "nw_b6::$D/view.jpg::Out of a whole city, one person::Shot 1 (5.6 s): the old quarter from the air, the railway with a lit train, Kurose's glass tower behind. The camera flies slowly forward and sinks towards one lane and one small white light. Shot 2 (7.4 s): the crane carries on down over the crossing, turns to the right and finds Mara on the pavement: soaked, arms folded, the red bird in her hair, walking towards the vending machine. (Grey pictures: the 3D set, only for the positions.)" \
 --alt-ref "$S/city.jpg::The city from the air (new)" --alt-ref "$D/lane-from-above.jpg::The lane from above" --alt-ref "$S/north.jpg::The corner from the street" \
 --alt-ref "/film/img/cast/nw_mara/coat-head.jpg::Mara" --alt-ref "/film/img/props/red-bird-clip.jpg::Her clip"

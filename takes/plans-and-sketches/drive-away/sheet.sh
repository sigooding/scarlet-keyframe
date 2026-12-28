#!/bin/sh
# Draws the drive's shot sheet, sheet.jpg. Run from the repository's root; sheet-views.py draws its two pictures first.
D=takes/plans-and-sketches/drive-away; T=/film/img/sets/truck-cab-night
npx vite-node scripts/festival/take-sheet.ts $D/sheet.jpg nw_b856 nw_b859 --context 0 --title "The drive away from the inn (12 s)" \
 --plan "Nothing is made yet and nothing is spent. One take, 7,272 credits, six shots with hard cuts at 2.2, 4.2, 5.3, 7.9 and 9.3 s." \
 --plan "It replaces the two old stills right after the raid. They show another truck, another windscreen, no coat, grey pages and too much blood, so they are not sent." \
 --plan "The camera never leaves the cab. Rain in every shot and in the sound, and the truck keeps left. No talking, no music in the take, no gun." \
 --plan "New: we see which receipt he saved. It is the one he read at the inn at 37:57, now soaked." \
 --plan "The cut is above his left eyebrow, where Vera cleans it at 41:36." \
 --shot "nw_b856::$D/views-1-to-3.jpg::The road, Jack, the mirror::1 (2.2 s): his view through the broken windscreen, one hand on the wheel, the wipers beating, rain blowing in through the hole. 2 (2 s): his face from the front, soaked. His eyes go up to the mirror. 3 (1.1 s): what he sees there: the back window and an empty road. Nobody is following." \
 --shot "nw_b859::$D/views-4-to-6.jpg::His coat, the receipts, the thought::4 (2.6 s): from the seat beside him. Jack is at the wheel (the picture is still empty). His right hand goes into his coat and brings out the receipts. He breathes out. 5 (1.4 s): what he sees: only now his hand starts to shake. 6 (2.7 s): his face again, closer, the camera moving in very slowly. His eyes come up to the road. Only two people knew where he was tonight, and we see him think it." \
 --alt-ref "$T/ahead-road.jpg::The view ahead, shots 1 and 3" --alt-ref "$T/cab-road.jpg::The cab, shots 2, 4 and 6" --alt-ref "/film/img/cast/nw_jack/coat-head-cut.jpg::Jack, with the cut" --alt-ref "/film/img/props/receipts-soaked.jpg::The receipts, shots 4 and 5"

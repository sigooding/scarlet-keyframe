#!/usr/bin/env python3
"""The four 20 s silhouette takes of 31 Dec 2026 (HappyWan, 480p, no sound): python3 prompts.py <1-4> <node id of each picture, in order>  -> the prompt as the node's parts list.
The first take (silhouettes-480p.mp4) sent colour pictures of the cast, and faces, a shirt and a shoulder bag showed. These send only black-and-red pictures (refs/)."""
import json, sys

LOOK = """[Overall direction]
The look, in every shot from the first frame to the last: a flat, graphic shadow play. Every person and every object is one solid, pure black shape with a crisp, clean edge, like a figure cut from black paper. The only light in each shot is behind them, one deep, saturated blood red, and no light ever falls on the side that faces the camera: no face, eyes, skin, hair colour, shirt, buttons or folds can be seen, even in close-up, only the outline. Just three tones: black, blood red, and a little pale smoke, rain or water that catches the light; any other colour is named in its shot. No grey, blue, green or brown.
Elegant, minimal and cinematic, like the main titles of a classic spy film, but darker: a noir thriller set in Tokyo. All movement is in graceful, real slow motion, with true weight and natural strides. Everything that matters stays in the middle three quarters of the frame's height. The full 16:9 frame, no letterbox bars. Everyone is an adult and fully dressed. {who} Nobody carries a bag. No words, letters, numbers, signs or logos anywhere."""
VERA = "Vera is a slim woman with wavy, shoulder-length hair and a fringe, in {v}."
JACK = "Jack is a tall man in his fifties with swept-back hair, in a long overcoat."
STYLE = " sets the style: this exact blood red, these exact solid black shapes with nothing visible inside them."

TAKES = {
1: ("The run", ["two-running", "hive-tower"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between six shots, at 4, 7.5, 11, 13.5 and 17 seconds. A man and a woman run hand in hand through a vast old Tokyo tenement called the Hive, and at the end they stop and look at each other.

[Reference assets]
{0} is Vera and Jack running through the Hive's passage: use it for their outlines, she with the long, loose coat and the shoulder-length hair, he taller, in the long overcoat, and it""" + STYLE + """
{1} is the Hive from outside, a tall old concrete block with balconies, with a railway on a bridge at its right: use it for the building in shot 1 and for the shapes of the railings, pipes and cables in shots 2 and 3.

""" + LOOK.format(who=VERA.format(v="a long, loose coat over a knee-length dress") + " " + JACK + " Only these two people ever appear. Whenever they run, they are hand in hand and run at the same pace."), """[Shot plan]
Shot 1 [0-4s]: A wide view from the street, low angle, the camera rising slowly and smoothly. The Hive stands in the centre, a huge solid black block against a plain blood-red sky, its balconies, water tanks and cables cut out sharp. A train, a black shape with a row of glowing red windows, slides across the railway bridge on the right. Fine rain falls through the red light. Nobody is in this shot.
Shot 2 [4-7.5s]: Hard cut. Side on, full length, on one of the Hive's long open walkways high above the street, with nothing behind it but the plain red sky. Vera and Jack, solid black, run from left to right, Jack in front, Vera one arm's length behind him, their hands joined between them, their coats streaming out behind. The camera travels beside them at their speed, so they stay in the centre, while the black railing, posts and hanging bulbs slide past close to the lens.
Shot 3 [7.5-11s]: Hard cut. A wide, still view, eye level: a black iron staircase zigzags down the outside of the building, a pure black line drawing against the plain red sky. Vera and Jack, small and solid black, hand in hand, run down one flight from the upper left to the lower right, turn on the landing and start down the next flight.
Shot 4 [11-13.5s]: Hard cut. Extreme close-up, side on, the camera moving with them: only two joined hands and the two coat sleeves, solid black against plain red, a woman's slim hand and a man's larger hand gripping each other tightly, swinging gently with their running.
Shot 5 [13.5-17s]: Hard cut. The Hive's passage in one-point perspective, a low camera close to the wet floor, looking straight down it. The walls, doorways, pipes, cables and hanging bulbs are solid black; at the far end glows one big, bright, round red light in mist. Vera on the left and Jack on the right, hand in hand, seen from behind, run away from the camera towards the light, their feet splashing the mirror-wet floor, growing smaller. The camera glides slowly after them.
Shot 6 [17-20s]: Hard cut. A medium shot from the waist up, eye level, the camera still. The big round red light fills the background. Vera on the left and Jack on the right stand side by side, black against it, breathing hard, mist drifting past. She turns her head to the right, into profile, and looks up at him; he turns his head to the left, into profile, and looks at her. They stay like that. Lips closed; they do not touch."""),
2: ("The hunters", ["vera-umbrella", "hive-tower"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between six shots, at 3.5, 7, 10.5, 14 and 17 seconds. Tokyo at night, a black car, three men with torches who are looking for someone, a woman who hides, and a sheet of glass that breaks.

[Reference assets]
{0}""" + STYLE + """ The woman in it is Vera: use her outline in shot 5, without the umbrella.
{1} is the part of Tokyo where the film takes place: use it for the shapes of the old block, the towers and the railway bridge in shot 1.

""" + LOOK.format(who=VERA.format(v="a knee-length slip dress and heels") + " The three men are tall and broad, in long dark coats, with knitted masks that make their heads smooth, round and featureless; they hold only torches. Nobody else ever appears."), """[Shot plan]
Shot 1 [0-3.5s]: A wide view, the camera drifting slowly from left to right. A huge, perfectly round, glowing red sun, half as high as the frame, hangs low behind the black skyline of Tokyo: old blocks with water tanks, towers, a forest of poles and power lines. On a railway bridge in front of it a train crosses from left to right, a solid black shape with a row of glowing red windows. Nobody is seen.
Shot 2 [3.5-7s]: Hard cut. A low camera in the middle of a mirror-wet street, still, looking straight along it into thick red mist. A black car comes slowly straight towards the camera, a solid black shape, its two headlights the only white light, their long reflections running along the wet road. Rain falls through the beams. It stops, filling the middle of the frame, the headlights still on. Nobody is seen inside.
Shot 3 [7-10.5s]: Hard cut. Eye level, full length, the camera still. Three men, solid black, walk side by side out of the red mist slowly towards the camera, evenly spaced, coats swinging. Each holds a torch low in his right hand, and the three pale beams sweep slowly through the mist in front of them.
Shot 4 [10.5-14s]: Hard cut. Close-up from the chest up, eye level, the camera still: one of the masked men in exact profile on the left half of the frame, facing right, solid black against plain red. The right half stays empty red. He slowly raises a torch to the height of his face and its pale beam cuts across the empty half of the frame, dust and rain drifting in it.
Shot 5 [14-17s]: Hard cut. A wide shot, side on, the camera still. A thick black wall fills the left third of the frame. Vera, full length, solid black, stands in the red light just to the right of the wall's edge with her back flat against it, in profile, facing right. A pale torch beam sweeps in from the far left, behind the wall, and passes over her head from left to right. She stays perfectly still; only her chest rises and falls. 
Shot 6 [17-20s]: Hard cut. Extreme close-up, straight on, the camera still: one flat sheet of dark glass fills the frame, with red light glowing evenly behind it. At 17.5 seconds a small round hole punches through the centre, and fine black cracks race outwards from it in every direction, like a spider's web, to the edges of the frame. Then the pieces come loose and fall slowly out of the frame, leaving plain, empty red."""),
3: ("The sisters and the bird", ["vera-profile", "red-bird-clip", "vera-umbrella"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between six shots, at 3.5, 7, 11, 14.5 and 17 seconds. Two sisters: one of them turns to smoke and is gone, and what she leaves behind is a small red bird.

[Reference assets]
{0} is Vera's profile, and it""" + STYLE + """
{1} is Mara's hair clip, a small red enamel bird: in shots 2 and 5 the clip looks exactly like this picture, without the wooden table.
{2} is Vera with her umbrella on a mirror-wet floor: use it for her outline, the umbrella and the floor in shot 4.

""" + LOOK.format(who=VERA.format(v="a knee-length slip dress and heels") + " Mara is her younger sister, a woman in her twenties with long, straight, wet hair that hangs well below her shoulders, no fringe, in a dark coat. Only these two women ever appear."), """[Shot plan]
Shot 1 [0-3.5s]: Extreme close-up against pure black, the camera still. A single drop of blood-red ink falls into perfectly clear, still, black water, and seen from the side under the surface it blooms: soft red clouds unfold slowly to the left and to the right, like two wings opening.
Shot 2 [3.5-7s]: Hard cut. Close-up, eye level, the camera pushing in very slowly. Against plain, evenly lit blood red, Mara's head and shoulders in exact profile, solid black, on the right half of the frame, facing left; the left half stays empty red. In her black hair, just above her ear, sits the small red enamel bird clip, glossy and sharp: it is the only thing on her that is not black. She slowly lowers her head. Her lips stay closed.
Shot 3 [7-11s]: Hard cut. A medium shot from the chest up, eye level, the camera still, against plain red. The two sisters stand back to back in exact profile, solid black: Vera on the left, facing left; Mara on the right, facing right; the backs of their heads almost touch. For one second they are still. Then Mara, only Mara, turns slowly into black smoke from her face backwards, and the smoke drifts away to the right and thins out, until the right half of the frame is empty red. Vera stays whole and still, and at the end she lowers her head.
Shot 4 [11-14.5s]: Hard cut. A wide shot, full length, a low camera, still. Vera, solid black, seen from behind, stands alone in the centre on the mirror-wet floor under her open umbrella, in fine rain, against plain red. At 12 seconds the umbrella's black canopy breaks up into dozens of small black birds, which burst upwards and outwards and fly out of the top of the frame. She stays still, the bare handle in her hand, and her head tilts back to watch them go.
Shot 5 [14.5-17s]: Hard cut. Extreme close-up, side on, the camera still: a woman's open hand, solid black against plain red, palm up, coming in from the left. On the palm lies the small red enamel bird clip, glossy, catching one small light. Slowly the fingers close around it.
Shot 6 [17-20s]: Hard cut. A low camera at floor level, still. A single woman's high-heeled shoe, glossy dark red, falls slowly through the dark into the frame and lands on its side in a shallow, black, mirror-still puddle in front of dim red light. The water rises round it in a slow crown of drops, and red rings spread across the black surface. Nobody is seen."""),
4: ("Jack and Vera", ["two-profiles", "vera-umbrella", "two-running"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between six shots, at 3.5, 6, 9.5, 13 and 16.5 seconds. A lonely man, a woman, and at last the two of them walking away together under one umbrella.

[Reference assets]
{0} is Jack on the left and Vera on the right, in profile: use it for the outlines of their heads, and it""" + STYLE + """
{1} is Vera with her umbrella on a mirror-wet floor: use it for her outline in shots 4, 5 and 6, and for the umbrella and the floor.
{2} is Vera and Jack from the front, she on the left and he on the right: use only his outline, the height, the shoulders and the long overcoat.

""" + LOOK.format(who=VERA.format(v="a knee-length slip dress and heels") + " " + JACK + " Only these two people ever appear."), """[Shot plan]
Shot 1 [0-3.5s]: A wide shot, full length, a low camera, still, on a black, mirror-wet floor. Far away in glowing red mist a small solid black figure appears: Jack, in his long overcoat, both hands in his coat pockets. He walks slowly straight towards the camera, growing larger, the mist curling round his legs, his reflection upside down in the floor.
Shot 2 [3.5-6s]: Hard cut. Extreme close-up, the camera still, against dark red: a man's hand, solid black, holds up a small steel lighter, solid black too. The thumb flips the lid open and turns the wheel, sparks fly, and a small, steady golden flame springs up. The flame is the only thing that is not black or red; the hand stays a pure black shape.
Shot 3 [6-9.5s]: Hard cut. A medium close-up from the chest up, eye level, the camera pushing in very slowly. A window with a horizontal slatted blind fills the background, glowing red between its black slats. In front of it, on the left half of the frame, Jack in exact profile, facing right, solid black. A thin ribbon of pale smoke rises from below the frame in the right half and curls slowly through the stripes of light. He slowly raises his chin. His lips stay closed.
Shot 4 [9.5-13s]: Hard cut. A wide shot, full length, a low camera, still, against plain red. Vera, alone in the centre, solid black, in her knee-length slip dress and heels, her arms loose and slightly away from her sides, turns once, slowly and gracefully, all the way round on the mirror-wet floor; her hair and the hem of her dress swing out and settle. Fine rain falls through the red light behind her.
Shot 5 [13-16.5s]: Hard cut. A medium-wide shot from the knees up, side on, eye level, the camera pushing in very slowly. Jack on the left, facing right, and Vera on the right, facing left, stand close together, solid black, under one open black umbrella that he holds up between them. Rain runs off its edge in bright drops. She slowly lifts one hand and lays it flat on the front of his coat. They look at each other, lips closed; their faces stay a hand's width apart.
Shot 6 [16.5-20s]: Hard cut. A wide shot, a low camera, still, on the mirror-wet floor. Seen from behind, Jack on the left and Vera on the right walk slowly away from the camera, close together under the one umbrella, into the glowing red mist, growing smaller and smaller, their long reflections reaching back towards the camera."""),
}

if __name__ == "__main__":
    name, refs, head, shots = TAKES[int(sys.argv[1])]; nodes = sys.argv[2:]; text = head + "\n\n" + shots
    if not nodes: print(text.format(*[f"[picture: refs/{r}]" for r in refs])); sys.exit()
    assert len(nodes) == len(refs), refs
    parts = []
    for i, bit in enumerate(__import__("re").split(r"\{(\d)\}", text)):
        parts.append({"type": "image_reference", "reference": {"template_node_id": nodes[int(bit)]}} if i % 2 else {"type": "text", "text": bit})
    print(json.dumps(parts, ensure_ascii=False))

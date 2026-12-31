#!/usr/bin/env python3
"""The silhouette takes of 31 Dec 2026 (HappyWan, 480p, no sound): 1-4 are 20 s and red; 5-7 are 12 s, in the palette (blue, silver, amber), after the user's "too much use of red?": python3 prompts.py <1-7> <node id of each picture, in order>  -> the prompt as the node's parts list.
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
2: ("The hunters", ["vera-umbrella", "railway-curve"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between six shots, at 3.5, 7, 10.5, 14 and 17 seconds. Tokyo at night, a train, a black car, three men with torches who are looking for someone, the outline of a pistol, a woman who hides, and a sheet of glass that breaks. It is all shadow play with actors and props: nobody is hurt, and nothing is fired at anyone.

[Reference assets]
{0}""" + STYLE + """ The woman in it is Vera: use her outline in shot 5, without the umbrella.
{1} is an elevated railway that curves through Tokyo in the rain: use it for the place and the framing of shot 1, the wide curve of the rails, the signal post at the left, the old block at the right.

""" + LOOK.format(who=VERA.format(v="a knee-length slip dress and heels") + " The three men are tall and broad, in long dark coats, with knitted masks that make their heads smooth, round and featureless; in shot 3 they hold only torches. Nobody else ever appears."), """[Shot plan]
Shot 1 [0-3.5s]: A wide, high view, the camera still. The elevated railway sweeps in one long curve from the bottom right of the frame round to the left and away into the distance, solid black, its wet rails shining as thin red lines. The sky is one plain, glowing red, with the black shapes of a signal post at the left and an old block of flats at the right cut out against it. A train, solid black with one bright headlight and a row of glowing red windows, comes round the far bend and along the curve towards the camera. Fine rain falls through the light. Nobody is seen.
Shot 2 [3.5-7s]: Hard cut. A low camera in the middle of a mirror-wet street, still, looking straight along it into thick red mist. A black car comes slowly straight towards the camera, a solid black shape, its two headlights the only white light, their long reflections running along the wet road. Rain falls through the beams. It stops, filling the middle of the frame, the headlights still on. Nobody is seen inside.
Shot 3 [7-10.5s]: Hard cut. Eye level, full length, the camera still. Three men, solid black, walk side by side out of the red mist slowly towards the camera, evenly spaced, coats swinging. Each holds a torch low in his right hand, and the three pale beams sweep slowly through the mist in front of them.
Shot 4 [10.5-14s]: Hard cut. Extreme close-up, exactly side on, the camera drifting very slowly from left to right along the barrel. A gloved hand comes in from the left and holds a prop pistol with a long, straight silencer level across the middle of the frame, pointing to the right into empty space: one huge, solid black shape against plain, glowing red, with nothing visible on it but its outline. It is held completely still and is not fired. A thin ribbon of pale smoke drifts slowly upwards past the end of the silencer. Nobody stands in front of it.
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
4: ("Jack and Vera", ["two-profiles", "vera-umbrella", "bridge-man"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between six shots, at 3.5, 6, 9.5, 13 and 16.5 seconds. A lonely man, a woman, and at last the two of them walking away together under one umbrella.

[Reference assets]
{0} is Jack on the left and Vera on the right, in profile: use it for the outlines of their heads, and it""" + STYLE + """
{1} is Vera with her umbrella on a mirror-wet floor: use it for her outline in shots 4, 5 and 6, and for the umbrella and the floor.
{2} is Jack from behind, in his long overcoat under an umbrella, on a long footbridge above Tokyo at night: use it for his outline, and for the place and the framing of shot 1, the two railings running away to one point, the tall lamp at the right, the skyline.

""" + LOOK.format(who=VERA.format(v="a knee-length slip dress and heels") + " " + JACK + " Only these two people ever appear."), """[Shot plan]
Shot 1 [0-3.5s]: A wide shot, full length, eye level, straight along a long footbridge above the city, the camera following slowly at his pace. Jack, seen from behind, solid black, in his long overcoat, alone in the centre, one hand holding an open black umbrella over his head, walks away from the camera with slow, even steps. The two black railings run away to one point in front of him, a tall lamp stands at the right, and the skyline of Tokyo stands solid black against a glowing red sky. Fine rain falls; the wet planks reflect the red.
Shot 2 [3.5-6s]: Hard cut. Extreme close-up, the camera still, against dark red: a man's hand, solid black, holds up a small steel lighter, solid black too. The thumb flips the lid open and turns the wheel, sparks fly, and a small, steady golden flame springs up. The flame is the only thing that is not black or red; the hand stays a pure black shape.
Shot 3 [6-9.5s]: Hard cut. A medium close-up from the chest up, eye level, the camera pushing in very slowly. A window with a horizontal slatted blind fills the background, glowing red between its black slats. In front of it, on the left half of the frame, Jack in exact profile, facing right, solid black. A thin ribbon of pale smoke rises from below the frame in the right half and curls slowly through the stripes of light. He slowly raises his chin. His lips stay closed.
Shot 4 [9.5-13s]: Hard cut. A wide shot, full length, a low camera, still, against plain red. Vera, alone in the centre, solid black, in her knee-length slip dress and heels, her arms loose and slightly away from her sides, turns once, slowly and gracefully, all the way round on the mirror-wet floor; her hair and the hem of her dress swing out and settle. Fine rain falls through the red light behind her.
Shot 5 [13-16.5s]: Hard cut. A medium-wide shot from the knees up, side on, eye level, the camera pushing in very slowly. Jack on the left, facing right, and Vera on the right, facing left, stand close together, solid black, under one open black umbrella that he holds up between them. Rain runs off its edge in bright drops. She slowly lifts one hand and lays it flat on the front of his coat. They look at each other, lips closed; their faces stay a hand's width apart.
Shot 6 [16.5-20s]: Hard cut. A wide shot, a low camera, still, on the mirror-wet floor. Seen from behind, Jack on the left and Vera on the right walk slowly away from the camera, close together under the one umbrella, into the glowing red mist, growing smaller and smaller, their long reflections reaching back towards the camera."""),
}

def look(colour, name, who, extra=""):
    """LOOK in another of the palette's colours"""
    t = LOOK.replace("one deep, saturated blood red", "one " + colour).replace("black, blood red, and", f"black, {name}, and").replace("No grey, blue, green or brown.", "No red and no other colour." if not extra else extra)
    return t.format(who=who)


def style(colour): return f" sets the style: this exact {colour} light, these exact solid black shapes with nothing visible inside them."


BLUE, SILVER, AMBER = "deep, cold night blue, like moonlight through mist", "cool, pale silver white, like an old black-and-white film", "warm, deep amber, like old lamps in smoke"
MEN = "The masked man is tall and broad, in a long dark coat, with a knitted mask that makes his head smooth, round and featureless; his hands are empty."

TAKES.update({
5: ("The city at night", ["blue-vera", "blue-jack-bridge"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between four shots, at 3, 6 and 9 seconds. Tokyo at night in cold blue light: a woman under a giant moon, a giant shadow on a wall, a staircase seen from above, and a man in a telephone box in the rain.

[Reference assets]
{0} is Vera, and it""" + style("cold blue") + """ Use her outline in shots 1 and 2, without the umbrella.
{1} is Jack from behind in his long overcoat, with Tokyo's skyline: use it for his outline in shot 4 and for the shapes of the skyline in shot 1, without the umbrella.

""" + look(BLUE, "night blue", VERA.format(v="a knee-length slip dress and heels") + " " + JACK + " " + MEN + " Nobody else ever appears."), """[Shot plan]
Shot 1 [0-3s]: A wide shot, full length, a low camera, rising very slowly. An enormous, pale full moon stands low over the city and fills the middle of the frame. In front of it, on a broad, flat rooftop, Vera stands small and solid black in exact profile, facing left, one hand holding her hair back in the wind, her dress blowing gently to the right. Beside her on the roof stands a round water tank on legs; behind and below, the skyline of Tokyo is solid black. Thin mist drifts across the moon.
Shot 2 [3-6s]: Hard cut. A wide shot, side on, the camera still. One tall, bare wall fills the whole background, lit by a single cold blue lamp from the left. Vera, small, full length and solid black, walks along the foot of the wall from left to right with quick, even steps. Behind her, on the wall, slides a gigantic, sharp black shadow of the masked man's head and shoulders in his long coat, four times her height, moving the same way and slowly gaining on her. Only his shadow is ever seen, never the man himself.
Shot 3 [6-9s]: Hard cut. Looking straight down, exactly from above, into the middle of a deep, round stairwell: the black railings and steps wind down in one perfect spiral, ring inside ring, to a small bright blue circle of light at the bottom. The camera turns slowly clockwise. Two tiny black figures, Vera and Jack, run down the steps one behind the other, round the spiral, towards the light.
Shot 4 [9-12s]: Hard cut. A medium-wide shot from the street, eye level, the camera pushing in very slowly. An old glass telephone box stands in the centre in heavy rain, its frame solid black, its glass glowing blue from inside, water running down the panes. Inside, from the knees up, solid black, Jack stands in profile, facing right, the telephone receiver at his ear. He listens; he slowly lowers the receiver and lets his head sink. His lips stay closed."""),
6: ("The gun and the smoke", ["silver-two", "silver-mara"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between four shots, at 3.5, 6.5 and 9.5 seconds. Pale silver light, like an old black-and-white film: a man with an umbrella at the end of a tunnel, a row of bullets that looks like a city, smoke that becomes a woman's face, and a woman walking with one shoe. It is all shadow play with actors and props, and nothing is fired.

[Reference assets]
{0} is Vera on the left and Jack on the right, in front of a round light, and it""" + style("silver-white") + """ Use Jack's outline in shot 1.
{1} is Mara's head in profile: use this exact outline, the long straight hair with loose wet strands, for the face in the smoke in shot 3.

""" + look(SILVER, "silver white", JACK + " Vera is a slim woman, seen only from the knees down. Mara is a woman in her twenties, seen only as smoke. Nobody else ever appears."), """[Shot plan]
Shot 1 [0-3.5s]: A wide shot, full length, eye level, the camera still, looking straight through a dark, round concrete tunnel at its far mouth: one big, perfectly round circle of silver-white light in the centre, everything around it pure black. Jack, solid black, in his long overcoat, a closed umbrella in his hand like a walking stick, walks into the circle from the right in profile and stops exactly in the middle. He turns to face the camera, raises the umbrella and points it straight at the lens, and it springs open: its round black canopy grows until it fills the whole circle and the whole frame is black.
Shot 2 [3.5-6.5s]: Hard cut. Extreme close-up at table height, the camera gliding slowly from left to right. A row of upright prop cartridges of different heights stands on a wet, black, mirror-smooth surface, solid black against glowing silver mist, so that they look exactly like the skyline of a city at night, with their reflections below them. At 5.5 seconds the tallest one in the middle tips over and falls slowly on its side, and a ring of ripples runs out through the reflection. Nobody is seen.
Shot 3 [6.5-9.5s]: Hard cut. Close-up, eye level, the camera still, against plain silver white. A thick ribbon of black smoke rises from below the frame, curls and gathers, and for one moment forms Mara's head in exact profile, facing left, with her long hair flowing down out of soft smoke. She lowers her head a little. Then the face loosens, thins out and drifts away to the right, until only plain silver light is left.
Shot 4 [9.5-12s]: Hard cut. A low camera at floor level, still. Only a woman's legs from the knees down, solid black, the hem of her dress above them: she walks slowly from left to right across a mirror-wet street in fine rain, in front of plain silver light. The foot nearer the camera wears a high-heeled shoe; the foot further from the camera is bare and walks on its toes. Her walk is uneven because of it, but calm. Every step sends a ring of ripples through her reflection."""),
7: ("Lamplight", ["amber-two-running", "amber-passage"], """[Overview]
A stylish main-title sequence in silhouette: one take with hard cuts between four shots, at 2.5, 6.5 and 9 seconds. Old Tokyo in warm amber lamplight: a woman seen through a giant keyhole, shadows on hanging sheets, a telephone left hanging, and a bird that leaves its cage.

[Reference assets]
{0} is Vera and Jack running hand in hand, and it""" + style("amber") + """ Use their outlines in shot 2.
{1} is the Hive's passage, a narrow, wet corridor with pipes, cables and hanging bulbs: use it for the place in shot 1.

""" + look(AMBER, "deep amber", VERA.format(v="a long, loose coat over a knee-length dress") + " " + JACK + " " + MEN + " Nobody else ever appears.", "No other colour, except the small red bird in shot 4."), """[Shot plan]
Shot 1 [0-2.5s]: The whole frame is pure black except for one huge opening in the shape of an old keyhole, a circle with a flared slot below it, upright in the centre. Through it glows the Hive's passage in amber mist, in one-point perspective. In the passage, seen through the keyhole, Vera, full length and solid black, runs away from the camera towards the light, her coat streaming behind her, growing smaller. The camera pushes slowly towards the keyhole.
Shot 2 [2.5-6.5s]: Hard cut. A wide shot, side on, the camera still. Three big white bed sheets hang side by side on washing lines and fill the frame, glowing amber from lamps behind them, moving gently in the wind. On the sheets fall the sharp, solid black shadows of people behind them: first Vera and Jack, full length, run hand in hand from left to right, Jack in front, and leave the frame at the right. A moment later the tall shadow of the masked man walks in slowly from the left, stops in the middle sheet and turns his head from side to side, searching. Only shadows are seen, never the people themselves.
Shot 3 [6.5-9s]: Hard cut. Close-up, eye level, the camera still. A window with a horizontal slatted blind glows amber in the background. In front of it an old telephone receiver, solid black, hangs upside down from its curly black cord, which comes in from the top of the frame, and swings slowly from left to right and back, turning a little. Nobody is seen.
Shot 4 [9-12s]: Hard cut. A medium shot, eye level, the camera still, against plain, glowing amber. An old, round-topped wire birdcage hangs in the centre from a chain, a delicate, solid black outline, its little door open. A small bird, solid black, sits on the perch inside. It hops to the open door, spreads its wings and flies out to the upper right, and as it leaves the cage it turns a bright, glossy red. The empty cage swings gently."""),
})

if __name__ == "__main__":
    name, refs, head, shots = TAKES[int(sys.argv[1])]; nodes = sys.argv[2:]; text = head + "\n\n" + shots
    if not nodes: print(text.format(*[f"[picture: refs/{r}]" for r in refs])); sys.exit()
    assert len(nodes) == len(refs), refs
    parts = []
    for i, bit in enumerate(__import__("re").split(r"\{(\d)\}", text)):
        parts.append({"type": "image_reference", "reference": {"template_node_id": nodes[int(bit)]}} if i % 2 else {"type": "text", "text": bit})
    print(json.dumps(parts, ensure_ascii=False))

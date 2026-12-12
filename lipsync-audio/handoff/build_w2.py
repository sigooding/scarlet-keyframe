import json
R=lambda n:{"type":"image_reference","reference":{"template_node_id":n}}
A=lambda n:{"type":"audio_reference","reference":{"template_node_id":n}}
T=lambda s:{"type":"text","text":s}
P485="nq3pVmVoQxyeZeEtR7HM"; P1025="g8smB2GuzsE9GK7oGK9j"; P486="4uwneP7OeuVEmPgAoAmM"; P515="Pg2OMyF2dC2S1iz3doKo"; P110="B4DuJTLeiWE8UOj2MxXJ"
TR=dict(s62a="rLLlc9X3jVZhbqxhejN2", s62b="qFCIzuyuFRbd95sQgKIr", s83="wx3KP6eyIzD2s0pzUk0T")
SYNC=(" Use it as the take's soundtrack exactly as it is, from 0 seconds. Each line is spoken at exactly its time in it, by the person named, "
      "with that person's lips moving in sync with every syllable: the lips start moving when the voice starts and close when it stops. "
      "Nobody's lips move anywhere else; whoever is not speaking keeps their mouth closed and listens.\n\n")
STREET=("Night, at a small empty pedestrian crossing on a side street in central Tokyo, Japan. It is raining: rain falls steadily through the light, the street and the zebra crossing are wet and shining, "
  "and the red pedestrian signal across the road reflects in long red streaks on the wet asphalt. Dark office buildings with closed shutters, a few street lights. "
  "Vera and Jack stand at the kerb under his cheap clear plastic umbrella, which Jack holds over them both; raindrops bead and run on it.\n\n"
  "Vera is a woman in her thirties with a blonde bob, in a black wool coat over a cream roll-neck jumper. Jack is a man in his late forties with dark, swept-back hair going grey and stubble, "
  "in a long black overcoat over an open-collared white shirt. ")
STREET_END=("Voices: only the two voices in the dialogue track, at its times. Sound: steady rain drumming on the plastic umbrella and falling on the wet street, distant traffic hiss on wet roads. No music.\n\n"
  "Keep both faces, hair and clothes exactly as in the references. Nobody else on the street. No text anywhere. ")
takes={}
takes["s62a"]=[T("A quiet, tender dialogue scene from a feature film: one continuous 16-second shot, no cuts. Jack asks Vera to dinner.\n\n"+STREET+
  "They stand as in the picture: Vera on the left, Jack on the right.\n\nReferences:\n"),
 R(P485),T(" is the street, both people, and the framing of the shot: the two of them standing close under the clear umbrella at the kerb, Vera on the left, Jack on the right, the red signal behind them.\n"),
 A(TR["s62a"]),T(" is the scene's dialogue: Jack's and Vera's own voices over the sound of the rain and the street."+SYNC+
 "The shot [0-16s]: framed as "),R(P485),T(", the camera still, one continuous shot. They wait for the signal in the falling rain. Jack turns to her. From 4.2 to 7.0 seconds Jack says: \"Tomorrow night. Will you have dinner with me?\" "
 "She looks at him, surprised. From 8.9 to 10.0 seconds Vera says: \"Like a date?\" From 10.5 to 11.7 seconds Jack says: \"Like a date.\" From 12.0 to 14.2 seconds Vera says: \"Jack, my sister —\" and breaks off. "
 "Jack looks at her, his mouth closed, and the rain keeps falling around them to the end.\n\n"+STREET_END+"The camera stays still.")]
takes["s62b"]=[T("A quiet, tender dialogue scene from a feature film: one 19-second take with a hard cut between two shots. Jack has just asked Vera to dinner, and she has started to say that her sister is still missing.\n\n"+STREET+
  "In every shot they stand as in the pictures: Vera on the left, Jack on the right.\n\nReferences:\n"),
 R(P1025),T(" is Jack's face and the framing of Shot 1: his close-up under the umbrella over Vera's shoulder, the back of her blonde head out of focus at the left edge.\n"),
 R(P486),T(" is Vera's face and the framing of Shot 2: her close-up under the umbrella over Jack's shoulder, his shoulder and the umbrella's handle at the right edge.\n"),
 A(TR["s62b"]),T(" is the scene's dialogue: Jack's and Vera's own voices over the sound of the rain and the street."+SYNC+
 "Shot 1 [0-8.6s]: framed as "),R(P1025),T(", the camera still. The take opens with Jack already speaking: from 0.0 to 0.9 seconds he says quietly: \"I know.\" From 1.3 to 8.1 seconds he says earnestly: "
 "\"There's something I need to tell you. I want to tell you properly. Not in an office. Not on a train.\" Then he waits for her answer, his mouth closed.\n\n"
 "Shot 2 [8.6-19s]: Hard cut to Vera's close-up, framed as "),R(P486),T(", the camera still. She searches his face, and whatever she finds there makes her smile, properly, for the first time. "
 "From 10.2 to 11.5 seconds Vera says: \"Okay.\" From 11.8 to 16.2 seconds Jack, off-screen at the right edge, says: \"The old hotel by the station. The lounge. Ten o'clock.\" "
 "She keeps smiling, her mouth closed while he speaks. From 16.5 to 17.8 seconds Vera says softly: \"Ten o'clock.\" Then they stay there under the umbrella in the falling rain to the end.\n\n"+STREET_END+"The camera stays still in both shots.")]
takes["s83"]=[T("A cold, quiet dialogue scene from a feature film: one 33-second take with a hard cut between two shots. Vera has come to see Kurose, the powerful old chairman she believes ruined her father.\n\n"
 "Day, in Kurose's office on the fortieth floor of a tower in central Tokyo, Japan. Floor-to-ceiling windows; outside it is raining, rain runs down the glass, and grey Tokyo stretches endless below under a low grey sky. "
 "A wide dark wooden desk with a black leather chair, a dark iron teapot and a white tea cup on a saucer. Soft, grey daylight.\n\n"
 "Kurose is a Japanese man in his seventies with swept-back silver hair, in a beautiful dark navy suit, white shirt and dark tie: courteous, curious, with the stillness of a man who has never had to hurry. "
 "Vera is a woman in her thirties with blonde hair tied back in a low bun, in a plain dark navy coat; she sits in a chair across the desk from him with her back to the camera. "
 "In every shot they are placed as in the pictures: Vera's back and shoulder on the left, Kurose behind the desk facing the camera.\n\nReferences:\n"),
 R(P515),T(" is the office, both people, and the framing of Shot 1: over Vera's shoulder onto Kurose as he pours tea into a white cup from the iron teapot.\n"),
 R(P110),T(" is the framing of Shot 2: a little wider over Vera's shoulder, Kurose sitting back behind the desk with his hands folded, the teapot and the cup in front of him.\n"),
 A(TR["s83"]),T(" is the scene's dialogue: Kurose's and Vera's own voices over the hush of the office."+SYNC+
 "Shot 1 [0-16.5s]: framed as "),R(P515),T(", the camera still. Kurose pours her tea himself, unhurried, and sets the teapot down. From 1.6 to 7.6 seconds he says gently: \"When my secretary said the daughter of Daniel Voss wanted to see me, I didn't believe her.\" "
 "From 8.5 to 14.6 seconds he says evenly, looking at her: \"He sat where you're sitting. He looked at me the way you are. As if I'd done something.\" From 15.1 to 16.2 seconds Vera, her back to the camera, says evenly: \"Did you?\"\n\n"
 "Shot 2 [16.5-33s]: Hard cut to the wider view over her shoulder, framed as "),R(P110),T(", the camera still. Vera doesn't touch the tea. From 16.5 to 29.8 seconds Kurose says calmly, sitting back with his hands folded: "
 "\"To him? I don't remember. Your father was a good man, Miss Voss. I mean that sincerely. There are not many. Good men are very expensive.\" A pause. From 31.0 to 32.8 seconds he says calmly: \"What is it you want?\" Then he waits, still, to the end.\n\n"
 "Voices: only the two voices in the dialogue track, at its times. Sound: the deep hush of a high-rise office, faint rain against the glass. No music.\n\n"
 "Keep both people's faces, hair and clothes exactly as in the references. Nobody else in the room. No text anywhere. The camera stays still in both shots.")]
for k,v in takes.items():
    open(f'/tmp/claude-0/s/839781452299/scratchpad/hw/batch/w2/{k}.json','w').write(json.dumps(v,ensure_ascii=False))
    refs=[]
    for p in v:
        if p['type']=='image_reference' and p['reference']['template_node_id'] not in refs: refs.append(p['reference']['template_node_id'])
    print(k,'chars',len(''.join(p['text'] if p['type']=='text' else '@REF' for p in v)),'images',refs)

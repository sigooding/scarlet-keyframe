# Draws plan-1.jpg and plan-2.jpg: one card per shot of the raid (26 Dec 2026). S and P point at the session scratch folder that held the crops: change them first. shot.cjs was a Playwright full-page screenshot, 1000 px wide at scale 2.
import html, json, os
S='/tmp/claude-0/s/839781452299/scratchpad/raid/plan'
R='/home/user/scarlet-keyframe/public/film/img/festival/inn-raid/'
P=S+'/'
TAKES={
 'T1':('Take 1','They arrive','#6fa3e0',9,5450,'front of the inn, his window, the masked man, the cars'),
 'T2':('Take 2','The lobby, lights on','#e8a53a',12,7270,'the empty lobby and stairs (we have both), the masked man, Mr. Noda'),
 'T3':('Take 3','Upstairs and out of the window','#b592ea',15,9090,'corridor both ways, bath both ways, tin roof, the yard side, Jack, the masked man'),
 'T4':('Take 4','The kitchen and the pantry','#3fbfb4',18,10910,'kitchen, pantry lit and dark, Jack, Mrs. Noda, Mr. Noda'),
 'T5':('Take 5','The lobby in the dark','#ec7f9c',16,9700,'lobby lit and dark, drinks machine, the switch, the phone, Jack, the masked man'),
 'T6':('Take 6','The yard and the gate','#c3cc4e',14,8480,'yard and pickup, the lamp side, the broken gate, the track, Jack, the masked man'),
}
# n, clock, seconds, take, picture, what happens, line, camera, tag
C=[
 ('39:22',3.9,'T1',R+'01-three-black-cars.jpg','Three black cars turn in off the road, one behind the other.','','Low and wide from the roadside. Still.',''),
 ('39:26',2.8,'PAID',P+'E-wake.jpg','Headlights sweep the room. Jack wakes and looks to the window.','','Already filmed, from the December take.',''),
 ('39:28',3.0,'T1',R+'03-two-masked-men.jpg','From his window: two masked men walk to the door below.','','His view, down past the curtain. A slow push in.',''),
 ('39:31',2.2,'T1',R+'04-they-split.jpg','They split up. Two go in. The third walks past Jack’s car and round the side.','','Eye level, between the cars. Still.',''),
 ('39:34',2.0,'PAID',P+'E-receipts.jpg','He takes the receipts off the table and goes.','','Already filmed, from the December take.',''),
 ('39:36',3.2,'T2',R+'06-two-walk-in.jpg','Two masked men walk in out of the rain. Mr. Noda is dozing behind the counter.','','Wide, from the far end of the lobby. Still.',''),
 ('39:39',2.8,'T2',P+'07-crop.jpg','Mr. Noda half gets up, one hand raised, polite.','Mr. Noda: “We’re closed —”','On him alone, across the counter.','No gunman’s back in the way now'),
 ('39:42',2.2,'T2',R+'08-into-the-ceiling.jpg','A burst into the ceiling. Plaster rains down and Mr. Noda drops.','','Low, looking up at the lamp and the counter.','The gun goes out of the top of the picture'),
 ('39:44',1.8,'T2',R+'09-key-case-shatters.jpg','The key case bursts. Keys and glass fall past the pink phone.','','Close on the wall, nobody in it.',''),
 ('39:46',1.8,'T2',R+'10-boots-on-the-stairs.jpg','Boots on the stairs: the leader goes up.','','From the bottom step, low.',''),
 ('39:48',2.2,'T3',R+'11-toward-the-bath.jpg','Jack goes the other way, to the bath.','','Behind him, following down the corridor.',''),
 ('39:50',2.2,'T3',R+'12-the-screens-burst.jpg','Shots tear the paper screens open beside him, one after another.','','Ahead of him, drawing back as he comes at us.',''),
 ('39:52',1.6,'T3',R+'13-bathroom-door.jpg','Into the bathroom. He bolts the door.','','From the corner by the tub.',''),
 ('39:54',2.2,'T3',R+'14-wont-move.jpg','Up on the tub. Once. Twice. The window won’t move.','','Behind him, chest height.',''),
 ('39:56',2.0,'T3',R+'15-window-gives.jpg','The third time, it bursts out into the rain.','','Outside, from the tin roof.',''),
 ('39:58',2.2,'T3',R+'16-wet-tin.jpg','Down the wet tin. He catches the gutter.','','Wide, level with the roof.',''),
 ('after 16',2.4,'T3',P+'3d-under-the-eave.png','He presses flat under the edge of the roof. Above him the leader leans out, sees nobody and goes back in.','','From the yard: both of them in one picture.','New shot: why nobody follows him'),
 ('40:00',2.4,'T4',R+'17-kitchen-back-door.jpg','In at the back door, soaked. Mrs. Noda is crouched by the stove.','','Wide, down the kitchen.',''),
 ('40:03',3.9,'T4',P+'18-crop.jpg','He has got her into the pantry and crouches in its doorway.','Jack: “Stay. Whatever you hear.”','From where she sits, on him alone.','Her head no longer blocks him'),
 ('40:06',3.2,'T4',P+'3d-my-husband.png','Mrs. Noda on the pantry floor among the jars, looking up at him.','Mrs. Noda: “My husband —”','On her alone, from the doorway.','Remade: the old clip shows another kitchen'),
 ('40:10',3.7,'T4',R+'19-ill-get-him.jpg','He stands, looks back once, and shuts the door.','Jack: “I’ll get him.”','Low, looking up at him.',''),
 ('40:13',2.4,'T5',R+'20-one-gunman-in-the-lobby.jpg','One gunman by the doors, looking out. Mr. Noda behind the counter. Jack at the corner.','','Wide, from the far end.',''),
 ('40:16',1.6,'T5',R+'21-kills-the-lights.jpg','Jack kills the lights.','','Close on him and the switch, then black.',''),
 ('40:17',2.0,'T5',P+'3d-flicker.png','The gunman fires blind. The flashes light Jack’s face and chips fly off the corner beside him.','','We stay on Jack, crouched low.','Changed: on Jack, not on the gun'),
 ('40:19',2.8,'T5',R+'23-thank-you-very-much.jpg','The drinks machine blinks back on by itself. The gunman spins round to it.','Drinks machine: “Thank you very much.”','Low, across the dark lobby.',''),
 ('40:22',2.0,'T5',R+'24-has-him.jpg','In that half second Jack has him. The gun skids away under the chairs.','','Closer, side on, lit by the machine.',''),
 ('40:24',2.0,'T5',R+'25-payphone-rings.jpg','The pink payphone starts to ring, beside the broken key case.','','Close and still.',''),
 ('40:26',2.0,'T4',R+'26-together-in-the-dark.jpg','The old couple, together in the dark.','','From the kitchen. Still.',''),
 ('40:28',2.7,'T4',R+'27-im-sorry.jpg','Jack in the pantry doorway, the phone ringing far off.','Jack: “I’m sorry.”','From where they sit, looking up.',''),
 ('40:31',2.0,'T6',R+'28-through-the-mud.jpg','Out through the mud. The third man comes round the corner behind him, and shots kick the mud up at his feet.','','Low by the pickup’s wheel. He runs at us.',''),
 ('40:33',2.2,'T6',R+'29-behind-the-truck.jpg','He dives behind the pickup. Holes punch through its side.','','Low and wide, under the yard lamp.',''),
 ('40:35',2.4,'PAID',P+'truck-1.2.jpg','The key. The engine coughs and dies.','','Already filmed: one unbroken clip covers 32 to 35.','Needs your OK'),
 ('40:37',1.4,'PAID',P+'truck-2.6.jpg','A round comes through the windscreen.','','The same clip.',''),
 ('40:39',4.0,'PAID',P+'truck-5.5.jpg','Flat on the seat, he keeps turning the key.','Jack: “Come on. Come on.”','The same clip. It says the film’s own line, in step.',''),
 ('40:43',1.8,'PAID',P+'truck-9.4.jpg','It catches. He is up at the wheel.','','The same clip.',''),
 ('40:45',2.2,'T6',R+'33-through-the-gate.jpg','Through the farm gate. A plank smashes the cracked windscreen.','','Outside the gate. It comes at us and past.','Explains the cut on his head later'),
 ('40:47',3.0,'T6',R+'34-they-dont-chase.jpg','Three masked men at the broken gate. They don’t chase him.','','Behind them, tail lights shrinking.',''),
 ('40:50',4.4,'T6',R+'35-hes-gone.jpg','The leader on the phone. Behind him, one man holds a sore shoulder.','Leader: “He’s gone. He has what she gave him.”','Slow push in on his eyes.',''),
 ('40:54',2.8,'T5',R+'36-still-ringing.jpg','Inside, the payphone is still ringing.','','The lobby from the far end, empty.',''),
]
def esc(s): return html.escape(s,quote=False)
def card(n,c):
    clock,secs,take,pic,what,line,cam,tag=c
    col='#58d08a' if take=='PAID' else TAKES[take][2]
    lab='Already paid for' if take=='PAID' else TAKES[take][0]
    return f'''<div class="card" style="--c:{col}"><div class="pic"><img src="file://{pic}"><span class="badge">{lab}</span><span class="num">{n}</span></div>
<div class="b"><div class="t">{esc(clock)} · {secs:.1f} s</div><div class="w">{esc(what)}</div>{f'<div class="l">{esc(line)}</div>' if line else ''}<div class="c">{esc(cam)}</div>{f'<div class="tag">{esc(tag)}</div>' if tag else ''}</div></div>'''
CSS='''body{margin:0;background:#121212;color:#e4e0d8;font:14px/1.35 "DejaVu Sans",sans-serif;width:1000px}
h1{font-size:24px;margin:0 0 4px;color:#fff} header{padding:20px 20px 4px} .sub{color:#bdb6a6;margin:0 0 12px}
table{border-collapse:collapse;width:100%;margin:6px 0 4px} td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #2c2c2c;vertical-align:top} th{color:#9a958a;font-weight:normal;font-size:12px}
td.n{text-align:right;white-space:nowrap} td:first-child{white-space:nowrap} th.n{text-align:right} .chip{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px;vertical-align:-1px}
tr.tot td{color:#fff;font-weight:bold;border-bottom:0}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:12px 20px 20px}
.card{background:#1c1c1c;border-radius:8px;overflow:hidden;border:2px solid var(--c)}
.pic{position:relative} .pic img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000}
.badge{position:absolute;left:0;top:0;background:var(--c);color:#111;font-weight:bold;font-size:12px;padding:3px 8px;border-radius:0 0 7px 0}
.num{position:absolute;right:6px;top:5px;color:#fff;font-weight:bold;font-size:15px;background:rgba(0,0,0,.65);padding:1px 7px;border-radius:10px}
.b{padding:8px 10px 10px} .t{color:#9a958a;font-size:12px} .w{margin-top:3px} .l{margin-top:4px;color:#ffe1a3;font-weight:bold} .c{margin-top:4px;color:#a9c3d8;font-size:13px}
.tag{margin-top:6px;color:#111;background:#ffe1a3;display:inline-block;padding:2px 7px;border-radius:4px;font-size:12px;font-weight:bold}'''
def table():
    def shots(t): return sum(1 for c in C if c[2]==t)
    rows=''.join(f'<tr><td><span class="chip" style="background:{v[2]}"></span>{v[0]}</td><td>{esc(v[1])}</td><td class="n">{shots(k)}</td><td class="n">{v[3]} s</td><td class="n">{v[4]:,}</td><td>{esc(v[5])}</td></tr>' for k,v in TAKES.items())
    vid=sum(v[4] for v in TAKES.values()); secs=sum(v[3] for v in TAKES.values()); pics=2060
    return f'''<table><tr><th>Take</th><th>What it films</th><th class="n">Shots</th><th class="n">Length</th><th class="n">Credits</th><th>Pictures it sends (places empty, people on their own)</th></tr>{rows}
<tr><td><span class="chip" style="background:#58d08a"></span>Paid for</td><td>Waking, the receipts, the truck cab</td><td class="n">6</td><td class="n">14 s</td><td class="n">0</td><td>nothing to make</td></tr>
<tr><td></td><td>Three picture sheets</td><td class="n"></td><td class="n"></td><td class="n">{pics:,}</td><td>18 empty places made from the film’s own stills; the masked man from every side; Mr. Noda; the cars</td></tr>
<tr class="tot"><td>Total</td><td></td><td class="n">39</td><td class="n">{secs} s new</td><td class="n">about {round((vid+pics)/1000)*1000:,}</td><td></td></tr></table>'''
def page(title,sub,cards,start,withtable):
    return f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><header><h1>{esc(title)}</h1><p class="sub">{esc(sub)}</p>{table() if withtable else ""}</header><div class="grid">'+''.join(card(start+i,c) for i,c in enumerate(cards))+'</div>'
if __name__=='__main__':
    n=17
    open(P+'p1.html','w').write(page('The inn raid, part 1: the cars to the tin roof','Every shot in film order. The colour is the take it is filmed in. Rain in every outside shot. Pictures are the stand-ins and only show the idea; the blocky ones are 3D sketches.',C[:n],1,True))
    open(P+'p2.html','w').write(page('The inn raid, part 2: the kitchen to the payphone','Same colours as part 1.',C[n:],n+1,False))
    print(len(C), {t:round(sum(c[1] for c in C if c[2]==t),1) for t in list(TAKES)+['PAID']}, sum(v[4] for v in TAKES.values()))

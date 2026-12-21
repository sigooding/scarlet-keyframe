import sys; sys.path.insert(0,"/tmp/claude-0/s/839781452299/scratchpad/s6/passport")
from common import *
H=Hall(); out={}
for f in sorted(H):
    q=cv2.perspectiveTransform(RC.reshape(-1,1,2),H[f]@Hc).reshape(-1,2)
    out[f]=q.round(1).tolist()
    print(f, " ".join(f"({x:.0f},{y:.0f})" for x,y in q))
json.dump(out,open(f"{W}/quads-auto.json","w"))

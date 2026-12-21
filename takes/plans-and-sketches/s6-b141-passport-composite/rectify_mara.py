# Step 0a: lift Mara's photo out of the b145 still (Vera's hand on it) and square it to the card size (436x524).
import cv2, numpy as np
W="/tmp/claude-0/s/839781452299/scratchpad/s6/passport"
im=cv2.imread("public/film/img/festival/s6/325-squared-to-the-corner-r1.jpg")   # run from the repo root
src=np.float32([[804,462],[1011,394],[1114,635],[907,704]])                       # the photo's corners in the still
w,h=436,524
M=cv2.getPerspectiveTransform(src,np.float32([[0,0],[w,0],[w,h],[0,h]]))
cv2.imwrite(f"{W}/mara-rect-raw.png",cv2.warpPerspective(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE))

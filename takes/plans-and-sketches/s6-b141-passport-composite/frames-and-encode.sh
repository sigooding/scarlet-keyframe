# Step 1: the take's frames 189-246 as PNGs (seek a hair before the frame, or ffmpeg lands one frame late).
W=/tmp/claude-0/s/839781452299/scratchpad/s6/passport
mkdir -p $W/frames
ffmpeg -v error -y -ss $(python3 -c "print(189/24-0.004)") -i takes/happywan-scene-6/s6-take2b-b137-b141fc1-17s.mp4 \
  -frames:v 58 -start_number 189 $W/frames/%04d.png
# Last step: frames 191-243 (the take's own insert), the composites for 212-240, encoded like the installers do.
mkdir -p $W/seq
for f in $(seq 191 243); do n=$(printf %04d $f)
  if [ $f -ge 212 ] && [ $f -le 240 ]; then cp $W/out4/$n.png $W/seq/$n.png; else cp $W/frames/$n.png $W/seq/$n.png; fi
done
ffmpeg -v error -y -framerate 24 -start_number 191 -i $W/seq/%04d.png -vf "scale=1920:1080:flags=lanczos,fps=24" -frames:v 53 \
  -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -movflags +faststart -an public/film/video/festival/s6-passport-photo-mara.mp4

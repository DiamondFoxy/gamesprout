#!/usr/bin/env bash
# Starts a Linux build on a virtual screen, opens a lesson, and plays its video.
# Use: linux-smoke.sh <program> <folder for pictures>
"$1" > $2/run.log 2>&1 &
pid=$!
window="$(timeout 90 xdotool search --sync --onlyvisible --name "GameSprout" | head -1)"
echo "window=$window"
sleep 12
import -window root $2/screen.png
# A lesson with a picture and a video, which are installed beside the program.
xdotool windowfocus --sync "$window"
xdotool mousemove 485 794 click 1
sleep 3
import -window root $2/guest.png
xdotool key ctrl+k
sleep 2
xdotool type "Draw a gray level"
sleep 3
import -window root $2/search.png
xdotool key Return
sleep 6
# "Skip guide"
xdotool mousemove 535 621 click 1
sleep 1
for part in 1 2 3 4 5 6; do
  import -window root $2/lesson-$part.png
  if [ $part = 4 ]; then
    xdotool mousemove 697 485 click 1
    sleep 8
    import -window root $2/video.png
  fi
  xdotool mousemove 800 500 click --repeat 5 --delay 60 5
  sleep 3
done
ls /usr/lib/*/media 2>/dev/null | head
if kill -0 $pid 2>/dev/null; then echo "still running"; else echo "exited"; fi
ps -eo pid,comm,args | grep -i -E "webkit|game-dev" | grep -v grep
kill $pid 2>/dev/null
# How much of the screen is drawn: a blank or white page has almost no colours.
echo "colours=$(convert $2/screen.png -format %k info:)"

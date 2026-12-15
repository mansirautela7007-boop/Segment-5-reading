#!/bin/bash
# Opens Segment 5 · Reading Signs. Runs a tiny local web server. Close this window to stop it.
# The server starts one folder up, so the Original / Seg 6 design switch can also reach the original page.
cd "$(dirname "$0")/.."
PORT=8465
if ! lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
  sleep 1
fi
open "http://localhost:$PORT/Segment-5---Reading-Signs/index.html?v=$(date +%s)"
echo "Segment 5 is running on http://localhost:$PORT. Leave this window open while you use it."
wait

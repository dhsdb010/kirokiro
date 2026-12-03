#!/usr/bin/env bash
# Rebuild ONLY the arena Minecraft server on another version. Other servers are untouched.
# Usage: MC_VERSION=1.21.11 ONLINE_MODE=false bash deploy/rebuild-mc.sh
# The old world is moved to world-<stamp>.bak, not deleted.
set -euo pipefail
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
MC_DIR="${MC_DIR:-$HOME/arena-mc}"
ARENA_DIR="${ARENA_DIR:-$HOME/kirokiro}"
: "${MC_VERSION:?set MC_VERSION}"
ONLINE_MODE="${ONLINE_MODE:-true}"

systemctl --user stop arena-mc.service
cd "$MC_DIR"
[ -d world ] && mv world "world-$(date +%Y%m%d-%H%M%S).bak"
rm -f server.jar
python3 - "$MC_VERSION" <<'PY'
import json, sys, urllib.request
get = lambda u: json.load(urllib.request.urlopen(u, timeout=30))
m = get("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json")
v = next(x for x in m["versions"] if x["id"] == sys.argv[1])
url = get(v["url"])["downloads"]["server"]["url"]
open("server.jar", "wb").write(urllib.request.urlopen(url, timeout=120).read())
print("downloaded Minecraft", sys.argv[1])
PY
if grep -q '^online-mode=' server.properties; then
  sed -i "s/^online-mode=.*/online-mode=$ONLINE_MODE/" server.properties
else
  echo "online-mode=$ONLINE_MODE" >> server.properties
fi
mkdir -p world/datapacks
cp -r "$ARENA_DIR/datapack" world/datapacks/arena
systemctl --user start arena-mc.service
for _ in $(seq 1 60); do grep -q 'Done (' logs/latest.log 2>/dev/null && break; sleep 2; done
grep -E 'Starting minecraft server version|Done \(|WARN|ERROR' logs/latest.log | cut -c1-160 | head

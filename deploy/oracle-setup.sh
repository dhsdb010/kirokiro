#!/usr/bin/env bash
# Frankenstein's Arena: one-shot setup for an Ubuntu server (Oracle Cloud, ARM or x86).
# Run as a normal user with sudo (not root):
#   ACCEPT_EULA=yes bash deploy/oracle-setup.sh
# Optional: MC_VERSION=1.21.9  MC_MEM=3072M  MC_PORT=25570  ARENA_DIR=$HOME/kirokiro  MC_DIR=$HOME/arena-mc
#
# What it does: installs Node, downloads the Minecraft server, installs the datapack,
# installs SpacetimeDB, publishes the module, and runs all three as systemd USER services.
# Only the game port (default 25570, so it never clashes with a server already on 25565) is opened.
# RCON (25575), SpacetimeDB (3000) and the page (8787) stay closed.
set -euo pipefail

[ "$(id -u)" -ne 0 ] || { echo "Run as a normal user, not root."; exit 1; }
[ "${ACCEPT_EULA:-}" = "yes" ] || { echo "Read https://aka.ms/MinecraftEULA, then run again with ACCEPT_EULA=yes"; exit 1; }

ARENA_DIR="${ARENA_DIR:-$HOME/kirokiro}"
MC_DIR="${MC_DIR:-$HOME/arena-mc}"
MC_PORT="${MC_PORT:-25570}"
ENV_FILE="$HOME/.arena.env"
say() { printf '\n== %s\n' "$*"; }

say "1. Packages (Java 21, Git, curl, python3)"
# Touch apt only if something is missing (a stuck apt on the box must not block us).
NEED=""
for c in git curl python3; do command -v "$c" >/dev/null || NEED="$NEED $c"; done
command -v netfilter-persistent >/dev/null || NEED="$NEED iptables-persistent"
# Keep an existing Java 21+ (other servers may use it). Install 21 only if missing or older.
JV=$(java -version 2>&1 | sed -n '1s/.*"\([0-9]*\).*/\1/p')
if [ -z "${JV:-}" ] || [ "$JV" -lt 21 ]; then NEED="$NEED openjdk-21-jre-headless"; fi
if [ -n "$NEED" ]; then sudo apt-get update -y && sudo apt-get install -y $NEED; fi
java -version 2>&1 | head -1

say "2. Node 22 (user-level tarball, no apt)"
NODE_DIR="$HOME/.local/node22"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  case "$(uname -m)" in aarch64|arm64) NA=arm64 ;; x86_64) NA=x64 ;; *) echo "unknown arch"; exit 1 ;; esac
  V=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep -o "node-v[0-9.]*-linux-$NA.tar.xz" | head -1)
  mkdir -p "$NODE_DIR" && curl -fsSL "https://nodejs.org/dist/latest-v22.x/$V" | tar -xJ -C "$NODE_DIR" --strip-components=1
  mkdir -p "$HOME/.local/bin" && ln -sf "$NODE_DIR/bin/node" "$HOME/.local/bin/node" && ln -sf "$NODE_DIR/bin/npm" "$HOME/.local/bin/npm"
fi
export PATH="$HOME/.local/bin:$NODE_DIR/bin:$PATH"
node -v

say "3. Repo"
if [ -d "$ARENA_DIR/.git" ]; then git -C "$ARENA_DIR" pull --ff-only; else git clone https://github.com/dhsdb010/kirokiro.git "$ARENA_DIR"; fi

say "4. Secrets file (RCON password made once, never printed)"
if [ ! -f "$ENV_FILE" ]; then
  umask 077
  printf 'RCON_PASSWORD=%s\nMC_LOG=%s/logs/latest.log\n# Optional Director model:\n#LLM_URL=\n#LLM_API_KEY=\n#LLM_MODEL=\n' \
    "$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 24)" "$MC_DIR" > "$ENV_FILE"
fi
chmod 600 "$ENV_FILE"
# shellcheck disable=SC1090
. "$ENV_FILE"

say "5. Minecraft server jar"
mkdir -p "$MC_DIR/world/datapacks" && cd "$MC_DIR"
if [ ! -f server.jar ]; then
  python3 - "${MC_VERSION:-}" <<'PY'
import json, sys, urllib.request
get = lambda u: json.load(urllib.request.urlopen(u, timeout=30))
m = get("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json")
want = sys.argv[1] or m["latest"]["release"]
v = next(x for x in m["versions"] if x["id"] == want)
url = get(v["url"])["downloads"]["server"]["url"]
open("server.jar", "wb").write(urllib.request.urlopen(url, timeout=120).read())
print("downloaded Minecraft", want)
PY
fi
echo "eula=true" > eula.txt
if [ ! -f server.properties ]; then
  printf 'server-port=%s\nenable-rcon=true\nrcon.port=25575\nrcon.password=%s\nbroadcast-rcon-to-ops=false\n' "$MC_PORT" "$RCON_PASSWORD" > server.properties
  chmod 600 server.properties
fi

say "6. Datapack"
rm -rf "$MC_DIR/world/datapacks/arena"
cp -r "$ARENA_DIR/datapack" "$MC_DIR/world/datapacks/arena"

say "7. SpacetimeDB"
if ! command -v spacetime >/dev/null && [ ! -x "$HOME/.local/bin/spacetime" ]; then
  curl -sSf https://install.spacetimedb.com | sh -s -- -y || curl -sSf https://install.spacetimedb.com | sh
fi
export PATH="$HOME/.local/bin:$HOME/.spacetime/bin:$PATH"
SPACETIME="$(command -v spacetime)"
"$SPACETIME" --version 2>&1 | head -1

say "8. Services (systemd user units)"
sudo loginctl enable-linger "$USER"
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
U="$HOME/.config/systemd/user"; mkdir -p "$U"
MEM_MB=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
MC_MEM="${MC_MEM:-$(( MEM_MB / 4 > 3072 ? 3072 : MEM_MB / 4 ))M}"

cat > "$U/arena-mc.service" <<EOF
[Unit]
Description=Minecraft server (Arena)
[Service]
WorkingDirectory=$MC_DIR
ExecStart=/usr/bin/java -Xms512M -Xmx$MC_MEM -jar server.jar nogui
Restart=on-failure
[Install]
WantedBy=default.target
EOF

cat > "$U/arena-db.service" <<EOF
[Unit]
Description=SpacetimeDB (Arena, localhost only)
[Service]
Environment=PATH=$HOME/.local/bin:$HOME/.spacetime/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=$SPACETIME start --listen-addr 127.0.0.1:3000
Restart=on-failure
[Install]
WantedBy=default.target
EOF

cat > "$U/arena-bridge.service" <<EOF
[Unit]
Description=Arena bridge and dashboard (localhost only)
After=arena-db.service arena-mc.service
[Service]
WorkingDirectory=$ARENA_DIR
EnvironmentFile=$ENV_FILE
ExecStart=$(command -v node) bridge/src/index.ts
Restart=always
RestartSec=3
[Install]
WantedBy=default.target
EOF

systemctl --user daemon-reload
systemctl --user enable --now arena-db.service arena-mc.service
sleep 8

say "9. Publish the database module"
( cd "$ARENA_DIR/spacetimedb" && npm install --no-audit --no-fund )
( cd "$ARENA_DIR" && "$SPACETIME" publish arena --server local -y )
systemctl --user enable --now arena-bridge.service

say "10. Firewall: open ONLY the game port $MC_PORT"
sudo iptables -C INPUT -p tcp --dport "$MC_PORT" -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp --dport "$MC_PORT" -j ACCEPT
sudo netfilter-persistent save

cat <<MSG

DONE. Check:  systemctl --user status arena-mc arena-db arena-bridge
Logs:         journalctl --user -u arena-bridge -f      and      tail -f $MC_DIR/logs/latest.log

STILL TO DO BY HAND
 1. Oracle Console -> your instance -> VCN -> Security List: add an ingress rule, TCP, port $MC_PORT only.
    Do NOT open 25575, 3000 or 8787.
 2. From your laptop, view the dashboard through a tunnel:
      ssh -L 8787:127.0.0.1:8787 <user>@<server-ip>      then open http://127.0.0.1:8787
 3. In the game (as an op; run 'op <yourname>' in the server console first):
      /reload      then      /function arena:start
 4. Optional LLM for the Director: edit $ENV_FILE, then: systemctl --user restart arena-bridge
 To update later:  git -C $ARENA_DIR pull && cp -r $ARENA_DIR/datapack/. $MC_DIR/world/datapacks/arena/ && systemctl --user restart arena-bridge
MSG

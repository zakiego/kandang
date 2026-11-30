#!/usr/bin/env bash
# Remakes the docs images from a real run, in a throwaway OrbStack machine.
#
#   bash scripts/docs-screenshots.sh
#
# It creates a new machine named kandang-shots-<random hex>, deploys this
# checkout into it, sends four requests from inside the machine, renders three
# terminal captures and the returned chart, then deletes the machine. It only
# uses made-up data (scripts/docs-screenshots/sales.csv and chart.py), never
# touches another machine, and the token never leaves the throwaway machine.
#
# The site is dark only, so every image is dark and there is no light variant or theme swap.
#
# Writes apps/site/public/docs/docs-quickstart-chart.png,
# docs-quickstart-terminal.png, docs-mcp-terminal.png and docs-sandbox-terminal.png.
set -euo pipefail

repo="$(cd "$(dirname "$0")/.." && pwd)"
cd "$repo"
helper="$repo/scripts/docs-screenshots/helper.ts"
images="$repo/apps/site/public/docs"
session="kandang-docs-shots"

name="kandang-shots-$(od -An -N3 -tx1 /dev/urandom | tr -d ' \n')"
if ! [[ "$name" =~ ^kandang-shots-[0-9a-f]+$ ]]; then
  echo "docs-screenshots: refusing machine name $name" >&2
  exit 2
fi

for tool in orb go docker node agent-browser; do
  command -v "$tool" >/dev/null || { echo "docs-screenshots: $tool not found" >&2; exit 1; }
done

if orb info "$name" >/dev/null 2>&1; then
  echo "docs-screenshots: machine $name already exists; it isn't ours, so nothing was touched" >&2
  exit 1
fi

# About 3 GB of use (image build, rootfs, machine) on top of a 5 GB floor.
free_kib="$(df -k /System/Volumes/Data | awk 'NR == 2 { print $4 }')"
if [ "$free_kib" -lt $((8 * 1024 * 1024)) ]; then
  echo "docs-screenshots: only $((free_kib / 1024 / 1024)) GB free on /System/Volumes/Data, need 8 GB" >&2
  exit 1
fi

work="$(mktemp -d)"
created=""

cleanup() {
  agent-browser --session "$session" close >/dev/null 2>&1 || true
  if [ -n "$created" ]; then
    # Warn only when the machine is still there: if `orb create` failed,
    # there is nothing to delete.
    if ! orb delete -f "$name" >/dev/null 2>&1 && orb info "$name" >/dev/null 2>&1; then
      echo "docs-screenshots: couldn't delete $name; remove it with: orb delete -f $name" >&2
    fi
  fi
  rm -rf "$work" || true
}
trap cleanup EXIT

echo "docs-screenshots: creating $name"
created=1
deploy/machine-setup.sh "$name"

# An optional local job lock, skipped when the file isn't there.
if [ -f "$HOME/.claude/hooks/heavy-run.sh" ]; then
  bash "$HOME/.claude/hooks/heavy-run.sh" 'kandang docs screenshots: deploy' "deploy/deploy.sh $name"
else
  deploy/deploy.sh "$name"
fi

# Requests run inside the machine: the token is read there and never printed,
# and nothing on the Mac's localhost is touched.
call() { # call <path> <body file>
  orb -m "$name" -u root bash -c 'curl -sS -m 120 -H "Authorization: Bearer $(cat /etc/kandang/token)" -H "Content-Type: application/json" --data-binary @- "http://127.0.0.1:8080$1"' _ "$1" < "$2"
}

node "$helper" request "$work"
echo "docs-screenshots: sending the four requests"
call /v1/runs "$work/run.json" > "$work/run.response.json"
call /mcp "$work/mcp.json" > "$work/mcp.response.json"
call /v1/runs "$work/net.json" > "$work/net.response.json"
call /v1/runs "$work/timeout.json" > "$work/timeout.response.json"

node "$helper" extract "$work/run.response.json" "$work/chart.png"

# The commands shown are the documented ones, with $KANDANG_URL and $KANDANG_TOKEN.
cat > "$work/run.command.txt" <<'EOF'
curl -s $KANDANG_URL/v1/runs \
  -H "Authorization: Bearer $KANDANG_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @body.json
EOF
cat > "$work/mcp.command.txt" <<'EOF'
curl -s $KANDANG_URL/mcp \
  -H "Authorization: Bearer $KANDANG_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @call.json
EOF
cat > "$work/net.command.txt" <<'EOF'
curl -s $KANDANG_URL/v1/runs \
  -H "Authorization: Bearer $KANDANG_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"language":"python","code":"import socket; socket.create_connection((\"1.1.1.1\", 80), timeout=2)"}'
EOF
cat > "$work/timeout.command.txt" <<'EOF'
curl -s $KANDANG_URL/v1/runs \
  -H "Authorization: Bearer $KANDANG_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"language":"python","code":"while True: pass","timeoutSec":1}'
EOF

node "$helper" html "POST /v1/runs" "$work/run.command.txt" "$work/run.response.json" "$work/quickstart.html"
node "$helper" html "POST /mcp tools/call" "$work/mcp.command.txt" "$work/mcp.response.json" "$work/mcp.html"
node "$helper" html "Two runs that fail on purpose" "$work/net.command.txt" "$work/net.response.json" "$work/sandbox.html" \
  "$work/timeout.command.txt" "$work/timeout.response.json"

# Leak check before anything is written to the repo: no token, machine name or home path.
for page in "$work/quickstart.html" "$work/mcp.html" "$work/sandbox.html"; do
  # Fails closed: anything but the word "clean" (orb failed, no token, a match) stops the script.
  verdict="$(orb -m "$name" -u root bash -c 'token="$(cat /etc/kandang/token)" || exit 1; [ -n "$token" ] || exit 1; if grep -qF -- "$token" -; then echo leak; else echo clean; fi' < "$page" || true)"
  if [ "$verdict" != "clean" ]; then
    echo "docs-screenshots: $(basename "$page") failed the token check (got: ${verdict:-no answer})" >&2
    exit 1
  fi
  if grep -qF -- "$name" "$page" || grep -qF -- "$HOME" "$page"; then
    echo "docs-screenshots: $(basename "$page") contains the machine name or a home path" >&2
    exit 1
  fi
done

echo "docs-screenshots: capturing"
agent-browser --session "$session" --allow-file-access open "file://$work/quickstart.html" >/dev/null
agent-browser --session "$session" set viewport 820 1600 2 >/dev/null
agent-browser --session "$session" open "file://$work/quickstart.html" >/dev/null
# Captures go to the temp dir first, so a failed one leaves the repo's images as they were.
mkdir -p "$work/shots"
agent-browser --session "$session" screenshot .term "$work/shots/docs-quickstart-terminal.png" >/dev/null
agent-browser --session "$session" open "file://$work/mcp.html" >/dev/null
agent-browser --session "$session" screenshot .term "$work/shots/docs-mcp-terminal.png" >/dev/null
agent-browser --session "$session" open "file://$work/sandbox.html" >/dev/null
agent-browser --session "$session" screenshot .term "$work/shots/docs-sandbox-terminal.png" >/dev/null
cp "$work/chart.png" "$work/shots/docs-quickstart-chart.png"
for shot in docs-quickstart-terminal.png docs-mcp-terminal.png docs-sandbox-terminal.png docs-quickstart-chart.png; do
  [ -s "$work/shots/$shot" ] || { echo "docs-screenshots: $shot wasn't captured; the repo's images are unchanged" >&2; exit 1; }
done
cp "$work/shots/"*.png "$images/"

# For the docs text: neither holds a secret.
echo "docs-screenshots: kandang check"
orb -m "$name" -u root /opt/kandang/bin/kandang check || true
node -e 'const r = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); console.log(`docs-screenshots: chart run durationMs ${r.durationMs}, peakMemoryMb ${r.peakMemoryMb}`)' "$work/run.response.json"

echo "docs-screenshots: wrote apps/site/public/docs/docs-quickstart-chart.png apps/site/public/docs/docs-quickstart-terminal.png apps/site/public/docs/docs-mcp-terminal.png apps/site/public/docs/docs-sandbox-terminal.png"

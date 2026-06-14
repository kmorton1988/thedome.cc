#!/bin/bash
# The Dome - Data refresh, rebuild, and deploy
# Run this nightly via cron to keep the site data fresh
# 
# Prerequisites: Node.js, npm, SSH key at /tmp/dome-deploy/do_key_fixed

set -e

PROJECT_DIR="/home/kmisterk/projects/the-dome-site"
SSH_KEY="/home/kmisterk/.ssh/id_ed25519"
SSH_HOST="root@dev.thedome.cc"
REMOTE_PATH="/var/www/thedome.cc"

echo "=== The Dome Site Refresh ==="
echo "$(date)"

cd "$PROJECT_DIR"

# 1. Fetch fresh data from Start.gg
echo "[1/4] Fetching data..."
node scripts/fetch-data.js
node scripts/fetch-replays.js

# 2. Rebuild the static site
echo "[2/4] Rebuilding site..."
rm -rf build .svelte-kit
npx vite build

# 3. Deploy to server
echo "[3/4] Deploying to server..."
rsync -avz --delete --exclude 'replay-files' -e "ssh -o StrictHostKeyChecking=no -i $SSH_KEY" \
  "$PROJECT_DIR/build/" "$SSH_HOST:$REMOTE_PATH/"

# 4. Verify
echo "[4/4] Verifying..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://thedome.cc/)
echo "Homepage: HTTP $HTTP_CODE"
echo "=== Done! ==="
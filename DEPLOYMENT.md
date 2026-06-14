# The Dome Website — Deployment Documentation

**Site:** https://thedome.cc  
**Created:** May 15, 2026  
**Stack:** SvelteKit SSG (Static Site Generation) + Nginx + Let's Encrypt SSL  

---

## Server Details

| Item | Value |
|------|-------|
| **Host** | dev.thedome.cc |
| **IP** | DigitalOcean VPS ($6/mo) |
| **OS** | Ubuntu 24.04.4 LTS (Noble) |
| **RAM** | 1GB |
| **Disk** | 24GB (21GB free) |
| **User** | root |
| **SSH Auth** | ED25519 private key (provided by kmisterk) |

## SSH Access

```bash
ssh -i /tmp/dome-deploy/do_key_fixed root@dev.thedome.cc
```

> **Note:** The original key file needs a trailing newline added after `-----END OPENSSH PRIVATE KEY-----`. The fixed version is at `/tmp/dome-deploy/do_key_fixed`.

---

## Site Architecture

```
https://thedome.cc
├── / (Home) — Hero, stats, last event, top 5, recent events
├── /events — All completed + upcoming tournaments
├── /events/[slug] — Individual event page with standings
├── /rankings — Power rankings table with podium
├── /players — Searchable player grid
└── /players/[tag] — Player profile with event history
```

### Tech Stack
- **Framework:** SvelteKit 2 with `@sveltejs/adapter-static`
- **Build:** Vite 5, prerendered HTML pages (85 total)
- **Data:** Start.gg GraphQL API → `site-data.json`
- **Output:** Static HTML/CSS/JS in `/var/www/thedome.cc/`
- **Total Build Size:** 6.3MB (includes brotli/gzip precompressed)

---

## Local Development

### Project Location
```
/home/kmisterk/projects/the-dome-site/
```

### To Run Dev Server
```bash
cd /home/kmisterk/projects/the-dome-site
npm run dev
```

### To Build & Deploy
```bash
cd /home/kmisterk/projects/the-dome-site
npm run build  # builds vite + runs data fetch script
# OR use the full deploy script:
bash deploy.sh
```

### To Manually Deploy
```bash
rsync -avz --delete -e "ssh -i /tmp/dome-deploy/do_key_fixed" \
  /home/kmisterk/projects/the-dome-site/build/ \
  root@dev.thedome.cc:/var/www/thedome.cc/
```

---

## Data Refresh

### Automatic (Cron)
A Hermes cron job runs nightly at **3:00 AM PST** (`0 3 * * *`):
- Fetches all tournament data from Start.gg API
- Rebuilds the site
- rsync's the build to the server
- Verifies the homepage returns 200

**Cron Job ID:** `d8e43eb19b1a` (Hermes cron)

### Manual Data Refresh
```bash
cd /home/kmisterk/projects/the-dome-site
node scripts/fetch-data.js    # Pulls fresh data from Start.gg
rm -rf build .svelte-kit
npx vite build                # Rebuild static site
rsync -avz --delete -e "ssh -i /tmp/dome-deploy/do_key_fixed" \
  build/ root@dev.thedome.cc:/var/www/thedome.cc/
```

### Start.gg API
- **API Key:** `/home/kmisterk/.hermes/secrets/startgg-api-key`
- **Endpoint:** `https://api.start.gg/gql/alpha`
- **Token expires:** ~1 year from creation, regenerate at start.gg/admin/profile/developer

### Data Files
| File | Description |
|------|-------------|
| `/home/kmisterk/projects/the-dome-site-data.json` | Clean processed site data |
| `/home/kmisterk/projects/the-dome-standings-history.json` | Raw Start.gg tournament data |
| `src/routes/site-data.json` | SvelteKit source data (copied from above) |

---

## Server Configuration

### Nginx Config
**Location:** `/etc/nginx/sites-available/thedome.cc.conf`

Key features:
- Gzip compression (level 6) + brotli pre-compressed serving
- Aggressive caching for `/_app/immutable/` (1 year, immutable)
- Short cache (10 min) for HTML/JSON
- SPA fallback: `$uri → $uri.html → $uri/index.html → /index.html`
- Security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- SSL via Let's Encrypt (certbot)

### Nginx Reload
```bash
ssh root@dev.thedome.cc "nginx -t && systemctl reload nginx"
```

### SSL Certificate
- **CA:** Let's Encrypt
- **Domains:** thedome.cc, www.thedome.cc, dev.thedome.cc
- **Expires:** August 13, 2026
- **Auto-renewal:** certbot timer (installed)
- **Cert location:** `/etc/letsencrypt/live/thedome.cc/`

### Existing Software on Server
- Nginx 1.24.0 (Ubuntu)
- PHP 8.3.6 (installed but not actively used)
- No MySQL installed
- No Node.js installed (build happens locally, static files deployed)

---

## Data Statistics (as of May 15, 2026)

| Metric | Value |
|--------|-------|
| Total Tournaments | 20 |
| Completed Events (with standings) | 14 |
| Unique Players | 67 |
| Event Winners | 12 players |
| Top Ranked | Anchovy (3 wins, 1.0 avg) |

### Known Slug Patterns
- Pre-Dome: `melee-free-open-play-defiant-fox-1`, `melee-defiant-fox-3/4/5`
- The Dome: `the-dome-defiant-fox-{N}` (N=1-6, 9-17)
- Exception: #8 uses slug `the-dome-defiant-fox-8-1` (note the `-1` suffix)
- Events #5, #13, #15-17 don't have standings data (CREATED/empty states)

---

## Future Improvements

- [ ] **VODs/Replays** — Add section once USB recording starts; can pull game data from Start.gg after Replay Manager reports
- [ ] **Head-to-Head** — Build matchup matrix between frequent opponents
- [ ] **Season PR** — Weighted rankings (recency bias) instead of all-time
- [ ] **Character stats** — Once Replay Manager data flows, show character usage/pick rates
- [ ] **Favicon** — Replace placeholder SVG with a proper dome icon
- [ ] **Missing events** — Investigate missing #7 slug (tried standard and -1 variants)
- [ ] **Redirect dev.thedome.cc** → thedome.cc (currently both serve same content)
- [ ] **OpenGraph images** — Auto-generated social share cards per event

---

## Troubleshooting

### Site returns 404 on subpages
Check nginx fallback: `try_files $uri $uri.html $uri/index.html /index.html;`

### Data is stale
Run manual refresh: `cd /home/kmisterk/projects/the-dome-site && bash deploy.sh`

### SSL cert expired
```bash
ssh root@dev.thedome.cc "certbot renew && systemctl reload nginx"
```

### Build fails
```bash
cd /home/kmisterk/projects/the-dome-site
rm -rf node_modules .svelte-kit build
npm install
npx vite build
```
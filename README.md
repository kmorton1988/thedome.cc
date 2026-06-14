# The Dome

**The Dome** is a static website for a biweekly Super Smash Bros. Melee tournament series held at Defiant Fox Games in Tacoma, WA.

It provides tournament results, player rankings, event listings, and a replay library with YouTube integration and Slippi `.zip` downloads.

Live site: [https://thedome.cc](https://thedome.cc)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Development](#development)
  - [Production Build](#production-build)
- [Data Pipeline](#data-pipeline)
- [Deployment](#deployment)
- [Configuration](#configuration)
- [Secrets](#secrets)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

The Dome website is a static SvelteKit site that pulls tournament data from [Start.gg](https://start.gg), combines it with a local replay manifest, and generates a fast, cache-friendly static site.

The site is rebuilt and redeployed automatically via `deploy.sh`, which fetches fresh data, builds the static site, and rsyncs it to the production server.

---

## Features

- **Homepage** — Hero section, upcoming event countdown, latest tournament highlights, and top player rankings.
- **Events** — List of all Dome events with date, entrant count, and status.
- **Event Detail** — Full bracket results, standings, and character data (when available from Start.gg).
- **Players** — Player directory with search, character mains, and event history.
- **Rankings** — All-time power rankings sorted by wins and average placement.
- **Replays** — Browse tournament replays by date, watch YouTube embeds, and download Slippi `.zip` files.
- **Replay Detail** — Individual match pages with video, download links, and prev/next navigation.
- **Static Generation** — Fully static output, easily cached via CDN.
- **Precompressed Assets** — Brotli and gzip assets generated at build time.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | [SvelteKit](https://kit.svelte.dev/) |
| Language | JavaScript (Svelte) |
| Styling | CSS custom properties + scoped component styles |
| Build Tool | Vite |
| Data Source | Start.gg GraphQL API |
| YouTube Integration | YouTube Data API v3 |
| Hosting | Static files served by nginx on DigitalOcean |
| CDN | Cloudflare |

---

## Project Structure

```
.
├── scripts/
│   ├── fetch-data.js       # Fetches event/standings/sets from Start.gg
│   ├── fetch-replays.js    # Syncs replay file list from the server
│   ├── youtube-auth.py     # OAuth flow for YouTube API
│   └── youtube-match.py    # Matches YouTube videos to replay entries
├── src/
│   ├── lib/
│   │   ├── chars.js        # Character emoji/name helpers
│   │   └── slug.js         # URL slug generation for matches
│   ├── routes/
│   │   ├── +page.svelte    # Homepage
│   │   ├── events/         # Event listing & detail pages
│   │   ├── players/        # Player directory & profile pages
│   │   ├── rankings/       # Power rankings page
│   │   └── replays/        # Replay browsing & detail pages
│   ├── app.html            # HTML shell
│   ├── app.css             # Global styles
│   └── app.d.ts            # TypeScript declarations
├── static/
│   └── favicon.svg         # Site favicon
├── build/                  # Static build output (gitignored)
├── .svelte-kit/            # SvelteKit build cache (gitignored)
├── deploy.sh               # Full deploy script
├── package.json
├── svelte.config.js
├── vite.config.js
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ with npm
- A [Start.gg API token](https://start.gg/admin/profile/developer)
- (Optional) [YouTube Data API v3 credentials](https://console.cloud.google.com/) for replay matching
- SSH access to the production server (for deployment)

### Installation

```bash
git clone https://github.com/kmorton1988/thedome.cc.git
cd thedome.cc
npm install
```

### Environment Variables

Create a `.env` file in the project root or set the following environment variables:

```bash
# Required for fetching tournament data
STARTGG_API_KEY=your_startgg_api_key

# Optional: only needed for YouTube replay matching
YOUTUBE_API_KEY=your_youtube_api_key
```

Alternatively, place the Start.gg token at:

```
~/.hermes/secrets/startgg-api-key
```

YouTube OAuth credentials should be placed at:

```
~/.hermes/secrets/youtube-client-secrets.json
~/.hermes/secrets/youtube-tokens.json
```

### Development

Run the Vite dev server:

```bash
npm run dev
```

The site will be available at `http://localhost:5173` by default.

### Production Build

To build the static site locally:

```bash
npm run build
```

This will:
1. Run `scripts/fetch-data.js` to pull the latest tournament data.
2. Run `scripts/fetch-replays.js` to sync the replay manifest.
3. Build the static site into the `build/` directory.

---

## Data Pipeline

The site relies on two generated data files:

- `src/routes/site-data.json` — Event, standings, set, and player data from Start.gg.
- `src/routes/replay-data.json` — Replay metadata including YouTube IDs and Slippi file paths.

These files are generated by the scripts in `scripts/` and are **not** committed to the repository. They are regenerated on every build.

### Fetching Data Manually

```bash
# Fetch tournament data from Start.gg
node scripts/fetch-data.js

# Sync replay file list from the server
node scripts/fetch-replays.js

# Match YouTube videos to replays (requires YouTube OAuth)
python3 scripts/youtube-match.py
```

---

## Deployment

The project includes a deploy script that refreshes data, builds the site, and uploads it to the production server.

```bash
bash deploy.sh
```

The deploy script will:
1. Fetch fresh tournament data from Start.gg.
2. Sync the replay file list from the server.
3. Build the static site.
4. rsync the `build/` directory to the production server.
5. Verify the homepage responds with HTTP 200.

### Manual Deployment

If you prefer to deploy manually:

```bash
npm run build
rsync -avz --delete --exclude 'replay-files' \
  build/ root@dev.thedome.cc:/var/www/thedome.cc/
```

> **Note:** Replace `root@dev.thedome.cc` and the remote path with your actual server details.

---

## Configuration

### `svelte.config.js`

Configures the SvelteKit static adapter, prerender settings, and precompression options.

### `vite.config.js`

Configures Vite build options, including asset chunking and source maps.

### `deploy.sh`

Edit this file to change the SSH key, remote host, or deployment path.

---

## Secrets

This project does **not** store secrets in the repository. Required secrets are:

- `~/.hermes/secrets/startgg-api-key`
- `~/.hermes/secrets/youtube-client-secrets.json`
- `~/.hermes/secrets/youtube-tokens.json`

These paths are referenced by the fetch scripts and are expected to exist on the local build machine.

---

## Contributing

Contributions are welcome! If you'd like to contribute:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/my-feature`).
3. Commit your changes (`git commit -am 'Add some feature'`).
4. Push to the branch (`git push origin feature/my-feature`).
5. Open a Pull Request.

Please ensure your changes do not break the static build or introduce secrets into the repository.

---

## License

This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See [LICENSE](./LICENSE) for details.

In short, this means:

- You can use, modify, and distribute this software.
- If you run a modified version as a network service, you must make the corresponding source code available to users.
- Derivative works must also be licensed under AGPL-3.0.

For the full license text, see the [LICENSE](./LICENSE) file.

---

## Acknowledgments

- Tournament data provided by [Start.gg](https://start.gg/).
- Replay hosting and Slippi project by [Fizzi](https://slippi.gg/).
- Built with [SvelteKit](https://kit.svelte.dev/).

#!/usr/bin/env python3
"""
Match YouTube videos to replay data and patch replay-data.json with youtubeId fields.

Uses the channel's uploads playlist instead of search API for reliability.

Usage:
  python youtube-match.py              # Dry run — show matches without writing
  python youtube-match.py --apply       # Write youtubeIds to replay-data.json
  python youtube-match.py --date DATE   # Only process a specific date (e.g. "5-18-2026")
"""

import json
import os
import sys
import urllib.request
import urllib.parse
from difflib import SequenceMatcher

SECRETS_PATH = os.path.expanduser('~/.hermes/secrets/youtube-client-secrets.json')
TOKENS_PATH = os.path.expanduser('~/.hermes/secrets/youtube-tokens.json')
REPLAY_DATA_PATH = os.path.expanduser('~/projects/the-dome-site/src/routes/replays/replay-data.json')

CHANNEL_ID = 'UCWiuKSbhwiCCX29w5yH5KtA'
# Uploads playlist ID is channel ID with 'UU' prefix instead of 'UC'
UPLOADS_PLAYLIST_ID = CHANNEL_ID.replace('UC', 'UU', 1)
# Known tournament playlist IDs (searched IN ADDITION to uploads)
# Dome #15 had videos only in this playlist, not in the uploads feed
PLAYLIST_IDS = [
    'PLmSs_AakjmGK-baj7eZPncuXa1bnWlnic',  # The Dome @ Defiant Fox #15 (5-18-2026)
]


def get_access_token():
    """Get a valid access token, refreshing if needed."""
    with open(TOKENS_PATH) as f:
        tokens = json.load(f)
    with open(SECRETS_PATH) as f:
        secrets = json.load(f)['installed']

    # Try current access token
    at = tokens.get('access_token', '')
    try:
        req = urllib.request.Request('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true')
        req.add_header('Authorization', f'Bearer {at}')
        with urllib.request.urlopen(req) as resp:
            json.loads(resp.read())
        return at
    except:
        pass

    # Refresh
    data = urllib.parse.urlencode({
        'refresh_token': tokens['refresh_token'],
        'client_id': secrets['client_id'],
        'client_secret': secrets['client_secret'],
        'grant_type': 'refresh_token',
    }).encode()
    req = urllib.request.Request('https://oauth2.googleapis.com/token', data=data)
    with urllib.request.urlopen(req) as resp:
        new_tokens = json.loads(resp.read())

    new_tokens['refresh_token'] = tokens.get('refresh_token', '')
    with open(TOKENS_PATH, 'w') as f:
        json.dump(new_tokens, f, indent=2)
    return new_tokens['access_token']


def fetch_all_uploads(access_token):
    """Fetch all videos from the channel's uploads playlist + known tournament playlists."""
    seen_ids = set()
    videos = []

    for playlist_id in [UPLOADS_PLAYLIST_ID] + PLAYLIST_IDS:
        page_token = None
        while True:
            params = {
                'part': 'snippet',
                'playlistId': playlist_id,
                'maxResults': '50',
            }
            if page_token:
                params['pageToken'] = page_token

            url = f"https://www.googleapis.com/youtube/v3/playlistItems?{urllib.parse.urlencode(params)}"
            req = urllib.request.Request(url)
            req.add_header('Authorization', f'Bearer {access_token}')
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read())

            for item in data.get('items', []):
                snippet = item['snippet']
                video_id = snippet.get('resourceId', {}).get('videoId', '')
                if video_id and video_id not in seen_ids:
                    seen_ids.add(video_id)
                    videos.append({
                        'videoId': video_id,
                        'title': snippet['title'],
                    })

            page_token = data.get('nextPageToken')
            if not page_token:
                break

    return videos


def normalize_title(title):
    """Normalize YouTube title for matching.
    Handles THEDOME–5–18–2026 style with special char replacements.
    """
    t = title.lower()
    # YouTube replaces special chars: – becomes -, ＿ becomes _, ⟮⟯ become ()
    # Some uploaders have unicode in titles
    t = t.replace('\uff3f', ' ')  # fullwidth underscore → space (for player name matching)
    t = t.replace('\u2013', '-')   # en dash
    t = t.replace('\u27ee', '(')   # mathematical left flattened parenthesis
    t = t.replace('\u27ef', ')')   # mathematical right flattened parenthesis
    t = t.replace('\uff0f', '/')   # fullwidth solidus
    t = t.replace('\uff3b', '[')   # fullwidth left bracket
    t = t.replace('\uff3d', ']')   # fullwidth right bracket
    t = t.replace('_', ' ')        # regular underscores → space too
    return t

def normalize_player(name):
    """Normalize player name for matching — collapse spaces, lowercase, replace underscores."""
    return name.lower().replace('_', ' ').strip()

def title_similarity(match, video_title):
    """Score how well a YouTube video title matches a replay match entry."""
    title_lower = normalize_title(video_title)

    # Extract key identifiers
    p1 = normalize_player(match['player1'])
    p2 = normalize_player(match['player2'])
    round_code = match['round'].lower()

    # Must-have: both player names present
    has_p1 = p1 in title_lower
    has_p2 = p2 in title_lower
    has_round = round_code in title_lower

    if not (has_p1 and has_p2):
        return 0.0

    # Base score for having both players
    score = 0.5

    # Bonus for round match
    if has_round:
        score += 0.3

    # Bonus for date match
    date_parts = match.get('path', '').split('/')[0] if match.get('path') else ''
    if date_parts and date_parts in title_lower:
        score += 0.15

    # Bonus for character names
    if match.get('char1'):
        for c in match['char1'].split(', '):
            if c.lower() in title_lower:
                score += 0.025
    if match.get('char2'):
        for c in match['char2'].split(', '):
            if c.lower() in title_lower:
                score += 0.025

    return min(score, 1.0)


def find_best_match(match_entry, videos, min_score=0.5):
    """Find the best matching video for a replay match."""
    best = None
    best_score = 0

    for video in videos:
        score = title_similarity(match_entry, video['title'])
        if score > best_score:
            best_score = score
            best = {
                'videoId': video['videoId'],
                'title': video['title'],
                'score': score,
            }

    if best and best_score >= min_score:
        return best
    return None


def main():
    apply = '--apply' in sys.argv
    date_filter = None
    args_iter = iter(sys.argv[1:])
    for arg in args_iter:
        if arg.startswith('--date='):
            date_filter = arg.split('=', 1)[1]
        elif arg == '--date':
            date_filter = next(args_iter, None)

    print("🔑 Authenticating with YouTube...")
    access_token = get_access_token()

    print("📺 Fetching channel uploads...")
    videos = fetch_all_uploads(access_token)
    print(f"   Found {len(videos)} videos on channel\n")

    with open(REPLAY_DATA_PATH) as f:
        replay_data = json.load(f)

    updated = 0
    unmatched = 0

    for date_entry in replay_data['dates']:
        if date_filter and date_entry['date'] != date_filter:
            continue

        print(f"📅 {date_entry['date']}")
        print("-" * 50)

        for match in date_entry['matches']:
            if match.get('youtubeId'):
                print(f"  ✅ {match['round']} — {match['player1']} vs {match['player2']} → already linked")
                continue

            result = find_best_match(match, videos)

            if result:
                confidence = "🟢" if result['score'] >= 0.8 else "🟡" if result['score'] >= 0.6 else "🔴"
                print(f"  {confidence} {match['round']} — {match['player1']} vs {match['player2']}")
                print(f"     → {result['title'][:80]}")
                print(f"     → Score: {result['score']:.2f} | https://youtube.com/watch?v={result['videoId']}")

                if apply and result['score'] >= 0.5:
                    match['youtubeId'] = result['videoId']
                    updated += 1
            else:
                print(f"  ❌ {match['round']} — {match['player1']} vs {match['player2']} → no match found")
                unmatched += 1

    print()
    if apply and updated > 0:
        with open(REPLAY_DATA_PATH, 'w') as f:
            json.dump(replay_data, f, indent=2)
        print(f"✅ Updated {updated} matches in {REPLAY_DATA_PATH}")
        print("   Run ./deploy.sh to push changes live.")
    elif apply:
        print("⚠️  No changes made (all matches already have videos or none found)")
    else:
        print(f"ℹ️  Dry run — {updated} would be updated, {unmatched} unmatched")
        print("   Use --apply to write youtubeIds to replay-data.json")


if __name__ == '__main__':
    main()
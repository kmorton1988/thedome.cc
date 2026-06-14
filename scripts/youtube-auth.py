#!/usr/bin/env python3
"""YouTube OAuth token exchange. Run once to authorize, saves refresh token for future use."""

import json
import urllib.request
import sys
import os

SECRETS_PATH = os.path.expanduser('~/.hermes/secrets/youtube-client-secrets.json')
TOKENS_PATH = os.path.expanduser('~/.hermes/secrets/youtube-tokens.json')

def exchange_code(auth_code):
    with open(SECRETS_PATH) as f:
        secrets = json.load(f)['installed']
    
    data = urllib.parse.urlencode({
        'code': auth_code,
        'client_id': secrets['client_id'],
        'client_secret': secrets['client_secret'],
        'redirect_uri': 'http://localhost',
        'grant_type': 'authorization_code',
        'access_type': 'offline',
    }).encode()
    
    req = urllib.request.Request('https://oauth2.googleapis.com/token', data=data)
    with urllib.request.urlopen(req) as resp:
        tokens = json.loads(resp.read())
    
    with open(TOKENS_PATH, 'w') as f:
        json.dump(tokens, f, indent=2)
    
    print(f"✅ Tokens saved to {TOKENS_PATH}")
    
    # Test the access token
    access_token = tokens['access_token']
    req2 = urllib.request.Request('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true')
    req2.add_header('Authorization', f'Bearer {access_token}')
    with urllib.request.urlopen(req2) as resp2:
        channel_data = json.loads(resp2.read())
    
    if 'items' in channel_data:
        ch = channel_data['items'][0]
        print(f"✅ Connected to YouTube channel: {ch['snippet']['title']}")
        print(f"   Channel ID: {ch['id']}")
    else:
        print("⚠️  Could not fetch channel info")
    
    return tokens

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python youtube-auth.py <auth_code>")
        print("  or: python youtube-auth.py --refresh")
        sys.exit(1)
    
    if sys.argv[1] == '--refresh':
        # Refresh the access token using stored refresh token
        with open(TOKENS_PATH) as f:
            tokens = json.load(f)
        with open(SECRETS_PATH) as f:
            secrets = json.load(f)['installed']
        
        data = urllib.parse.urlencode({
            'refresh_token': tokens['refresh_token'],
            'client_id': secrets['client_id'],
            'client_secret': secrets['client_secret'],
            'grant_type': 'refresh_token',
        }).encode()
        
        req = urllib.request.Request('https://oauth2.googleapis.com/token', data=data)
        with urllib.request.urlopen(req) as resp:
            new_tokens = json.loads(resp.read())
        
        # Merge — refresh_token isn't returned on refresh, keep the old one
        new_tokens['refresh_token'] = tokens.get('refresh_token', '')
        with open(TOKENS_PATH, 'w') as f:
            json.dump(new_tokens, f, indent=2)
        
        print(f"✅ Access token refreshed, expires in {new_tokens.get('expires_in', '?')}s")
    else:
        exchange_code(sys.argv[1])
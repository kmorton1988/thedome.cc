#!/usr/bin/env node
/**
 * Fetch data from Start.gg API and generate site-data.json
 * Run: node scripts/fetch-data.js
 * Cron: nightly refresh to pick up new event results
 * 
 * Now includes set-level data with game-by-game character selections
 * and player character main tracking.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read API key
const API_KEY = process.env.STARTGG_API_KEY || fs.readFileSync(path.join(process.env.HOME, '.hermes/secrets/startgg-api-key'), 'utf8').trim();
const ENDPOINT = 'https://api.start.gg/gql/alpha';

async function sgQuery(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({ query, variables })
  });
  return res.json();
}

// === Phase 1: Fetch tournament list and standings ===

async function fetchAllData() {
  const slugs = [];
  
  // The Dome events ONLY (no pre-Dome Melee events)
  // #7 and #8 have non-standard slugs, #8 was originally published as #8-1
  for (let i = 1; i <= 6; i++) slugs.push(`the-dome-defiant-fox-${i}`);
  slugs.push('the-dome-defiant-fox-8-1');
  slugs.push('the-dome-defiant-fox-7');
  slugs.push('the-dome-defiant-fox-8');
  for (let i = 9; i <= 30; i++) slugs.push(`the-dome-defiant-fox-${i}`);

  const detailQuery = `
    query TournamentDetail($slug: String!) {
      tournament(slug: $slug) {
        id
        name
        slug
        startAt
        endAt
        venueName
        city
        state
        hasOfflineEvents
        shortSlug
        events {
          id
          name
          slug
          numEntrants
          state
          standings(query: { page: 1, perPage: 100 }) {
            pageInfo { total }
            nodes {
              placement
              entrant {
                id
                participants { gamerTag }
              }
            }
          }
        }
      }
    }
  `;

  const tournaments = [];
  const seen = new Set();
  
  for (const slug of slugs) {
    try {
      const result = await sgQuery(detailQuery, { slug });
      if (result.data?.tournament && !seen.has(result.data.tournament.id)) {
        seen.add(result.data.tournament.id);
        tournaments.push(result.data.tournament);
        console.log(`✓ ${slug} - ${result.data.tournament.name}`);
      }
    } catch (e) {
      // slug doesn't exist, skip
    }
  }

  // Build site data
  const events = [];
  const playersMap = {};
  const eventIdMap = {}; // map event SG id -> event data for set fetching

  for (const t of tournaments.sort((a, b) => (a.startAt || 0) - (b.startAt || 0))) {
    for (const evt of t.events || []) {
      const standings = [];
      for (const s of (evt.standings?.nodes || [])) {
        const tag = s.entrant?.participants?.[0]?.gamerTag || 'Unknown';
        const placement = s.placement || 0;
        standings.push({ placement, tag });
        
        if (!playersMap[tag]) {
          playersMap[tag] = { tag, appearances: 0, placements: [], best: 999, wins: 0, characters: {}, eventDates: [] };
        }
        playersMap[tag].appearances += 1;
        playersMap[tag].placements.push(placement);
        if (placement < playersMap[tag].best) playersMap[tag].best = placement;
        if (placement === 1) playersMap[tag].wins += 1;
        if (t.startAt) playersMap[tag].eventDates.push(t.startAt);
      }

      const startDate = t.startAt ? new Date(t.startAt * 1000).toISOString() : null;
      const cleanSlug = t.slug.replace(/^tournament\//, '');

      const eventData = {
        id: evt.id,
        name: t.name,
        slug: cleanSlug,
        shortSlug: t.shortSlug,
        date: startDate,
        startAt: t.startAt,
        numEntrants: evt.numEntrants,
        state: evt.state,
        venueName: t.venueName || 'Defiant Fox Games',
        city: t.city || 'Tacoma',
        standings,
        startggUrl: `https://start.gg/${t.slug}`,
      };
      
      events.push(eventData);
      eventIdMap[evt.id] = eventData;
    }
  }

  // === Phase 2: Fetch set-level data with character selections ===
  
  console.log('\n=== Fetching set data with character selections ===');
  
  const setsQuery = `
    query EventSets($eventId: ID!, $page: Int!) {
      event(id: $eventId) {
        id
        sets(page: $page, perPage: 10, sortType: STANDARD) {
          pageInfo { totalPages total }
          nodes {
            id
            fullRoundText
            round
            games {
              orderNum
              winnerId
              selections {
                character { id name }
              }
            }
            slots {
              entrant {
                id
                participants { id gamerTag }
              }
              standing {
                stats { score { value } }
              }
            }
          }
        }
      }
    }
  `;

  // Only fetch sets for completed events with standings
  const now = Date.now() / 1000;
  const completedEvents = events.filter(e => (e.startAt || 0) <= now && e.standings.length > 0);
  
  for (const evt of completedEvents) {
    const allSets = [];
    let page = 1;
    let totalPages = 1;
    
    try {
      while (page <= totalPages) {
        let result;
        let retries = 5;
        while (retries > 0) {
          result = await sgQuery(setsQuery, { eventId: evt.id, page });
          if (!result.errors) break;
          retries--;
          if (retries > 0) {
            console.log(`  ⚠ ${evt.name} page ${page}: retrying (${retries} left)...`);
            await new Promise(r => setTimeout(r, 2000)); // 2s backoff for rate limits
          }
        }
        
        if (result.errors) {
          console.log(`  ⚠ ${evt.name}: API error after retries, skipping sets`);
          console.log(`    Error details: ${JSON.stringify(result.errors).substring(0, 200)}`);
          break;
        }
        
        const setsData = result.data?.event?.sets;
        if (!setsData) {
          console.log(`  ⚠ ${evt.name}: no set data (event may not have bracket uploaded yet)`);
          break;
        }
        
        totalPages = setsData.pageInfo.totalPages || 1;
        allSets.push(...setsData.nodes);
        
        if (page >= totalPages) break;
        page++;
        // Small delay between pages
        await new Promise(r => setTimeout(r, 500));
      }
      
      if (allSets.length > 0) {
        // Process sets into structured format
        const processedSets = [];
        for (const s of allSets) {
          // Skip DQ sets or sets with empty slots
          const slotData = s.slots.filter(slot => slot.entrant);
          if (slotData.length < 2) continue;
          
          const p1 = slotData[0].entrant.participants[0];
          const p2 = slotData[1].entrant.participants[0];
          const p1Score = slotData[0].standing?.stats?.score?.value ?? 0;
          const p2Score = slotData[1].standing?.stats?.score?.value ?? 0;
          
          // Map round number to bracket side
          let roundType = 'other';
          let roundLabel = s.fullRoundText || '';
          if (roundLabel.toLowerCase().includes('winner')) roundType = 'winners';
          else if (roundLabel.toLowerCase().includes('loser')) roundType = 'losers';
          else if (roundLabel.toLowerCase().includes('grand final')) roundType = 'grand';
          
          // Process games
          const games = [];
          if (s.games && s.games.length > 0) {
            for (const g of s.games) {
              const selections = g.selections || [];
              // selections are ordered by slot: [slot0char, slot1char, ...]
              const p1Chars = [];
              const p2Chars = [];
              // In game data, the selections come in pairs - typically 2 per game
              // The order matches the slot order (entrant1 character first)
              if (selections.length >= 2) {
                // First selection belongs to slot 0, second to slot 1
                if (selections[0].character) p1Chars.push(selections[0].character.name);
                if (selections[1].character) p2Chars.push(selections[1].character.name);
              } else if (selections.length === 1) {
                // Only one character selection — might belong to either player
                if (selections[0].character) p1Chars.push(selections[0].character.name);
              }
              
              // winnerId matches the entrant ID for the set slots
              const winnerTag = g.winnerId === slotData[0].entrant.id ? p1.gamerTag : 
                               (g.winnerId === slotData[1].entrant.id ? p2.gamerTag : null);
              
              games.push({
                orderNum: g.orderNum,
                winnerId: g.winnerId,
                winnerTag,
                p1Chars,
                p2Chars,
              });
              
              // Accumulate character usage for players
              for (const char of p1Chars) {
                playersMap[p1.gamerTag].characters[char] = (playersMap[p1.gamerTag].characters[char] || 0) + 1;
              }
              for (const char of p2Chars) {
                playersMap[p2.gamerTag].characters[char] = (playersMap[p2.gamerTag].characters[char] || 0) + 1;
              }
            }
          }
          
          processedSets.push({
            id: s.id,
            round: s.round,
            roundLabel,
            roundType,
            player1: p1.gamerTag,
            player2: p2.gamerTag,
            player1Id: p1.id,
            player2Id: p2.id,
            player1Score: p1Score,
            player2Score: p2Score,
            player1EntrantId: slotData[0].entrant.id,
            player2EntrantId: slotData[1].entrant.id,
            games,
          });
        }
        
        evt.sets = processedSets;
        console.log(`  ✓ ${evt.name}: ${processedSets.length} sets, ${processedSets.filter(s => s.games.length > 0).length} with game data`);
      }
    } catch (e) {
      console.log(`  ⚠ ${evt.name}: error fetching sets - ${e.message}`);
    }
    
    // Rate limit: be nice to the API (1.5s between events to avoid throttling)
    await new Promise(r => setTimeout(r, 1500));
  }

  // === Phase 3: Derive character mains from usage ===
  
  for (const p of Object.values(playersMap)) {
    if (p.characters && Object.keys(p.characters).length > 0) {
      // Sort characters by usage, take top ones as "mains"
      const sorted = Object.entries(p.characters)
        .sort((a, b) => b[1] - a[1]);
      p.mains = sorted.slice(0, 3).map(([char, count]) => ({
        character: char,
        count
      }));
      p.secondaryChars = sorted.slice(3).map(([char, count]) => ({
        character: char,
        count
      }));
    } else {
      p.mains = [];
      p.secondaryChars = [];
    }
  }

  // Calculate averages and most recent event timestamp
  for (const p of Object.values(playersMap)) {
    p.avg = p.placements.length > 0 
      ? Math.round((p.placements.reduce((a, b) => a + b, 0) / p.placements.length) * 100) / 100
      : 0;
    // Track most recent event for tiebreaker (most recent winner ranks higher)
    p.lastEventAt = p.eventDates ? Math.max(...p.eventDates) : 0;
  }

  const rankings = Object.values(playersMap)
    .filter(p => p.appearances > 0)
    .sort((a, b) => {
      // Primary: more wins
      if (b.wins !== a.wins) return b.wins - a.wins;
      // Secondary: better average placement
      if (a.avg !== b.avg) return a.avg - b.avg;
      // Tertiary: more appearances (reward consistency)
      if (b.appearances !== a.appearances) return b.appearances - a.appearances;
      // Quaternary: most recent event (current form matters)
      return (b.lastEventAt || 0) - (a.lastEventAt || 0);
    });

  // Clean up: remove internal fields from rankings data
  const cleanRankings = rankings.map(p => ({
    tag: p.tag,
    appearances: p.appearances,
    placements: p.placements,
    best: p.best,
    wins: p.wins,
    avg: p.avg,
    mains: p.mains || [],
    secondaryChars: p.secondaryChars || [],
  }));

  // Date-based classification
  const upcoming = events.filter(e => (e.startAt || 0) > now);
  const past = events.filter(e => (e.startAt || 0) <= now && e.standings.length > 0);

  // Safety guard: if API returns no data (expired token, network error, etc.),
  // keep the existing site-data.json rather than wiping it
  if (events.length === 0) {
    const existingPath = path.join(__dirname, '..', 'src', 'routes', 'site-data.json');
    if (fs.existsSync(existingPath)) {
      const existing = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
      if (existing.totalTournaments > 0) {
        console.log(`\n⚠ API returned 0 events (token expired or network error?). Keeping existing data (${existing.totalTournaments} events, ${existing.totalUniquePlayers} players).`);
        console.log('To fix: regenerate the Start.gg API token at https://start.gg/admin/profile/developer');
        return;
      }
    }
  }

  const siteData = {
    site: {
      name: 'The Dome',
      tagline: 'Biweekly Monday Melee @ Defiant Fox Games, Tacoma WA',
      description: "Tacoma's premier Super Smash Bros. Melee weekly tournament series, hosted at Defiant Fox Games every other Monday.",
      venueName: 'Defiant Fox Games',
      city: 'Tacoma, WA',
      startggOrg: 'https://start.gg/tournament/the-dome-defiant-fox-17',
    },
    updated: new Date().toISOString(),
    upcoming: upcoming.sort((a, b) => (a.startAt || 0) - (b.startAt || 0)),
    events: past.sort((a, b) => (b.startAt || 0) - (a.startAt || 0)),
    rankings: cleanRankings,
    totalTournaments: events.length,
    totalUniquePlayers: cleanRankings.length,
  };

  // Write output
  const outPath = path.join(__dirname, '..', 'src', 'routes', 'site-data.json');
  fs.writeFileSync(outPath, JSON.stringify(siteData, null, 2));
  console.log(`\nWrote ${outPath}`);
  console.log(`Events: ${events.length} total, ${past.length} completed, ${upcoming.length} upcoming`);
  console.log(`Players: ${cleanRankings.length}`);
  console.log(`Sets with data: ${past.filter(e => e.sets && e.sets.length > 0).length} events`);
  
  // Save raw data
  const rawPath = path.join(process.env.HOME, 'projects', 'the-dome-standings-history.json');
  fs.writeFileSync(rawPath, JSON.stringify(tournaments, null, 2));
  console.log(`Raw data: ${rawPath}`);
}

fetchAllData().catch(console.error);
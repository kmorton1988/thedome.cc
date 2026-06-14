import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Round display order for bracket grouping
const ROUND_ORDER = [
  'WR1', 'WR2', 'WR3', 'WR4',
  'WQF', 'WSF', 'WF',
  'LR1', 'LR2', 'LR3', 'LR4', 'LR5', 'LR6',
  'LQF', 'LSF', 'LF',
  'GF', 'GFR'
];

const ROUND_LABELS = {
  WR1: 'Winners Round 1',
  WR2: 'Winners Round 2',
  WR3: 'Winners Round 3',
  WR4: 'Winners Round 4',
  WQF: 'Winners Quarters',
  WSF: 'Winners Semis',
  WF: 'Winners Finals',
  LR1: 'Losers Round 1',
  LR2: 'Losers Round 2',
  LR3: 'Losers Round 3',
  LR4: 'Losers Round 4',
  LR5: 'Losers Round 5',
  LR6: 'Losers Round 6',
  LQF: 'Losers Quarters',
  LSF: 'Losers Semis',
  LF: 'Losers Finals',
  GF: 'Grand Finals',
  GFR: 'Grand Finals Reset',
};

// Classify round for visual grouping
function getRoundType(round) {
  if (round.startsWith('W')) return 'winners';
  if (round.startsWith('L')) return 'losers';
  if (round.startsWith('GF')) return 'grand';
  return 'other';
}

// Parse a filename like "Melee Singles GF - ganobrator (Falco) vs Sweet Horus (Fox).zip"
function parseMatchName(filename) {
  // Remove date prefix and extension
  const name = filename.split('/').pop().replace('.zip', '');
  
  // Normalize underscores to spaces (some zips use "Melee_Singles_GF_-_" format)
  // This converts "melodyx_o" → "melodyx o" — we handle this in youtubeId matching
  const normalized = name.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  // Fix double-dash from underscore normalization: "GF  -  " → "GF - "
  const fixed = normalized.replace(/\s*-\s*-/g, ' -');
  
  // Pattern: "Event Round - Player1 (Char1[, Char2]) vs Player2 (Char2[, Char2])"
  const match = fixed.match(/^(.+?)\s+(WR\d+|WQF|WSF|WF|LR\d+|LQF|LSF|LF|GF|GFR)\s*-\s*(.+?)\s+vs\s+(.+)$/i);
  
  if (!match) {
    return { rawName: name, round: null, roundLabel: name, player1: '', char1: '', player2: '', char2: '' };
  }
  
  const [, eventPrefix, round, p1Str, p2Str] = match;
  const roundKey = round.toUpperCase();
  
  // Parse player + character: "PlayerName (Char1, Char2)"
  const p1Match = p1Str.match(/^(.+?)\s*\((.+?)\)$/);
  const p2Match = p2Str.match(/^(.+?)\s*\((.+?)\)$/);
  
  return {
    rawName: name,
    event: eventPrefix.trim(),
    round: roundKey,
    roundLabel: ROUND_LABELS[roundKey] || round,
    roundType: getRoundType(roundKey),
    player1: p1Match ? p1Match[1].trim() : p1Str.trim(),
    char1: p1Match ? p1Match[2].trim() : '',
    player2: p2Match ? p2Match[1].trim() : p2Str.trim(),
    char2: p2Match ? p2Match[2].trim() : '',
  };
}

try {
  console.log('Fetching replay list from server...');
  const sshCmd = `ssh -o StrictHostKeyChecking=no -i /home/kmisterk/.ssh/id_ed25519 root@dev.thedome.cc "find /var/www/thedome.cc/replay-files -type f -name '*.zip'"`;
  
  let output = '';
  try {
    output = execSync(sshCmd, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] });
  } catch (err) {
    if (err.stdout) output = err.stdout;
  }
  
  const targetDir = path.resolve(process.cwd(), 'src/routes/replays');
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Load existing replay data to preserve youtubeIds
  const existingPath = path.join(targetDir, 'replay-data.json');
  let existingData = { dates: [] };
  try {
    existingData = JSON.parse(fs.readFileSync(existingPath, 'utf-8'));
  } catch {
    // File doesn't exist yet, that's fine
  }
  // Build a lookup: key = "date|player1|player2|round" -> youtubeId
  // Normalize player names by replacing underscores with spaces for matching,
  // since filename parsing may turn "melodyx_o" into "melodyx o"
  const normalizePlayer = (name) => name.replace(/_/g, ' ');
  const existingYoutubeIds = {};
  for (const dateEntry of existingData.dates) {
    for (const match of dateEntry.matches) {
      if (match.youtubeId) {
        const key = `${dateEntry.date}|${normalizePlayer(match.player1)}|${normalizePlayer(match.player2)}|${match.round}`;
        existingYoutubeIds[key] = match.youtubeId;
      }
    }
  }

  const filePaths = output.split('\n')
    .filter(line => line.trim() !== '')
    .map(line => line.replace('/var/www/thedome.cc/replay-files/', ''));

  // If no replay files found on server, preserve existing data and skip rebuild
  if (filePaths.length === 0) {
    console.log('No replay files found on server — preserving existing replay data');
    // Keep existing data as-is
    if (existingData.dates.length > 0) {
      fs.writeFileSync(
        path.join(targetDir, 'replay-data.json'),
        JSON.stringify(existingData, null, 2)
      );
      const totalMatches = existingData.dates.reduce((sum, d) => sum + d.matches.length, 0);
      console.log(`Preserved ${existingData.dates.length} existing date(s) with ${totalMatches} total matches`);
    } else {
      // No existing data either — just write empty
      fs.writeFileSync(path.join(targetDir, 'replay-data.json'), JSON.stringify({ dates: [] }));
      fs.writeFileSync(path.join(targetDir, 'file-list.json'), JSON.stringify([]));
      console.log('No replay data available');
    }
    // Skip the rest of the try block — no files to process
  } else {
  // Build structured data grouped by date
  const dateMap = {};
  
  for (const fp of filePaths) {
    const dateFolder = fp.split('/')[0];
    if (!dateMap[dateFolder]) {
      dateMap[dateFolder] = { date: dateFolder, matches: [] };
    }
    const parsed = parseMatchName(fp);
    const key = `${dateFolder}|${normalizePlayer(parsed.player1)}|${normalizePlayer(parsed.player2)}|${parsed.round}`;
    const matchEntry = {
      path: fp,
      ...parsed,
    };
    // Preserve youtubeId from existing data if available
    if (existingYoutubeIds[key]) {
      matchEntry.youtubeId = existingYoutubeIds[key];
    }
    dateMap[dateFolder].matches.push(matchEntry);
  }
  
  // Sort matches within each date by bracket round order
  for (const dateKey of Object.keys(dateMap)) {
    dateMap[dateKey].matches.sort((a, b) => {
      const ai = ROUND_ORDER.indexOf(a.round);
      const bi = ROUND_ORDER.indexOf(b.round);
      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }
  
  // Array of date entries sorted newest first
  const dates = Object.values(dateMap).sort((a, b) => {
    // Parse M-D-YYYY format
    const parseDate = (d) => {
      const parts = d.split('-').map(Number);
      return new Date(parts[2], parts[0] - 1, parts[1]);
    };
    return parseDate(b.date) - parseDate(a.date);
  });
  
  // Write structured data for Svelte components
  fs.writeFileSync(
    path.join(targetDir, 'replay-data.json'),
    JSON.stringify({ dates }, null, 2)
  );
  
  // Keep file-list.json for backward compat
  fs.writeFileSync(
    path.join(targetDir, 'file-list.json'),
    JSON.stringify(filePaths, null, 2)
  );
  
  const totalMatches = filePaths.length;
  console.log(`Saved ${dates.length} event dates with ${totalMatches} total replays`);
  } // end else (filePaths.length > 0)

} catch (e) {
  console.error('Error fetching replays:', e);
  const targetDir = path.resolve(process.cwd(), 'src/routes/replays');
  fs.writeFileSync(path.join(targetDir, 'replay-data.json'), JSON.stringify({ dates: [] }));
  fs.writeFileSync(path.join(targetDir, 'file-list.json'), JSON.stringify([]));
}
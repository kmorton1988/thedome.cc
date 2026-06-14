import replayData from '../../replay-data.json';
import { matchSlug } from '$lib/slug.js';

function navMatch(m) {
  return m ? { player1: m.player1, player2: m.player2, round: m.round } : null;
}

function slimMatch(m) {
  // The detail page only needs fields it actually renders.
  return {
    round: m.round,
    roundLabel: m.roundLabel,
    roundType: m.roundType,
    player1: m.player1,
    char1: m.char1,
    player2: m.player2,
    char2: m.char2,
    path: m.path,
    youtubeId: m.youtubeId,
  };
}

export function load({ params }) {
  const eventData = replayData.dates.find(d => d.date === params.date);

  if (!eventData) {
    return { status: 404, date: params.date, match: null, totalMatches: 0, matchIndex: 0 };
  }

  const matches = eventData.matches;
  const index = matches.findIndex(m => matchSlug(m) === params.slug);
  const match = index >= 0 ? slimMatch(matches[index]) : null;

  // Adjacent matches for prev/next navigation
  const prevMatch = index > 0 ? matches[index - 1] : null;
  const nextMatch = index < matches.length - 1 ? matches[index + 1] : null;

  // Adjacent matches in the same bracket round
  const sameRound = match ? matches.filter(m => m.round === match.round) : [];
  const roundIndex = sameRound.findIndex(m => matchSlug(m) === params.slug);
  const prevRoundMatch = roundIndex > 0 ? sameRound[roundIndex - 1] : null;
  const nextRoundMatch = roundIndex < sameRound.length - 1 ? sameRound[roundIndex + 1] : null;

  return {
    date: eventData.date,
    match,
    totalMatches: matches.length,
    matchIndex: Math.max(0, index),
    prevMatch: navMatch(prevMatch),
    nextMatch: navMatch(nextMatch),
    prevRoundMatch: navMatch(prevRoundMatch),
    nextRoundMatch: navMatch(nextRoundMatch),
  };
}

export function entries() {
  return replayData.dates.flatMap(d =>
    d.matches.map(m => ({
      date: d.date,
      slug: matchSlug(m),
    }))
  );
}

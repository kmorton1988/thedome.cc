import replayData from '../replay-data.json';

/**
 * Replay date listing: only return the fields the listing UI actually renders.
 * The full match object includes path/rawName/event, but cards only need
 * round info, players, characters, and the optional YouTube id.
 */
export function load({ params }) {
  const eventData = replayData.dates.find(d => d.date === params.date);

  if (!eventData) {
    return { status: 404, date: params.date, matches: [] };
  }

  return {
    date: eventData.date,
    matches: eventData.matches.map(m => ({
      round: m.round,
      roundLabel: m.roundLabel,
      roundType: m.roundType,
      player1: m.player1,
      char1: m.char1,
      player2: m.player2,
      char2: m.char2,
      youtubeId: m.youtubeId,
    })),
  };
}

export function entries() {
  return replayData.dates.map(d => ({ date: d.date }));
}

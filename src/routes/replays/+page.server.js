import replayData from './replay-data.json';

export function load() {
  const dates = replayData.dates.map(event => {
    const finalsMatch = event.matches.find(m => m.round === 'GF');
    const uniquePlayers = new Set(event.matches.flatMap(m => [m.player1, m.player2]).filter(Boolean));
    return {
      date: event.date,
      matchCount: event.matches.length,
      uniquePlayers: uniquePlayers.size,
      finals: finalsMatch ? { player1: finalsMatch.player1, player2: finalsMatch.player2 } : null,
    };
  });

  return { dates };
}

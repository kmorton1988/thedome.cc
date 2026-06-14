import siteData from '../../site-data.json';

export function load({ params }) {
  const tag = params.tag;
  const player = siteData.rankings.find(p => p.tag === tag);
  
  if (!player) {
    return { status: 404, player: null, history: [] };
  }
  
  // Build event history for this player
  const history = [];
  for (const event of [...siteData.events, ...siteData.upcoming]) {
    for (const s of event.standings) {
      if (s.tag === tag) {
        history.push({
          eventName: event.name,
          eventSlug: event.slug,
          date: event.date,
          placement: s.placement,
          numEntrants: event.numEntrants,
          state: event.state
        });
      }
    }
  }
  
  history.sort((a, b) => {
    if (!a.date) return 1;
    if (!b.date) return -1;
    return new Date(b.date) - new Date(a.date);
  });
  
  // Trim player object to only fields the profile renders.
  const slimPlayer = {
    tag: player.tag,
    appearances: player.appearances,
    wins: player.wins,
    avg: player.avg,
    best: player.best,
    mains: player.mains,
    secondaryChars: player.secondaryChars,
  };
  
  return { player: slimPlayer, history };
}

export function entries() {
  return siteData.rankings.map(p => ({ tag: p.tag }));
}
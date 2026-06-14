import siteData from '../site-data.json';

/**
 * Players listing: only return fields the grid cards render.
 * Drops the full placements array and other player-page-only data.
 */
export function load() {
  return {
    players: siteData.rankings.map(p => ({
      tag: p.tag,
      appearances: p.appearances,
      wins: p.wins,
      avg: p.avg,
      best: p.best,
      mains: p.mains,
    })),
  };
}
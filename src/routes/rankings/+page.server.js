import siteData from '../site-data.json';

/**
 * Rankings page: only return fields the podium/table render.
 * Drops the full placements array to keep the payload small.
 */
export function load() {
  return {
    rankings: siteData.rankings.map(p => ({
      tag: p.tag,
      appearances: p.appearances,
      wins: p.wins,
      avg: p.avg,
      best: p.best,
      mains: p.mains,
    })),
  };
}
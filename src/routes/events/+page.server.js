import siteData from '../site-data.json';

/**
 * Events listing: only return what the cards actually render.
 * Cards show: name, date, standings count (entrants badge), numEntrants, slug.
 * No need to inline full standings, sets, or games data for every event.
 */
export function load() {
  return {
    events: siteData.events.map(e => ({
      name: e.name,
      slug: e.slug,
      date: e.date,
      numEntrants: e.numEntrants,
      resultsCount: e.standings.length,
    })),
    upcoming: siteData.upcoming.map(e => ({
      name: e.name,
      slug: e.slug,
      date: e.date,
    })),
  };
}
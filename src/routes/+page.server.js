import siteData from './site-data.json';

/**
 * Homepage: return only the data the homepage actually renders.
 * This avoids inlining 139KB of full event data for a page that
 * only shows 4 standings rows, 5 ranking rows, and 3 event links.
 */
export function load() {
  const { site, upcoming, events, rankings, totalTournaments, totalUniquePlayers } = siteData;

  // Most recent completed event — only top 4 standings
  const lastEvent = events.length > 0 ? events[0] : null;

  return {
    site,
    upcoming,
    // Trimmed last event: name, date, numEntrants, slug, startggUrl, top 4 standings only
    lastEvent: lastEvent
      ? {
          name: lastEvent.name,
          date: lastEvent.date,
          numEntrants: lastEvent.numEntrants,
          slug: lastEvent.slug,
          startggUrl: lastEvent.startggUrl,
          standings: lastEvent.standings.slice(0, 4),
        }
      : null,
    // Top 5 power rankings (all fields needed for the table + king card)
    topRankings: rankings.slice(0, 5),
    // Recent 3 events — just enough for the event card links
    recentEvents: events.slice(0, 3).map(e => ({
      name: e.name,
      slug: e.slug,
      date: e.date,
      numEntrants: e.numEntrants,
      resultsCount: e.standings.length,
    })),
    totalTournaments,
    totalUniquePlayers,
    totalWinners: rankings.filter(p => p.wins > 0).length,
    totalEventsListed: events.length,
  };
}
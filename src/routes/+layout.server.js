import siteData from './site-data.json';

/**
 * Layout data: only what the shared layout (nav/footer) needs.
 * Page-specific data is loaded by each route's own +page.server.js.
 */
export function load() {
  return {
    site: siteData.site,
    upcoming: siteData.upcoming,
  };
}
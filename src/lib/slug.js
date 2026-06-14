// Generate a URL-safe slug from match data
// Format: {round}-{player1}-vs-{player2}
// e.g. "gf-ganobrator-vs-sweet-horus"
const RE_NONALNUM = /[^a-z0-9]+/g;
const RE_TRIM_HYPHEN = /(^-|-$)/g;

function slugify(s) {
  return s.toLowerCase().replace(RE_NONALNUM, '-').replace(RE_TRIM_HYPHEN, '');
}

export function matchSlug(match) {
  return `${slugify(match.round)}-${slugify(match.player1)}-vs-${slugify(match.player2)}`;
}

// Reverse: find a match by slug from the replay data
export function findMatchBySlug(dates, dateStr, slug) {
  const eventData = dates.find(d => d.date === dateStr);
  if (!eventData) return null;
  return eventData.matches.find(m => matchSlug(m) === slug) || null;
}
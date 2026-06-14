import siteData from '../../site-data.json';

export function load({ params }) {
  const slug = params.slug;
  const allEvents = [...siteData.events, ...siteData.upcoming];
  const event = allEvents.find(e => e.slug === slug);
  
  if (!event) {
    return { status: 404, event: null };
  }
  
  return { event };
}

export function entries() {
  return [...siteData.events, ...siteData.upcoming].map(e => ({ slug: e.slug }));
}
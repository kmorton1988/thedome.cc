<script>
  export let data;
  
  const events = data.events;
  const upcoming = data.upcoming;
  
  function formatDate(dateStr) {
    if (!dateStr) return 'TBD';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
  
  function formatShortDate(dateStr) {
    if (!dateStr) return 'TBD';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
</script>

<svelte:head>
  <title>Events — The Dome</title>
</svelte:head>

<section class="section">
  <div class="container">
    <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.5rem;">📅 Events</h1>
    <p style="color: var(--text-secondary); margin-bottom: 2rem;">
      All {events.length} completed tournaments at The Dome • Every other Monday at Defiant Fox Games
    </p>
    
    {#if upcoming.length > 0}
      <div style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.25rem; margin-bottom: 1rem; color: var(--green);">🔴 Upcoming</h2>
        {#each upcoming as event}
          <a href="https://start.gg/{event.slug}" target="_blank" class="card event-card" style="text-decoration: none; color: var(--text-primary); border-color: rgba(34, 197, 94, 0.3);">
            <div class="event-info">
              <div class="event-name">{event.name}</div>
              <div class="event-meta">{formatDate(event.date)} • Register on Start.gg →</div>
            </div>
            <span class="badge badge-green">Open</span>
          </a>
        {/each}
      </div>
    {/if}
    
    <h2 style="font-size: 1.25rem; margin-bottom: 1rem;">Completed Events</h2>
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      {#each events as event}
        <a href="/events/{event.slug}" class="card event-card" style="text-decoration: none; color: var(--text-primary);">
          <div class="event-info">
            <div class="event-name">{event.name}</div>
            <div class="event-meta">{formatDate(event.date)} • {event.resultsCount} results</div>
          </div>
          <div class="event-entrants">
            <div class="count">{event.numEntrants}</div>
            <div class="label">entrants</div>
          </div>
          <div style="font-size: 1.25rem; color: var(--text-muted);">→</div>
        </a>
      {/each}
    </div>
  </div>
</section>
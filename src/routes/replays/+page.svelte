<script>
  export let data;

  const { dates } = data;

  // Format "5-18-2026" into "May 18, 2026"
  function formatDate(dateStr) {
    const parts = dateStr.split('-').map(Number);
    const date = new Date(parts[2], parts[0] - 1, parts[1]);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  // Format date into short day-of-week label
  function getDayOfWeek(dateStr) {
    const parts = dateStr.split('-').map(Number);
    const date = new Date(parts[2], parts[0] - 1, parts[1]);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }
</script>

<svelte:head>
  <title>Replays — The Dome</title>
</svelte:head>

<div class="replays-landing fade-in">
  <div class="replays-header">
    <h1 class="replays-title">Tournament Replays</h1>
    <p class="replays-desc">
      Download individual match replays to watch in Slippi. Each file is a .zip containing the .slp replay data.
    </p>
  </div>

  {#if dates.length === 0}
    <div class="empty-state">
      <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 48px; height: 48px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"></path></svg>
      <h3 class="empty-title">No Replays Yet</h3>
      <p class="empty-subtitle">Replays will appear here after each event.</p>
    </div>
  {:else}
    <div class="replay-date-list">
      {#each dates as event}
        {@const matchCount = event.matchCount}
        {@const uniquePlayers = event.uniquePlayers}
        {@const finalsMatch = event.finals}
        <a href={`/replays/${event.date}`} class="replay-date-card">
          <div class="date-card-calendar">
            <span class="calendar-month">{getDayOfWeek(event.date)}</span>
            <span class="calendar-day">{event.date.split('-')[1]}</span>
          </div>
          <div class="date-card-body">
            <h2 class="date-card-title">The Dome @ Defiant Fox</h2>
            <p class="date-card-subtitle">{formatDate(event.date)}</p>
            <div class="date-card-stats">
              <span class="date-card-stat">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 14px; height: 14px; flex-shrink: 0; color: var(--accent);"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                {matchCount} {matchCount === 1 ? 'match' : 'matches'}
              </span>
              <span class="date-card-stat">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 14px; height: 14px; flex-shrink: 0; color: var(--accent);"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                {uniquePlayers} players
              </span>
            </div>
            {#if finalsMatch}
              <p class="date-card-finals">
                🏆 {finalsMatch.player1} vs {finalsMatch.player2}
              </p>
            {/if}
          </div>
          <svg class="date-card-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
        </a>
      {/each}
    </div>
  {/if}
</div>

<style>
  .replays-landing {
    max-width: 640px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }

  .replays-header {
    margin-bottom: 2.5rem;
    text-align: center;
  }

  .replays-title {
    font-size: 2.25rem;
    font-weight: 700;
    margin-bottom: 0.75rem;
    color: var(--accent);
  }

  .replays-desc {
    color: var(--text-secondary);
    font-size: 0.925rem;
    line-height: 1.6;
  }

  /* Empty state */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 2rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 16px;
    text-align: center;
  }

  .empty-icon {
    color: var(--text-muted);
    margin-bottom: 1rem;
  }

  .empty-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
  }

  .empty-subtitle {
    font-size: 0.875rem;
    color: var(--text-muted);
  }

  /* Date list */
  .replay-date-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .replay-date-card {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    padding: 1.25rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 12px;
    transition: all 0.2s ease;
    text-decoration: none;
    color: inherit;
  }

  .replay-date-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-dim);
    transform: translateX(4px);
  }

  /* Calendar badge */
  .date-card-calendar {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(245, 158, 11, 0.1);
    border: 1px solid rgba(245, 158, 11, 0.2);
    border-radius: 10px;
    padding: 0.625rem 0.75rem;
    min-width: 56px;
    flex-shrink: 0;
  }

  .calendar-month {
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--accent);
    letter-spacing: 0.05em;
  }

  .calendar-day {
    font-size: 1.5rem;
    font-weight: 800;
    line-height: 1.1;
    color: var(--text-primary);
  }

  /* Card body */
  .date-card-body {
    flex: 1;
    min-width: 0;
  }

  .date-card-title {
    font-size: 1rem;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 0.125rem;
  }

  .date-card-subtitle {
    font-size: 0.825rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
  }

  .date-card-stats {
    display: flex;
    gap: 1rem;
    margin-bottom: 0.25rem;
  }

  .date-card-stat {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .date-card-finals {
    font-size: 0.8rem;
    color: var(--accent);
    font-weight: 600;
    margin-top: 0.25rem;
  }

  /* Arrow */
  .date-card-arrow {
    color: var(--text-muted);
    transition: all 0.2s ease;
    flex-shrink: 0;
  }

  .replay-date-card:hover .date-card-arrow {
    color: var(--accent);
    transform: translateX(4px);
  }

  @media (max-width: 640px) {
    .replays-landing {
      padding: 1.5rem 1rem;
    }

    .replay-date-card {
      padding: 1rem;
      gap: 1rem;
    }

    .date-card-calendar {
      min-width: 48px;
      padding: 0.5rem 0.625rem;
    }

    .calendar-day {
      font-size: 1.25rem;
    }
  }
</style>
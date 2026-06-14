<script>
  export let data;
  
  const { site, upcoming, lastEvent, topRankings, recentEvents, totalTournaments, totalUniquePlayers, totalWinners, totalEventsListed } = data;
  
  // Next event = the soonest upcoming event
  const nextEvent = upcoming.length > 0 ? upcoming[0] : null;
  
  import { getCharEmoji } from '$lib/chars.js';
  
  function formatDate(dateStr) {
    if (!dateStr) return 'TBD';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  
  function formatCountdown(dateStr) {
    if (!dateStr) return '';
    const now = new Date();
    const event = new Date(dateStr);
    const diff = event - now;
    if (diff <= 0) return 'TODAY!';
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 14) return `${Math.floor(days/7)} weeks`;
    if (days > 0) return `${days} day${days > 1 ? 's' : ''}`;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
</script>

<svelte:head>
  <title>The Dome — Biweekly Monday Melee @ Defiant Fox Games</title>
</svelte:head>

<section class="hero">
  <div class="container">
    <div class="hero-badge">⚔️ COMPETITIVE MELEE</div>
    <h1>THE <span style="color: var(--accent)">DOME</span></h1>
    <p class="tagline">{site.tagline}</p>
    
    {#if nextEvent}
      <a href="https://start.gg/{nextEvent.slug}" target="_blank" class="next-event">
        ⏰ Next event in <strong>{formatCountdown(nextEvent.date)}</strong> — Register now →
      </a>
    {:else}
      <div class="next-event">
        🏠 Biweekly Mondays @ Defiant Fox Games
      </div>
    {/if}
    
    <div class="hero-stats">
      <div class="hero-stat">
        <div class="hero-stat-value">{totalTournaments}</div>
        <div class="hero-stat-label">Events</div>
      </div>
      <div class="hero-stat-divider"></div>
      <div class="hero-stat">
        <div class="hero-stat-value">{totalUniquePlayers}</div>
        <div class="hero-stat-label">Players</div>
      </div>
      <div class="hero-stat-divider"></div>
      <div class="hero-stat">
        <div class="hero-stat-value">{totalWinners}</div>
        <div class="hero-stat-label">Winners</div>
      </div>
      <div class="hero-stat-divider"></div>
      <div class="hero-stat">
        <div class="hero-stat-value">{lastEvent ? lastEvent.numEntrants : '→'}</div>
        <div class="hero-stat-label">Last Entries</div>
      </div>
    </div>
  </div>
</section>

{#if lastEvent}
<section class="section">
  <div class="container">
    <h2 class="section-title"><span class="icon">🏆</span> Last Event Results</h2>
    <div class="card">
      <h3 style="margin-bottom: 1rem; font-size: 1.1rem;">{lastEvent.name}</h3>
      <p style="color: var(--text-secondary); margin-bottom: 1rem; font-size: 0.875rem;">
        {formatDate(lastEvent.date)} • {lastEvent.numEntrants} entrants
      </p>
      <table class="standings-table">
        <thead>
          <tr>
            <th>Place</th>
            <th>Player</th>
            <th style="text-align: right;">Character</th>
          </tr>
        </thead>
        <tbody>
          {#each lastEvent.standings as standing}
            {@const playerData = topRankings.find(p => p.tag === standing.tag)}
            {@const mainChar = playerData?.mains?.[0]?.character}
            <tr class="rank-{standing.placement}">
              <td class="place-{standing.placement}">
                {#if standing.placement === 1}🥇{:else if standing.placement === 2}🥈{:else if standing.placement === 3}🥉{:else}{standing.placement}{/if}
              </td>
              <td style="font-weight: {standing.placement <= 3 ? '600' : '400'}">
                <a href="/players/{standing.tag}" style="color: var(--text-primary);">{standing.tag}</a>
              </td>
              <td style="text-align: right; color: var(--text-muted); font-size: 0.85rem;">
                {#if mainChar}
                  {getCharEmoji(mainChar)} {mainChar}
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
      <a href="/events" style="display:inline-block; margin-top:1rem; font-size:0.9rem;">View all events →</a>
    </div>
  </div>
</section>
{/if}

<section class="section">
  <div class="container">
    <h2 class="section-title"><span class="icon">📊</span> Power Rankings</h2>
    <div class="grid-2" style="grid-template-columns: 1fr 1fr;">
      <div class="card">
        <table class="standings-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Wins</th>
              <th>Avg</th>
              <th>Main</th>
            </tr>
          </thead>
          <tbody>
            {#each topRankings as player, i}
              <tr class="rank-{i + 1}">
                <td class="place-{i + 1}">{i + 1}</td>
                <td style="font-weight: 600"><a href="/players/{player.tag}" style="color: var(--text-primary);">{player.tag}</a></td>
                <td>{player.wins}</td>
                <td style="color: var(--text-secondary)">{player.avg.toFixed(1)}</td>
                <td style="color: var(--text-muted); font-size: 0.85rem;">
                  {#if player.mains && player.mains.length > 0}
                    {getCharEmoji(player.mains[0].character)} {player.mains[0].character}
                  {:else}
                    —
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <div class="card" style="display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 1.5rem;">
        {#if topRankings.length > 0}
          <div style="text-align: center;">
            <div style="font-size: 2rem; font-weight: 800; color: var(--accent);">👑 {topRankings[0].tag}</div>
            <div style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">
              {topRankings[0].wins} win{topRankings[0].wins !== 1 ? 's' : ''} • {topRankings[0].appearances} events • {topRankings[0].avg.toFixed(1)} avg placement
            </div>
            {#if topRankings[0].mains && topRankings[0].mains.length > 0}
              <div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.25rem;">
                {#each topRankings[0].mains as main, i}
                  {getCharEmoji(main.character)} {main.character}{#if i < topRankings[0].mains.length - 1}, {/if}
                {/each}
              </div>
            {/if}
          </div>
        {/if}
        <a href="/rankings" class="badge badge-gold" style="font-size: 0.85rem;">Full Rankings →</a>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <h2 class="section-title"><span class="icon">📅</span> Recent Events</h2>
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      {#each recentEvents as event}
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
    <a href="/events" style="display:inline-block; margin-top:1.25rem; font-size:0.9rem;">View all {totalEventsListed} events →</a>
  </div>
</section>
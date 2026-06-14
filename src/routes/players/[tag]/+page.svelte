<script>
  export let data;
  
  const player = data.player;
  const history = data.history;
  
  import { getCharEmoji } from '$lib/chars.js';
  
  function formatDate(dateStr) {
    if (!dateStr) return 'TBD';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  
  function placementBadge(p) {
    if (p === 1) return '🥇';
    if (p === 2) return '🥈';
    if (p === 3) return '🥉';
    return `#${p}`;
  }
  
  function placementClass(p) {
    if (p <= 3) return `place-${p}`;
    return '';
  }
</script>

<svelte:head>
  <title>{player ? player.tag : 'Not Found'} — The Dome</title>
</svelte:head>

{#if !player}
  <section class="section">
    <div class="container" style="text-align: center; padding: 4rem 0;">
      <h1>404</h1>
      <p style="color: var(--text-secondary);">Player not found</p>
      <a href="/players">← All Players</a>
    </div>
  </section>
{:else}
  <section class="section">
    <div class="container">
      <a href="/players" style="font-size: 0.9rem; display: inline-block; margin-bottom: 1.5rem;">← All Players</a>
      
      <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem;">
        <div style="font-size: 3rem;">{player.wins > 0 ? '👑' : '🎮'}</div>
        <div>
          <h1 style="font-size: 2.5rem; font-weight: 900; line-height: 1;">{player.tag}</h1>
          <div style="color: var(--text-secondary); margin-top: 0.25rem;">
            {player.appearances} event{player.appearances !== 1 ? 's' : ''} • {player.wins} win{player.wins !== 1 ? 's' : ''} • {player.avg.toFixed(1)} avg placement
          </div>
        </div>
      </div>
      
      <!-- Character Mains Section -->
      {#if player.mains && player.mains.length > 0}
        <div class="char-section">
          <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.75rem; color: var(--text-secondary);">CHARACTER POOL</h3>
          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
            {#each player.mains as main}
              <div class="char-badge char-badge-main">
                <span style="font-size: 1.25rem;">{getCharEmoji(main.character)}</span>
                <span class="char-name">{main.character}</span>
                <span class="char-count">{main.count} game{main.count !== 1 ? 's' : ''}</span>
              </div>
            {/each}
            {#each player.secondaryChars || [] as sec}
              <div class="char-badge">
                <span style="font-size: 1rem;">{getCharEmoji(sec.character)}</span>
                <span class="char-name">{sec.character}</span>
                <span class="char-count">{sec.count}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}
      
      <div class="grid-4" style="margin-bottom: 2rem; {player.mains && player.mains.length > 0 ? '' : ''}">
        <div class="card stat-card">
          <div class="stat-value">{player.wins}</div>
          <div class="stat-label">1st Place</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value" style="color: var(--text-primary);">#{player.best}</div>
          <div class="stat-label">Best Place</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value" style="color: var(--blue);">{player.avg.toFixed(1)}</div>
          <div class="stat-label">Avg Place</div>
        </div>
        <div class="card stat-card">
          <div class="stat-value" style="color: var(--text-secondary);">{player.appearances}</div>
          <div class="stat-label">Events</div>
        </div>
      </div>
      
      <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem;">Event History</h2>
      
      {#if history.length > 0}
        <div class="card" style="padding: 0; overflow: hidden;">
          <table class="standings-table">
            <thead>
              <tr>
                <th>Event</th>
                <th style="width: 100px; text-align: center;">Place</th>
                <th style="width: 100px; text-align: center;">Entries</th>
                <th style="width: 120px;">Date</th>
              </tr>
            </thead>
            <tbody>
              {#each history as h}
                <tr>
                  <td>
                    <a href="/events/{h.eventSlug}" style="color: var(--text-primary);">{h.eventName}</a>
                  </td>
                  <td style="text-align: center;" class={placementClass(h.placement)}>
                    {placementBadge(h.placement)}
                  </td>
                  <td style="text-align: center; color: var(--text-secondary);">{h.numEntrants}</td>
                  <td style="color: var(--text-muted); font-size: 0.85rem;">{formatDate(h.date)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else}
        <div class="card" style="text-align: center; padding: 2rem;">
          <p style="color: var(--text-muted);">No event history available.</p>
        </div>
      {/if}
    </div>
  </section>
{/if}

<style>
  .char-section {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1rem 1.25rem;
    margin-bottom: 1.5rem;
  }

  .char-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: var(--bg-card-hover);
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 0.875rem;
  }

  .char-badge-main {
    background: rgba(245, 158, 11, 0.1);
    border-color: rgba(245, 158, 11, 0.3);
  }

  .char-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .char-count {
    color: var(--text-muted);
    font-size: 0.75rem;
  }
</style>
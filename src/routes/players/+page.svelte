<script>
  export let data;
  
  const players = [...data.players].sort((a, b) => {
    if (b.appearances !== a.appearances) return b.appearances - a.appearances;
    return a.avg - b.avg;
  });
  
  let searchQuery = '';
  
  $: filtered = searchQuery
    ? players.filter(p => p.tag.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (p.mains && p.mains.some(m => m.character.toLowerCase().includes(searchQuery.toLowerCase()))))
    : players;
  
  import { getCharEmoji } from '$lib/chars.js';
</script>

<svelte:head>
  <title>Players — The Dome</title>
</svelte:head>

<section class="section">
  <div class="container">
    <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.5rem;">👥 Players</h1>
    <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
      {players.length} unique players have competed at The Dome
    </p>
    
    <div style="margin-bottom: 1.5rem;">
      <input
        type="text"
        placeholder="Search players or characters..."
        bind:value={searchQuery}
        class="search-input"
        style="padding-left: 2.75rem;"
      >
    </div>
    
    <div class="player-grid">
      {#each filtered as player}
        <a href="/players/{player.tag}" class="player-card">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
            {#if player.wins > 0}
              <span style="font-size: 1.25rem;">👑</span>
            {:else}
              <span style="font-size: 1.25rem;">🎮</span>
            {/if}
            <div style="font-weight: 700; font-size: 1rem;">{player.tag}</div>
          </div>
          <div style="display: flex; gap: 1rem; font-size: 0.8rem; color: var(--text-secondary);">
            <span>{player.appearances} event{player.appearances !== 1 ? 's' : ''}</span>
            <span>{player.wins} win{player.wins !== 1 ? 's' : ''}</span>
            <span>{player.avg.toFixed(1)} avg</span>
          </div>
          {#if player.mains && player.mains.length > 0}
            <div style="display: flex; gap: 0.375rem; margin-top: 0.5rem; flex-wrap: wrap;">
              {#each player.mains.slice(0, 3) as main}
                <span class="char-pill">
                  {getCharEmoji(main.character)} {main.character}
                </span>
              {/each}
            </div>
          {/if}
          {#if player.best <= 3}
            <div style="margin-top: 0.5rem;">
              <span class="badge badge-gold">Best: #{player.best}</span>
            </div>
          {/if}
        </a>
      {/each}
    </div>
  </div>
</section>

<style>
  .player-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 1rem;
  }

  .player-card {
    display: block;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.25rem;
    text-decoration: none;
    color: var(--text-primary);
    transition: all 0.2s ease;
  }

  .player-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-dim);
  }

  .char-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.2rem 0.5rem;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 500;
    background: rgba(245, 158, 11, 0.1);
    color: var(--accent);
    border: 1px solid rgba(245, 158, 11, 0.2);
  }
</style>
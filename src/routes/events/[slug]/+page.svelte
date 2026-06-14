<script>
  export let data;
  
  const event = data.event;
  
  if (!event) {
    // 404 handled below
  }
  
  import { getCharEmoji } from '$lib/chars.js';
  
  function formatDate(dateStr) {
    if (!dateStr) return 'TBD';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }
  
  function placementEmoji(p) {
    if (p === 1) return '🥇';
    if (p === 2) return '🥈';
    if (p === 3) return '🥉';
    return `#${p}`;
  }
  
  // Group sets by bracket side
  function groupSets(sets) {
    if (!sets || sets.length === 0) return [];
    const groups = {};
    for (const s of sets) {
      const key = s.roundType || 'other';
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    }
    // Order: grand, winners, losers, other
    const order = ['grand', 'winners', 'losers', 'other'];
    return order.filter(k => groups[k]).map(k => ({
      type: k,
      label: k === 'grand' ? 'Finals' : k === 'winners' ? 'Winners Bracket' : k === 'losers' ? 'Losers Bracket' : 'Other',
      sets: groups[k]
    }));
  }
  
  // Active tab
  let activeTab = 'standings'; // 'standings' | 'bracket'
  
  // Sorted sets by round number
  let sortedSets = event?.sets ? [...event.sets].sort((a, b) => b.round - a.round) : [];
  let setGroups = groupSets(sortedSets);
</script>

<svelte:head>
  <title>{event ? event.name : 'Not Found'} — The Dome</title>
</svelte:head>

{#if !event}
  <section class="section">
    <div class="container" style="text-align: center; padding: 4rem 0;">
      <h1>404</h1>
      <p style="color: var(--text-secondary);">Event not found</p>
      <a href="/events">← Back to events</a>
    </div>
  </section>
{:else}
  <section class="section">
    <div class="container">
      <a href="/events" style="font-size: 0.9rem; display: inline-block; margin-bottom: 1.5rem;">← All Events</a>
      
      <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.25rem;">{event.name}</h1>
      <div style="color: var(--text-secondary); margin-bottom: 0.5rem;">
        {formatDate(event.date)} • {event.venueName || 'Defiant Fox Games'}, {event.city || 'Tacoma, WA'}
      </div>
      <div style="display: flex; gap: 0.75rem; margin-bottom: 2rem; flex-wrap: wrap;">
        <span class="badge badge-blue">{event.numEntrants} entrants</span>
        {#if event.state === 'COMPLETED'}
          <span class="badge badge-green">Completed</span>
        {:else}
          <span class="badge badge-gold">{event.state}</span>
        {/if}
        <a href="{event.startggUrl}" target="_blank" class="badge" style="background: rgba(245, 158, 11, 0.1); color: var(--accent); border: 1px solid rgba(245, 158, 11, 0.3);">View on Start.gg →</a>
      </div>
      
      <!-- Tab switcher: Standings vs Bracket -->
      {#if event.sets && event.sets.length > 0}
        <div class="tabs" style="margin-bottom: 1.5rem;">
          <button class="tab" class:active={activeTab === 'standings'} on:click={() => activeTab = 'standings'}>
            🏆 Standings
          </button>
          <button class="tab" class:active={activeTab === 'bracket'} on:click={() => activeTab = 'bracket'}>
            ⚔️ Bracket Results
          </button>
        </div>
      {/if}
      
      {#if activeTab === 'bracket' && event.sets && event.sets.length > 0}
        <!-- Bracket Results Tab -->
        {#each setGroups as group}
          <div style="margin-bottom: 2rem;">
            <div class="bracket-group-header">
              {#if group.type === 'grand'}
                <span class="badge badge-gold">{group.label}</span>
              {:else if group.type === 'winners'}
                <span class="badge badge-green">{group.label}</span>
              {:else if group.type === 'losers'}
                <span style="display: inline-block; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3);">{group.label}</span>
              {:else}
                <span class="badge">{group.label}</span>
              {/if}
            </div>
            
            <div class="set-list">
              {#each group.sets as set}
                <div class="set-card">
                  <div class="set-round">{set.roundLabel}</div>
                  <div class="set-players">
                    <div class="set-player" class:winner={set.player1Score > set.player2Score} class:loser={set.player1Score < set.player2Score}>
                      <span class="set-player-name">
                        <a href="/players/{set.player1}" style="color: var(--text-primary);">{set.player1}</a>
                      </span>
                      {#if set.games && set.games.length > 0}
                        {@const p1chars = [...new Set(set.games.flatMap(g => g.p1Chars))]}
                        <span class="set-player-chars">
                          {#each p1chars as char}{getCharEmoji(char)} {char}{#if char !== p1chars[p1chars.length - 1]}, {/if}{/each}
                        </span>
                      {/if}
                      <span class="set-score" class:winner-score={set.player1Score > set.player2Score}>{set.player1Score}</span>
                    </div>
                    <div class="set-vs">vs</div>
                    <div class="set-player" class:winner={set.player2Score > set.player1Score} class:loser={set.player2Score < set.player1Score}>
                      <span class="set-player-name">
                        <a href="/players/{set.player2}" style="color: var(--text-primary);">{set.player2}</a>
                      </span>
                      {#if set.games && set.games.length > 0}
                        {@const p2chars = [...new Set(set.games.flatMap(g => g.p2Chars))]}
                        <span class="set-player-chars">
                          {#each p2chars as char}{getCharEmoji(char)} {char}{#if char !== p2chars[p2chars.length - 1]}, {/if}{/each}
                        </span>
                      {/if}
                      <span class="set-score" class:winner-score={set.player2Score > set.player1Score}>{set.player2Score}</span>
                    </div>
                  </div>
                  {#if set.games && set.games.length > 0}
                    <div class="set-games">
                      {#each set.games as game, i}
                        <span class="game-result" class:game-win={game.winnerTag === set.player1 || game.winnerId === set.player1EntrantId}>
                          G{game.orderNum}
                          {#if game.p1Chars.length > 0 || game.p2Chars.length > 0}
                            ({#if game.p1Chars.length > 0}{getCharEmoji(game.p1Chars[0])}{/if} vs {#if game.p2Chars.length > 0}{getCharEmoji(game.p2Chars[0])}{/if})
                          {/if}
                        </span>
                      {/each}
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          </div>
        {/each}
      {:else if event.standings && event.standings.length > 0}
        <!-- Standings Tab -->
        <div class="card" style="padding: 0; overflow: hidden;">
          <table class="standings-table">
            <thead>
              <tr>
                <th style="width: 80px;">Place</th>
                <th>Player</th>
              </tr>
            </thead>
            <tbody>
              {#each event.standings as standing}
                <tr class="rank-{standing.placement}">
                  <td class="place-{standing.placement}">
                    {placementEmoji(standing.placement)}
                  </td>
                  <td>
                    <a href="/players/{standing.tag}" style="font-weight: {standing.placement <= 3 ? '600' : '400'}; color: var(--text-primary);">
                      {standing.tag}
                    </a>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else if event.state === 'COMPLETED'}
        <div class="card" style="text-align: center; padding: 2rem;">
          <p style="color: var(--text-muted);">Standings data not available for this event.</p>
          <a href="{event.startggUrl}" target="_blank" style="margin-top: 0.5rem; display: inline-block;">View results on Start.gg →</a>
        </div>
      {:else}
        <div class="card" style="text-align: center; padding: 2rem;">
          <p style="color: var(--text-muted);">This event hasn't started yet. Check back after {formatDate(event.date)}!</p>
          <a href="{event.startggUrl}" target="_blank" style="margin-top: 0.5rem; display: inline-block;">Register on Start.gg →</a>
        </div>
      {/if}
    </div>
  </section>
{/if}

<style>
  .bracket-group-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--border);
  }

  .set-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1rem;
  }

  .set-card {
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 0.75rem 1rem;
    transition: all 0.2s ease;
  }

  .set-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-dim);
  }

  .set-round {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 500;
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .set-players {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .set-player {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
    min-width: 0;
  }

  .set-player.winner .set-player-name {
    font-weight: 700;
    color: var(--text-primary);
  }

  .set-player.loser .set-player-name {
    color: var(--text-muted);
  }

  .set-player.winner .set-score {
    color: var(--accent);
    font-weight: 800;
  }

  .set-player-chars {
    font-size: 0.75rem;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .set-player-name {
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .set-score {
    font-size: 1.1rem;
    font-weight: 700;
    min-width: 24px;
    text-align: center;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .winner-score {
    color: var(--accent) !important;
  }

  .set-vs {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    flex-shrink: 0;
  }

  .set-games {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    margin-top: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1px solid rgba(51, 65, 85, 0.3);
  }

  .game-result {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    font-size: 0.7rem;
    color: var(--text-muted);
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid transparent;
  }

  .game-win {
    color: var(--text-primary);
    background: rgba(245, 158, 11, 0.08);
    border-color: rgba(245, 158, 11, 0.15);
  }

  @media (max-width: 640px) {
    .set-players {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.25rem;
    }

    .set-vs {
      display: none;
    }

    .set-player {
      width: 100%;
    }
  }
</style>
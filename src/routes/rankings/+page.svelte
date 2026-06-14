<script>
  export let data;
  
  const rankings = data.rankings;
  
  import { getCharEmoji } from '$lib/chars.js';
  
  // Sort by wins desc, then avg placement asc
  const sorted = [...rankings].sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.avg - b.avg;
  });
  
  function placementEmoji(p) {
    if (p === 1) return '🥇';
    if (p === 2) return '🥈';
    if (p === 3) return '🥉';
    return `#${p}`;
  }
</script>

<svelte:head>
  <title>Rankings — The Dome</title>
</svelte:head>

<section class="section">
  <div class="container">
    <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 0.5rem;">📊 Power Rankings</h1>
    <p style="color: var(--text-secondary); margin-bottom: 2rem;">
      All-time standings ranked by tournament wins, then average placement
    </p>
    
    {#if sorted.length > 0}
      <!-- Top 3 podium -->
      {#if sorted.length >= 3}
        <div class="grid-3" style="margin-bottom: 2rem; gap: 1rem;">
          <!-- 2nd place -->
          <div class="card stat-card" style="order: 1; border-color: rgba(209, 213, 219, 0.3);">
            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🥈</div>
            <div style="font-size: 1.25rem; font-weight: 700;">{sorted[1].tag}</div>
            {#if sorted[1].mains && sorted[1].mains.length > 0}
              <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.25rem;">
                {#each sorted[1].mains.slice(0, 2) as main, i}
                  {getCharEmoji(main.character)} {main.character}{#if i < sorted[1].mains.slice(0, 2).length - 1}, {/if}
                {/each}
              </div>
            {/if}
            <div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.5rem;">
              {sorted[1].wins} win{sorted[1].wins !== 1 ? 's' : ''} • {sorted[1].avg.toFixed(1)} avg
            </div>
            <div style="color: var(--text-muted); font-size: 0.75rem; margin-top: 0.25rem;">
              {sorted[1].appearances} event{sorted[1].appearances !== 1 ? 's' : ''}
            </div>
          </div>
          <!-- 1st place -->
          <div class="card stat-card" style="order: 2; border-color: rgba(251, 191, 36, 0.4); box-shadow: 0 0 30px rgba(245, 158, 11, 0.1);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">👑</div>
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent);">{sorted[0].tag}</div>
            {#if sorted[0].mains && sorted[0].mains.length > 0}
              <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.25rem;">
                {#each sorted[0].mains.slice(0, 2) as main, i}
                  {getCharEmoji(main.character)} {main.character}{#if i < sorted[0].mains.slice(0, 2).length - 1}, {/if}
                {/each}
              </div>
            {/if}
            <div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.5rem;">
              {sorted[0].wins} win{sorted[0].wins !== 1 ? 's' : ''} • {sorted[0].avg.toFixed(1)} avg
            </div>
            <div style="color: var(--text-muted); font-size: 0.75rem; margin-top: 0.25rem;">
              {sorted[0].appearances} event{sorted[0].appearances !== 1 ? 's' : ''}
            </div>
          </div>
          <!-- 3rd place -->
          <div class="card stat-card" style="order: 3; border-color: rgba(217, 119, 6, 0.3);">
            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🥉</div>
            <div style="font-size: 1.25rem; font-weight: 700;">{sorted[2].tag}</div>
            {#if sorted[2].mains && sorted[2].mains.length > 0}
              <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 0.25rem;">
                {#each sorted[2].mains.slice(0, 2) as main, i}
                  {getCharEmoji(main.character)} {main.character}{#if i < sorted[2].mains.slice(0, 2).length - 1}, {/if}
                {/each}
              </div>
            {/if}
            <div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 0.5rem;">
              {sorted[2].wins} win{sorted[2].wins !== 1 ? 's' : ''} • {sorted[2].avg.toFixed(1)} avg
            </div>
            <div style="color: var(--text-muted); font-size: 0.75rem; margin-top: 0.25rem;">
              {sorted[2].appearances} event{sorted[2].appearances !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      {/if}
      
      <!-- Full table -->
      <div class="card" style="padding: 0; overflow: hidden;">
        <table class="standings-table">
          <thead>
            <tr>
              <th style="width: 50px;">Rank</th>
              <th>Player</th>
              <th style="width: 120px;">Character</th>
              <th style="width: 60px; text-align: center;">Wins</th>
              <th style="width: 70px; text-align: center;">Events</th>
              <th style="width: 70px; text-align: center;">Avg</th>
              <th style="width: 60px; text-align: center;">Best</th>
            </tr>
          </thead>
          <tbody>
            {#each sorted as player, i}
              <tr class="rank-{i + 1}">
                <td class="place-{i + 1}">{i + 1}</td>
                <td>
                  <a href="/players/{player.tag}" style="font-weight: {i < 3 ? '600' : '400'}; color: var(--text-primary);">
                    {player.tag}
                  </a>
                </td>
                <td style="color: var(--text-muted); font-size: 0.85rem;">
                  {#if player.mains && player.mains.length > 0}
                    {#each player.mains.slice(0, 2) as main, j}
                      {getCharEmoji(main.character)} {main.character}{#if j < player.mains.slice(0, 2).length - 1}, {/if}
                    {/each}
                  {:else}
                    —
                  {/if}
                </td>
                <td style="text-align: center; font-weight: {player.wins > 0 ? '700' : '400'}; color: {player.wins > 0 ? 'var(--accent)' : 'var(--text-secondary)'};">
                  {player.wins}
                </td>
                <td style="text-align: center; color: var(--text-secondary);">{player.appearances}</td>
                <td style="text-align: center; color: var(--text-secondary);">{player.avg.toFixed(1)}</td>
                <td style="text-align: center; color: var(--text-secondary);">#{player.best}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {:else}
      <div class="card" style="text-align: center; padding: 2rem;">
        <p style="color: var(--text-muted);">No ranking data available yet.</p>
      </div>
    {/if}
  </div>
</section>
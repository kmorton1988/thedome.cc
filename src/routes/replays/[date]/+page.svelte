<script>
  export let data;
  import { page } from '$app/stores';
  import { matchSlug } from '$lib/slug.js';

  $: currentDate = $page.params.date;
  $: eventData = { date: data.date, matches: data.matches };
  $: matches = eventData.matches || [];
  
  let searchQuery = '';
  let activeFilter = 'all'; // 'all' | 'winners' | 'losers' | 'grand'
  
  // Track which match has inline embed expanded
  let expandedVideo = null;
  
  // Filter matches by bracket side
  $: filteredBySide = activeFilter === 'all'
    ? matches
    : matches.filter(m => m.roundType === activeFilter);
  
  // Apply search filter (player names or characters)
  $: filteredReplays = filteredBySide.filter(m =>
    searchQuery === '' ||
    m.player1.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.player2.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.char1 && m.char1.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (m.char2 && m.char2.toLowerCase().includes(searchQuery.toLowerCase())) ||
    m.round.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Group matches by round for visual sections
  $: groupedMatches = (() => {
    const groups = [];
    let currentRound = null;
    
    for (const match of filteredReplays) {
      if (match.round !== currentRound) {
        currentRound = match.round;
        groups.push({
          round: match.round,
          roundLabel: match.roundLabel,
          roundType: match.roundType,
          matches: [match],
        });
      } else {
        groups[groups.length - 1].matches.push(match);
      }
    }
    return groups;
  })();
  
  // Format date string
  function formatDate(dateStr) {
    const parts = dateStr.split('-').map(Number);
    const date = new Date(parts[2], parts[0] - 1, parts[1]);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
  
  $: uniquePlayers = (() => {
    const set = new Set();
    for (const m of matches) {
      if (m.player1) set.add(m.player1);
      if (m.player2) set.add(m.player2);
    }
    return set.size;
  })();
</script>

<svelte:head>
  <title>{formatDate(currentDate)} Replays — The Dome</title>
</svelte:head>

<div class="replays-date-page fade-in">
  <!-- Breadcrumb -->
  <nav class="breadcrumb-nav">
    <a href="/replays" class="breadcrumb-link">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 16px; height: 16px; min-width: 16px; min-height: 16px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
      All Replays
    </a>
  </nav>

  <!-- Header -->
  <div class="date-header">
    <h1 class="date-title">{formatDate(currentDate)}</h1>
    <p class="date-subtitle">
      {matches.length} matches • {uniquePlayers} players
       </p>
  </div>

  <!-- Search + Filters -->
  <div class="controls">
    <div class="search-wrap">
      <div class="search-icon">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 18px; height: 18px; min-width: 18px; min-height: 18px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
      </div>
      <input 
        type="text" 
        bind:value={searchQuery}
        placeholder="Search players or characters..." 
        class="search-input"
      >
    </div>
    <div class="filter-row">
      <button 
        class="filter-btn" 
        class:active={activeFilter === 'all'}
        on:click={() => activeFilter = 'all'}
      >All</button>
      <button 
        class="filter-btn filter-winners" 
        class:active={activeFilter === 'winners'}
        on:click={() => activeFilter = 'winners'}
      >Winners</button>
      <button 
        class="filter-btn filter-losers" 
        class:active={activeFilter === 'losers'}
        on:click={() => activeFilter = 'losers'}
      >Losers</button>
      <button 
        class="filter-btn filter-grand" 
        class:active={activeFilter === 'grand'}
        on:click={() => activeFilter = 'grand'}
      >Finals</button>
    </div>
  </div>

  <!-- Match Groups -->
  {#if groupedMatches.length === 0}
    <div class="empty-state">
      <p class="empty-text">
        {#if searchQuery}
          No matches found for "{searchQuery}"
        {:else}
          No matches in this bracket side.
        {/if}
      </p>
    </div>
  {:else}
    {#each groupedMatches as group}
      <section class="round-section">
        <div class="round-header">
          <span class="round-badge round-badge-{group.roundType}">{group.round}</span>
          <h2 class="round-title">{group.roundLabel}</h2>
        </div>
        
        <div class="match-list">
          {#each group.matches as match}
            {@const slug = matchSlug(match)}
            {@const hasVideo = !!match.youtubeId}
            {@const isExpanded = expandedVideo === slug}
            <div class="match-item">
              <a href="/replays/{currentDate}/{slug}" class="match-card">
                <div class="match-players">
                  <div class="match-player">
                    <span class="player-tag">{match.player1}</span>
                    {#if match.char1}
                      <span class="player-char">{match.char1}</span>
                    {/if}
                  </div>
                  <span class="match-vs">vs</span>
                  <div class="match-player">
                    <span class="player-tag">{match.player2}</span>
                    {#if match.char2}
                      <span class="player-char">{match.char2}</span>
                    {/if}
                  </div>
                </div>
                {#if hasVideo}
                  <span class="video-badge" title="Video available">
                    <svg fill="currentColor" viewBox="0 0 24 24" style="width: 14px; height: 14px;"><path d="M8 5v14l11-7z"/></svg>
                  </span>
                {/if}
              </a>
              <!-- Inline video expand button -->
              {#if hasVideo}
                <button 
                  class="watch-btn" 
                  class:active={isExpanded}
                  on:click={() => expandedVideo = isExpanded ? null : slug}
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 14px; height: 14px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="{isExpanded ? 'M6 18L18 6M6 6l12 12' : 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z'}"></path></svg>
                  {isExpanded ? 'Hide' : 'Watch'}
                </button>
              {/if}
              {#if hasVideo && isExpanded}
                <div class="inline-video fade-in">
                  <div class="inline-video-wrapper">
                    <iframe 
                      src="https://www.youtube-nocookie.com/embed/{match.youtubeId}?rel=0" 
                      title="{match.player1} vs {match.player2}"
                      frameborder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      allowfullscreen
                    ></iframe>
                  </div>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/each}
  {/if}
</div>

<style>
  .replays-date-page {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }

  /* Breadcrumb */
  .breadcrumb-nav {
    margin-bottom: 1.5rem;
  }

  .breadcrumb-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-secondary);
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.2s;
  }

  .breadcrumb-link:hover {
    color: var(--accent);
  }

  /* Header */
  .date-header {
    margin-bottom: 2rem;
  }

  .date-title {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
    color: var(--text-primary);
  }

  .date-subtitle {
    font-size: 0.9rem;
    color: var(--text-secondary);
  }

  /* Controls */
  .controls {
    margin-bottom: 2rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .search-wrap {
    position: relative;
  }

  .search-icon {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    padding-left: 1rem;
    display: flex;
    align-items: center;
    color: var(--text-muted);
    pointer-events: none;
  }

  .search-wrap:focus-within .search-icon {
    color: var(--accent);
  }

  .filter-row {
    display: flex;
    gap: 0.5rem;
  }

  /* Empty state */
  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3rem 2rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 12px;
  }

  .empty-text {
    color: var(--text-secondary);
    font-size: 0.9rem;
  }

  /* Filter buttons */
  .filter-btn {
    padding: 0.5rem 1rem;
    border-radius: 8px;
    font-size: 0.825rem;
    font-weight: 600;
    background: var(--bg-card);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .filter-btn:hover {
    background: var(--bg-card-hover);
    border-color: var(--text-muted);
  }

  .filter-btn.active.filter-winners,
  .filter-winners:hover {
    border-color: #22c55e;
    color: #22c55e;
    background: rgba(34, 197, 94, 0.1);
  }

  .filter-btn.active.filter-losers,
  .filter-losers:hover {
    border-color: #ef4444;
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }

  .filter-btn.active.filter-grand,
  .filter-grand:hover {
    border-color: var(--accent);
    color: var(--accent);
    background: rgba(245, 158, 11, 0.1);
  }

  .filter-btn.active {
    border-color: var(--accent);
    color: var(--accent);
    background: rgba(245, 158, 11, 0.1);
  }

  /* Round sections */
  .round-section {
    margin-bottom: 1.5rem;
  }

  .round-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
    padding: 0.5rem 0;
  }

  .round-badge {
    display: inline-block;
    padding: 0.25rem 0.625rem;
    border-radius: 6px;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .round-badge-winners {
    background: rgba(34, 197, 94, 0.15);
    color: #4ade80;
    border: 1px solid rgba(34, 197, 94, 0.3);
  }

  .round-badge-losers {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }

  .round-badge-grand {
    background: rgba(245, 158, 11, 0.2);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.3);
  }

  .round-title {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  /* Match list */
  .match-list {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  /* Match item — wraps the card + video */
  .match-item {
    display: flex;
    flex-direction: column;
  }

  /* Match card */
  .match-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.875rem 1.125rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 10px;
    transition: all 0.2s ease;
    text-decoration: none;
    color: inherit;
  }

  .match-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-dim);
  }

  /* Video badge on card */
  .video-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: rgba(245, 158, 11, 0.15);
    color: var(--accent);
    flex-shrink: 0;
    margin-left: 0.5rem;
  }

  /* Match players */
  .match-players {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex: 1;
    min-width: 0;
  }

  .match-player {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .player-tag {
    font-weight: 700;
    font-size: 0.95rem;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .player-char {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 500;
  }

  .match-vs {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    flex-shrink: 0;
    padding: 0 0.125rem;
  }

  /* Watch button */
  .watch-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.375rem 0.75rem;
    background: transparent;
    border: 1px solid var(--border);
    border-top: none;
    border-radius: 0 0 8px 8px;
    color: var(--text-muted);
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    margin: 0 0.5rem;
    width: fit-content;
  }

  .watch-btn:hover {
    color: var(--accent);
    border-color: var(--accent-dim);
    background: rgba(245, 158, 11, 0.05);
  }

  .watch-btn.active {
    color: var(--accent);
    border-color: var(--accent-dim);
    background: rgba(245, 158, 11, 0.1);
  }

  /* Inline video */
  .inline-video {
    margin: 0 0 0.375rem;
    padding: 0.5rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-top: none;
    border-radius: 0 0 10px 10px;
  }

  .inline-video-wrapper {
    position: relative;
    width: 100%;
    padding-bottom: 56.25%;
    border-radius: 6px;
    overflow: hidden;
    background: #000;
  }

  .inline-video-wrapper iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: none;
  }

  /* Move the card border-radius when video is open */
  .match-item .match-card {
    border-radius: 10px 10px 0 0;
  }

  .match-item:only-child .match-card,
  .match-item:last-child:not(:has(.watch-btn)) .match-card {
    border-radius: 10px;
  }

  /* Mobile tweaks */
  @media (max-width: 640px) {
    .replays-date-page {
      padding: 1.5rem 1rem;
    }

    .date-title {
      font-size: 1.75rem;
    }

    .match-players {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.25rem;
    }

    .match-vs {
      align-self: center;
      padding: 0.125rem 0;
    }

    .match-card {
      padding: 0.75rem 1rem;
    }
  }
</style>
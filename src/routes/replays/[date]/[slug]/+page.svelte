<script>
  export let data;
  import { page } from '$app/stores';
  import { matchSlug } from '$lib/slug.js';
  
  $: currentDate = $page.params.date;
  $: match = data.match;
  
  // Navigation helpers
  $: allMatches = [];
  $: currentIndex = data.matchIndex;
  $: prevMatch = data.prevMatch;
  $: nextMatch = data.nextMatch;
  $: totalMatches = data.totalMatches;
  
  // Format date
  function formatDate(dateStr) {
    const parts = dateStr.split('-').map(Number);
    const date = new Date(parts[2], parts[0] - 1, parts[1]);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
  
  // Round colors
  const roundColors = {
    winners: { bg: 'rgba(34, 197, 94, 0.15)', text: '#4ade80', border: 'rgba(34, 197, 94, 0.3)' },
    losers: { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' },
    grand: { bg: 'rgba(245, 158, 11, 0.2)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' },
  };
  
  $: colors = match ? roundColors[match.roundType] || roundColors.grand : roundColors.grand;
  
  // YouTube embed state
  let showEmbed = false;
  $: hasVideo = match?.youtubeId;
</script>

<svelte:head>
  {#if match}
    <title>{match.roundLabel} — {match.player1} vs {match.player2} — The Dome</title>
  {:else}
    <title>Match Not Found — The Dome</title>
  {/if}
</svelte:head>

{#if match}
  <div class="match-page fade-in">
    <!-- Breadcrumb -->
    <nav class="breadcrumb-nav">
      <a href="/replays" class="breadcrumb-link">All Replays</a>
      <span class="breadcrumb-sep">›</span>
      <a href="/replays/{currentDate}" class="breadcrumb-link">{formatDate(currentDate)}</a>
      <span class="breadcrumb-sep">›</span>
      <span class="breadcrumb-current">{match.round}</span>
    </nav>
    
    <!-- Round Badge -->
    <div class="round-badge-row">
      <span class="round-badge" style="background: {colors.bg}; color: {colors.text}; border: 1px solid {colors.border};">
        {match.round}
      </span>
      <span class="round-label">{match.roundLabel}</span>
    </div>
    
    <!-- Match Header -->
    <div class="match-header">
      <div class="player-column">
        <span class="player-tag">{match.player1}</span>
        {#if match.char1}
          <span class="player-char">{match.char1}</span>
        {/if}
      </div>
      <div class="vs-divider">
        <span class="vs-text">VS</span>
      </div>
      <div class="player-column">
        <span class="player-tag">{match.player2}</span>
        {#if match.char2}
          <span class="player-char">{match.char2}</span>
        {/if}
      </div>
    </div>
    
    <!-- YouTube Video -->
    {#if hasVideo}
      <div class="video-section">
        {#if showEmbed}
          <div class="video-wrapper">
            <iframe 
              src="https://www.youtube-nocookie.com/embed/{match.youtubeId}?rel=0" 
              title="{match.player1} vs {match.player2} — {match.roundLabel}"
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen
            ></iframe>
          </div>
        {:else}
          <button class="play-button" on:click={() => showEmbed = true}>
            <div class="play-icon">
              <svg fill="currentColor" viewBox="0 0 24 24" style="width: 32px; height: 32px;"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <span class="play-label">Watch Match</span>
          </button>
        {/if}
      </div>
    {/if}
    
    <!-- Download -->
    <a href="/replay-files/{match.path}" class="download-card" download>
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 20px; height: 20px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
      <div class="download-info">
        <span class="download-label">Download Replay</span>
        <span class="download-sub">.zip — watch in Slippi</span>
      </div>
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 16px; height: 16px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
    </a>
    
    <!-- Match Navigation -->
    <div class="match-nav">
      {#if prevMatch}
        <a href="/replays/{currentDate}/{matchSlug(prevMatch)}" class="nav-btn nav-prev">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 16px; height: 16px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
          <span class="nav-text">{prevMatch.player1} vs {prevMatch.player2}</span>
        </a>
      {:else}
        <span class="nav-btn nav-disabled"></span>
      {/if}
      
      <span class="nav-counter">{currentIndex + 1} / {totalMatches}</span>
      
      {#if nextMatch}
        <a href="/replays/{currentDate}/{matchSlug(nextMatch)}" class="nav-btn nav-next">
          <span class="nav-text">{nextMatch.player1} vs {nextMatch.player2}</span>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="width: 16px; height: 16px; flex-shrink: 0;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
        </a>
      {:else}
        <span class="nav-btn nav-disabled"></span>
      {/if}
    </div>
  </div>
{:else}
  <div class="match-page fade-in">
    <div class="not-found">
      <h2>Match Not Found</h2>
      <p>This replay doesn't exist or the link may be incorrect.</p>
      <a href="/replays" class="back-link">← Back to Replays</a>
    </div>
  </div>
{/if}

<style>
  .match-page {
    max-width: 640px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }
  
  /* Breadcrumb */
  .breadcrumb-nav {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
    font-size: 0.85rem;
  }
  
  .breadcrumb-link {
    color: var(--text-secondary);
    text-decoration: none;
    transition: color 0.2s;
  }
  
  .breadcrumb-link:hover {
    color: var(--accent);
  }
  
  .breadcrumb-sep {
    color: var(--text-muted);
  }
  
  .breadcrumb-current {
    color: var(--accent);
    font-weight: 600;
  }
  
  /* Round badge */
  .round-badge-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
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
  
  .round-label {
    font-size: 0.9rem;
    color: var(--text-secondary);
    font-weight: 500;
  }
  
  /* Match header — big player vs */
  .match-header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    margin-bottom: 2rem;
    padding: 1.5rem 0;
  }
  
  .player-column {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    flex: 1;
    min-width: 0;
  }
  
  .player-tag {
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  
  .player-char {
    font-size: 0.9rem;
    color: var(--text-muted);
    font-weight: 500;
    margin-top: 0.25rem;
  }
  
  .vs-divider {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  
  .vs-text {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-muted);
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    letter-spacing: 0.05em;
  }
  
  /* Video section */
  .video-section {
    margin-bottom: 1.5rem;
  }
  
  .video-wrapper {
    position: relative;
    width: 100%;
    padding-bottom: 56.25%;
    border-radius: 12px;
    overflow: hidden;
    background: #000;
  }
  
  .video-wrapper iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: none;
  }
  
  .play-button {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 2rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .play-button:hover {
    border-color: var(--accent-dim);
    background: var(--bg-card-hover);
  }
  
  .play-icon {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: rgba(245, 158, 11, 0.15);
    border: 2px solid var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--accent);
    transition: all 0.2s ease;
  }
  
  .play-button:hover .play-icon {
    background: rgba(245, 158, 11, 0.25);
    transform: scale(1.05);
  }
  
  .play-label {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
  }
  
  /* Download card */
  .download-card {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    background: var(--bg-card);
    border: 1px solid var(--border);
    border-radius: 10px;
    text-decoration: none;
    color: inherit;
    transition: all 0.2s ease;
    margin-bottom: 1.5rem;
  }
  
  .download-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-dim);
  }
  
  .download-info {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  
  .download-label {
    font-weight: 600;
    font-size: 0.9rem;
    color: var(--text-primary);
  }
  
  .download-sub {
    font-size: 0.75rem;
    color: var(--text-muted);
  }
  
  /* Match navigation */
  .match-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-top: 1rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
  }
  
  .nav-btn {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.625rem 0.875rem;
    border-radius: 8px;
    background: var(--bg-card);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 500;
    text-decoration: none;
    transition: all 0.2s ease;
    max-width: 200px;
  }
  
  .nav-btn:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-dim);
    color: var(--text-primary);
  }
  
  .nav-disabled {
    visibility: hidden;
  }
  
  .nav-text {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .nav-counter {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 500;
    flex-shrink: 0;
  }
  
  /* Not found */
  .not-found {
    text-align: center;
    padding: 4rem 2rem;
  }
  
  .not-found h2 {
    color: var(--text-primary);
    margin-bottom: 0.5rem;
  }
  
  .not-found p {
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }
  
  .back-link {
    color: var(--accent);
    text-decoration: none;
    font-weight: 600;
  }
  
  .back-link:hover {
    text-decoration: underline;
  }
  
  /* Mobile */
  @media (max-width: 640px) {
    .match-page {
      padding: 1.5rem 1rem;
    }
    
    .player-tag {
      font-size: 1.2rem;
    }
    
    .match-header {
      gap: 1rem;
    }
    
    .nav-text {
      display: none;
    }
    
    .nav-btn {
      max-width: unset;
    }
  }
</style>
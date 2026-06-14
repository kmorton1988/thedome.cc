<script>
  import '../app.css';
  
  export let data;
  
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/events', label: 'Events' },
    { href: '/rankings', label: 'Rankings' },
    { href: '/players', label: 'Players' },
    { href: '/replays', label: 'Replays' },
  ];
  
  // Next upcoming event for footer link
  $: nextEvent = data.upcoming.length > 0 ? data.upcoming[0] : null;
</script>

<nav>
  <div class="container">
    <a href="/" class="logo">⚡ THE DOME</a>
    <ul class="nav-links">
      {#each navLinks as link}
        <li>
          <a href={link.href}>{link.label}</a>
        </li>
      {/each}
    </ul>
  </div>
</nav>

<slot />

<footer>
  <div class="container">
    <p>The Dome © 2026 — Biweekly Monday Melee @ <a href="https://defiantfoxgames.com" target="_blank">Defiant Fox Games</a>, Tacoma WA</p>
    <p style="margin-top: 0.5rem;">
      Data from <a href="https://start.gg" target="_blank">Start.gg</a> • 
      {#if nextEvent}
        <a href="{nextEvent.startggUrl}" target="_blank">Register for next event</a>
      {:else}
        <a href="https://start.gg" target="_blank">Find events on Start.gg</a>
      {/if}
    </p>
  </div>
</footer>
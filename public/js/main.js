/* ===========================================================
   main.js — Viktor × Jakpøt Personal Hub
   System theme, Duality switch, Scroll reveal,
   Clipboard API (neutral feedback), Visit counter, Spotify
   =========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* -------------------------------------------------
     1. SCROLL REVEAL
     ------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('shown');
          revealObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealEls.forEach((el) => revealObs.observe(el));


  /* -------------------------------------------------
     2. THEME — System preference + manual override
     ------------------------------------------------- */
  const themeBtn = document.getElementById('theme-toggle');
  const body = document.body;
  const html = document.documentElement;

  // Sync body class with html class (set by <head> script)
  if (html.classList.contains('light')) {
    body.classList.add('light');
  }

  themeBtn.addEventListener('click', () => {
    const isLight = html.classList.contains('light');
    if (isLight) {
      html.classList.remove('light');
      body.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      html.classList.add('light');
      body.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  });

  // Live system theme listener (if no manual override)
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (localStorage.getItem('theme')) return;
    if (e.matches) {
      html.classList.add('light');
      body.classList.add('light');
    } else {
      html.classList.remove('light');
      body.classList.remove('light');
    }
  });


  /* -------------------------------------------------
     3. DUALITY SWITCH — Viktor ↔ Jakpøt
     ------------------------------------------------- */
  const nameViktor = document.getElementById('name-viktor');
  const nameJakpot = document.getElementById('name-jakpot');
  const tagPro = document.getElementById('tag-pro');
  const tagGeek = document.getElementById('tag-geek');
  const cardsPro = document.getElementById('cards-pro');
  const cardsGeek = document.getElementById('cards-geek');

  let currentMode = 'pro';
  let isAnimating = false;

  window.switchTo = function switchTo(mode) {
    if (mode === currentMode || isAnimating) return;
    isAnimating = true;

    const isPro = mode === 'pro';

    nameViktor.classList.toggle('active', isPro);
    nameViktor.classList.toggle('faded', !isPro);
    nameJakpot.classList.toggle('active', !isPro);
    nameJakpot.classList.toggle('faded', isPro);

    tagPro.classList.toggle('on', isPro);
    tagPro.classList.toggle('off', !isPro);
    tagGeek.classList.toggle('on', !isPro);
    tagGeek.classList.toggle('off', isPro);

    const outgoing = isPro ? cardsGeek : cardsPro;
    const incoming = isPro ? cardsPro : cardsGeek;

    outgoing.classList.remove('visible');
    outgoing.classList.add('hidden-up');

    incoming.classList.remove('hidden-up', 'hidden-down');
    incoming.classList.add('hidden-down');

    setTimeout(() => {
      incoming.classList.remove('hidden-down');
      incoming.classList.add('visible');
      isAnimating = false;
    }, 300);

    currentMode = mode;
  };


  /* -------------------------------------------------
     4. CLIPBOARD API — Neutral feedback
     -------------------------------------------------
     Icon swaps to ✔️ (same color), border brightens
     briefly. No text change, no green.
     ------------------------------------------------- */
  const copyButtons = document.querySelectorAll('.bento-copyable');

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pseudo = btn.dataset.copy;

      try {
        await navigator.clipboard.writeText(pseudo);
      } catch (err) {
        // Fallback for HTTP / older browsers
        const textarea = document.createElement('textarea');
        textarea.value = pseudo;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      // Neutral feedback: icon swap + border highlight
      btn.classList.add('copied');

      setTimeout(() => {
        btn.classList.remove('copied');
      }, 2000);
    });
  });


  /* -------------------------------------------------
     5. VISITOR COUNTER — counterapi.dev
     ------------------------------------------------- */
  async function fetchVisitorCount() {
    const countEl = document.getElementById('visit-count');
    if (!countEl) return;

    try {
      const res = await fetch(
        'https://api.counterapi.dev/v1/viktorvenet/hub/up'
      );
      if (!res.ok) throw new Error('Counter API unavailable');

      const data = await res.json();
      const count = data.count || 0;
      countEl.textContent = count.toLocaleString('fr-FR');
    } catch (err) {
      console.warn('Visit counter unavailable:', err.message);
      countEl.textContent = '—';
    }
  }

  fetchVisitorCount();


  /* -------------------------------------------------
     6. SPOTIFY API
     ------------------------------------------------- */
  const spotifyWidget = document.getElementById('spotify-widget');
  const trackTitle = document.getElementById('track-title');
  const trackArtist = document.getElementById('track-artist');
  const albumArt = document.getElementById('album-art');
  const eqBars = document.getElementById('eq-bars');
  const spotifyLabel = document.getElementById('spotify-label');
  const spotifyOpenSong = document.getElementById('spotify-open-song');

  async function fetchSpotify() {
    try {
      const res = await fetch('/api/spotify');
      if (!res.ok) throw new Error("API inaccessible");

      const data = await res.json();

      if (data.isPlaying) {
        trackTitle.textContent = data.title;
        trackArtist.textContent = data.artist;
        if (data.albumImageUrl) {
          albumArt.innerHTML = `<img src="${data.albumImageUrl}" alt="${data.album}" class="w-full h-full object-cover rounded-lg" />`;
        }
        if (data.songUrl) {
          spotifyWidget.href = data.songUrl;
          if (spotifyOpenSong) spotifyOpenSong.href = data.songUrl;
        }
        eqBars.style.display = 'flex';
        spotifyLabel.textContent = "Ce que je suis en train d'écouter";
      } else {
        trackTitle.textContent = 'Rien en écoute';
        trackArtist.textContent = 'Spotify';
        eqBars.style.display = 'none';
        spotifyLabel.textContent = '🎵 Hors ligne';
        spotifyWidget.href = 'https://open.spotify.com';
        if (spotifyOpenSong) spotifyOpenSong.href = 'https://open.spotify.com';
      }
    } catch (err) {
      console.warn('Spotify API Error:', err.message);
      trackTitle.textContent = 'Lost in Yesterday';
      trackArtist.textContent = 'Tame Impala (Dev)';
      eqBars.style.display = 'flex';
      spotifyLabel.textContent = "Ce que je suis en train d'écouter";
    }
  }

  fetchSpotify();
  setInterval(fetchSpotify, 30000);
});

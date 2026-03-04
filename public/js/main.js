/* ===========================================================
   main.js — Viktor × Jakpøt Personal Hub
   Handles: Theme toggle, Duality switch, Scroll reveal
   =========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* -------------------------------------------------
     1. SCROLL REVEAL — IntersectionObserver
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
     2. THEME TOGGLE — Dark (default) / Light
     ------------------------------------------------- */
  const themeBtn = document.getElementById('theme-toggle');
  const body = document.body;

  // Default is dark. Only add 'light' if explicitly saved.
  if (localStorage.getItem('theme') === 'light') {
    body.classList.add('light');
  }

  themeBtn.addEventListener('click', () => {
    body.classList.toggle('light');
    const mode = body.classList.contains('light') ? 'light' : 'dark';
    localStorage.setItem('theme', mode);
  });


  /* -------------------------------------------------
     3. DUALITY SWITCH — Viktor ↔ Jakpøt
     Click on the faded name to switch universes.
     ------------------------------------------------- */
  const nameViktor = document.getElementById('name-viktor');
  const nameJakpot = document.getElementById('name-jakpot');
  const tagPro = document.getElementById('tag-pro');
  const tagGeek = document.getElementById('tag-geek');
  const cardsPro = document.getElementById('cards-pro');
  const cardsGeek = document.getElementById('cards-geek');

  let currentMode = 'pro';
  let isAnimating = false;

  /**
   * Switch between "pro" (Viktor) and "geek" (Jakpøt) modes.
   * @param {'pro'|'geek'} mode
   */
  window.switchTo = function switchTo(mode) {
    if (mode === currentMode || isAnimating) return;
    isAnimating = true;

    const isPro = mode === 'pro';

    // Swap name prominence
    nameViktor.classList.toggle('active', isPro);
    nameViktor.classList.toggle('faded', !isPro);
    nameJakpot.classList.toggle('active', !isPro);
    nameJakpot.classList.toggle('faded', isPro);

    // Swap tagline emphasis
    tagPro.classList.toggle('on', isPro);
    tagPro.classList.toggle('off', !isPro);
    tagGeek.classList.toggle('on', !isPro);
    tagGeek.classList.toggle('off', isPro);

    // Slide cards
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
     4. SPOTIFY API FETCH
     ------------------------------------------------- */
  const spotifyWidget = document.getElementById('spotify-widget');
  const trackTitle = document.getElementById('track-title');
  const trackArtist = document.getElementById('track-artist');
  const albumArt = document.getElementById('album-art');
  const eqBars = document.getElementById('eq-bars');
  const spotifyLabel = document.getElementById('spotify-label');

  async function fetchSpotify() {
    try {
      const res = await fetch('/api/spotify');

      // Si on teste en local sur un simple serveur HTTP statique, la route "/api" retourne 404.
      if (!res.ok) throw new Error("Vercel API inaccessible en local statique");

      const data = await res.json();

      if (data.isPlaying) {
        trackTitle.textContent = data.title;
        trackArtist.textContent = data.artist;
        if (data.albumImageUrl) {
          albumArt.innerHTML = `<img src="${data.albumImageUrl}" alt="${data.album}" class="w-full h-full object-cover rounded-lg" />`;
        }
        if (data.songUrl) {
          spotifyWidget.href = data.songUrl;
        }
        eqBars.style.display = 'flex';
        spotifyLabel.textContent = "Ce que je suis en train d'écouter";
      } else {
        trackTitle.textContent = 'Rien en écoute';
        trackArtist.textContent = 'Spotify';
        eqBars.style.display = 'none';
        spotifyLabel.textContent = '🎵 Hors ligne';
      }
    } catch (err) {
      console.warn('Spotify API Error (Running Dev Mock):', err);
      // Fallback UI pour le développement local afin de voir le widget animé
      trackTitle.textContent = 'Lost in Yesterday';
      trackArtist.textContent = 'Tame Impala (Dev Data)';
      eqBars.style.display = 'flex';
      spotifyLabel.textContent = "Ce que je suis en train d'écouter";
    }
  }

  fetchSpotify();
  setInterval(fetchSpotify, 30000); // Check every 30s
});

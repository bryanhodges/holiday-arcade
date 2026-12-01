/* ==========================================================================
   Main Application Shell — Lobby, Profiles, Leaderboard, Trophies & iPad Guide
   ========================================================================== */
(function () {
  const GAME_META = [
    {
      id: 'coop-boss',
      cats: ['2p', 'math', 'simple'],
      complex: false,
      twoP: true,
      coop: true,
      bg: '#d84315',
      xmas: { icon: '🤝', title: 'Nolan + Abby Co-Op Raid', desc: 'Team up together! Blast Frosthorn the Blizzard Grump with age-matched cannons and High-Five Synergy Combos!' },
      ny: { icon: '🚀', title: 'Sibling Co-Op Boss Raid', desc: 'Team up! Combine Nolan & Abby’s cannons to defeat Chronos the Midnight Glitch before countdown hits zero!' }
    },
    {
      id: 'connect4',
      cats: ['classics', '2p', 'complex'],
      complex: true,
      twoP: true,
      bg: '#e53935',
      xmas: { icon: '🔴', title: 'Festive Four', desc: 'Drop peppermint, diamond, or royal crown discs to connect four! Outsmart 3 AI levels or duel a sibling!' },
      ny: { icon: '🌟', title: 'Starlight Four', desc: 'Drop golden & cyan starburst discs in a 7×6 showdown against smart AI or a 2-player sibling rival!' }
    },
    {
      id: 'war',
      cats: ['classics', '2p', 'simple'],
      complex: false,
      twoP: true,
      bg: '#1e88e5',
      xmas: { icon: '🃏', title: 'Holiday War', desc: 'Flip North Pole cards up to Santa Ace! Includes 180° Tabletop Mode, high-stakes W-A-R, and +2 Boosts!' },
      ny: { icon: '🎆', title: 'Countdown War', desc: 'Battle with Gala cards up to the Midnight Crown Ace! Flip 180° across the iPad and conquer W-A-R ties!' }
    },
    {
      id: 'air-hockey',
      cats: ['classics', '2p', 'simple'],
      complex: false,
      twoP: true,
      bg: '#00838f',
      xmas: { icon: '🏒', title: 'Penguin Air Hockey', desc: 'Real-time 60fps multi-touch iPad Air Hockey! Slide paddles simultaneously at opposite ends—first to 7 goals!' },
      ny: { icon: '⚡', title: 'Starlight Air Hockey', desc: 'Fast 60fps multi-touch iPad Air Hockey! Challenge Skater Bot or play simultaneous 2-player rink duels!' }
    },
    {
      id: 'battleship',
      cats: ['classics', '2p', 'complex'],
      complex: true,
      twoP: true,
      bg: '#1565c0',
      xmas: { icon: '🚢', title: 'Snowball Fleet', desc: 'Tactical 6×6 Battleship! Outfox Admiral Bot or play 2P Pass & Play with a no-peeking Privacy Curtain!' },
      ny: { icon: '🛰️', title: 'Starlight Fleet', desc: '6×6 Space Radar Battleship! Hunt enemy cruisers vs smart AI or 2-player secret Pass & Play!' }
    },
    {
      id: 'dots-boxes',
      cats: ['classics', '2p', 'simple'],
      complex: false,
      twoP: true,
      bg: '#00695c',
      xmas: { icon: '🎀', title: 'Gift-Wrap Dots & Boxes', desc: 'Connect dots to wrap gift boxes! Closing a square stamps your avatar inside and grants a bonus turn!' },
      ny: { icon: '🎁', title: 'Gala Dots & Boxes', desc: 'Draw lines between dots to claim party boxes! Chain combos together vs Wrapper Bot or a sibling!' }
    },
    {
      id: 'checkers',
      cats: ['classics', '2p', 'complex'],
      complex: true,
      twoP: true,
      bg: '#4e342e',
      xmas: { icon: '💂', title: 'North Pole Checkers', desc: 'Classic 8×8 Checkers with multi-jump chains, Santa Kings, smart AI, and 180° face-to-face Tabletop play!' },
      ny: { icon: '👑', title: 'Crown Gala Checkers', desc: '8×8 Checkers with double-jumps, Crowned Kings, Grandmaster Bot, and 180° Tabletop mode!' }
    },
    {
      id: 'math-blitz',
      cats: ['math', '2p', 'simple'],
      complex: false,
      twoP: true,
      bg: '#2e7d32',
      xmas: { icon: '🛷', title: 'Sleigh Math & Tug', desc: '60s Sleigh Fuel combo rush OR 2P Math Tug-of-War (with 180° Tabletop mode & fair age-matched equations)!' },
      ny: { icon: '🚀', title: 'Rocket Math & Tug', desc: '60s Rocket Launch rush OR 2P Math Tug-of-War tuned simultaneously to Nolan (7) & Abby (11)!' }
    },
    {
      id: 'number-alchemy',
      cats: ['math', 'complex'],
      complex: true,
      twoP: false,
      bg: '#f57c00',
      xmas: { icon: '🧮', title: 'Workshop Target 24', desc: 'Brainy math alchemy! Merge all 4 number tiles with +, −, ×, ÷ to forge the exact Target Number!' },
      ny: { icon: '🔢', title: 'Clockwork Target 24', desc: 'Combine 4 number gears using +, −, ×, ÷ until one tile equals 12, 15, 24, or 36!' }
    },
    {
      id: 'word-guess',
      cats: ['reading', 'simple'],
      complex: false,
      twoP: false,
      bg: '#2e7d32',
      xmas: { icon: '🟩', title: 'Holiday Code Word', desc: 'Festive Wordle! 4-letter words with picture & Siri voice hints for Nolan, or 5-letter words for Abby!' },
      ny: { icon: '🟨', title: 'Starlight Code Word', desc: 'Crack the secret 4-letter or 5-letter word in 6 tries using Green & Gold tile clues + Read-Aloud hints!' }
    },
    {
      id: 'word-mystery',
      cats: ['reading', 'simple'],
      complex: false,
      twoP: false,
      bg: '#00897b',
      xmas: { icon: '⛄', title: 'Snowglobe Word Mystery', desc: 'Listen to or read the holiday riddle clue and spell the word before all 7 snowmen puff away!' },
      ny: { icon: '🌠', title: 'Starlight Word Mystery', desc: 'Crack the celebration riddle (with Siri Read-Aloud!) before all 7 rockets launch!' }
    },
    {
      id: 'reading-detective',
      cats: ['reading', 'complex'],
      complex: true,
      twoP: false,
      bg: '#5d4037',
      xmas: { icon: '🕵️', title: 'Mystery Tales: Detective', desc: 'Read or listen aloud to hilarious North Pole whodunits, highlight clues, and solve 3 detective questions!' },
      ny: { icon: '🔍', title: 'Midnight Gala Detective', desc: 'Investigate Starlight Tower mysteries with Read-to-Me narration, clue highlighting, and 3 questions!' }
    },
    {
      id: 'word-hunt',
      cats: ['reading', 'complex'],
      complex: true,
      twoP: false,
      bg: '#8d6e63',
      xmas: { icon: '🍪', title: 'Gingerbread Word Hunt', desc: 'Spell 3+ letter words on a 4×4 cookie tray and uncover the secret 7-letter Christmas Bonus Word!' },
      ny: { icon: '✨', title: 'Starlight Word Hunt', desc: 'Chain letters across a 4×4 gala grid—or play Explorer Free-Tap—and find the 7-letter Bonus Word!' }
    },
    {
      id: 'memory-match',
      cats: ['classics', '2p', 'simple'],
      complex: false,
      twoP: true,
      bg: '#c62828',
      xmas: { icon: '🎁', title: 'Festive Flip Match', desc: 'Simple, joyful card pairs across 12, 16, or 24 cards! Beat your move record or play 2P Sibling Duel!' },
      ny: { icon: '🎊', title: 'Confetti Flip Match', desc: 'Flip & match 12, 16, or 24 celebration cards! Match a pair in 2P mode to earn an extra turn!' }
    },
    {
      id: 'ice-slide',
      cats: ['classics', 'complex', 'brain'],
      complex: true,
      twoP: false,
      bg: '#0277bd',
      xmas: { icon: '🐧', title: 'Penguin Ice Maze', desc: 'Slide frictionlessly across 12 icy rinks! Bounce off snowbanks, grab every star, and stop on the tree!' },
      ny: { icon: '⛸️', title: 'Star Skater Ice Maze', desc: 'Ricochet across 12 frozen rinks in par slides! Includes swipe controls, Undo, and smart Hints!' }
    },
    {
      id: 'sleigh-jam',
      cats: ['brain', 'complex'],
      complex: true,
      twoP: false,
      bg: '#d32f2f',
      xmas: { icon: '🚗', title: 'Sleigh Jam (Rush Hour)', desc: 'Unblock Santa’s trapped sleigh across 10 gridlocked 6×6 parking jams! Slide toy trucks along their lanes!' },
      ny: { icon: '🚀', title: 'Rocket Jam (Rush Hour)', desc: 'Free the trapped Midnight Rocket from 10 gridlocked 6×6 traffic jams—up to 20-slide Grandmaster puzzles!' }
    },
    {
      id: 'logic-grid',
      cats: ['brain', 'reading', 'complex'],
      complex: true,
      twoP: false,
      bg: '#455a64',
      xmas: { icon: '🧩', title: 'North Pole Logic Grids', desc: 'Einstein’s Riddle deduction mysteries! Cross-reference clues with ✓ and ✕ to solve who wrapped what!' },
      ny: { icon: '🧠', title: 'Starlight Logic Grids', desc: 'Pure deductive matrix puzzles (3×3 Junior & 4×4 Challenger) with Auto-✕ helper and Read-Aloud clues!' }
    },
    {
      id: 'nonograms',
      cats: ['brain', 'math', 'complex'],
      complex: true,
      twoP: false,
      bg: '#1565c0',
      xmas: { icon: '🖼️', title: 'Holiday Nonograms', desc: 'Picross number-clue pixel logic! Deduce filled & empty cells from row/column runs to reveal festive art!' },
      ny: { icon: '🎇', title: 'Starlight Nonograms', desc: 'Solve 5×5 to 8×8 Picross number-clue logic grids to uncover hidden winter & celebration pixel art!' }
    },
    {
      id: 'codebreaker',
      cats: ['brain', 'complex'],
      complex: true,
      twoP: false,
      bg: '#ef6c00',
      xmas: { icon: '🔐', title: 'Ornament Codebreaker', desc: 'Mastermind logic! Crack secret 4-peg or 5-peg ornament vaults in 8 tries using Exact & Misplaced peg clues!' },
      ny: { icon: '💎', title: 'Vault Codebreaker', desc: '3 tiers of Mastermind deduction—from Junior 4-peg (no dupes) up to 5-peg Grandmaster vaults!' }
    },
    {
      id: 'sudoku',
      cats: ['brain', 'math', 'complex'],
      complex: true,
      twoP: false,
      bg: '#2e7d32',
      xmas: { icon: '🔢', title: 'Holiday Sudoku', desc: '4×4 Festive Icons for Nolan, 6×6 Bridge grids, and full 9×9 Classic Sudoku with Pencil Notes for Abby!' },
      ny: { icon: '📋', title: 'Starlight Sudoku', desc: 'Infinite fresh 4×4 Icon, 6×6, and 9×9 Classic Sudoku boards with ✏️ Pencil Notes & conflict checks!' }
    },
    {
      id: 'reversi',
      cats: ['brain', 'classics', '2p', 'complex'],
      complex: true,
      twoP: true,
      bg: '#1b5e20',
      xmas: { icon: '⚪', title: 'Peppermint Reversi', desc: 'Classic 8×8 Othello! Outflank rows of discs to flip them—battle Expert Corner AI or play 2P Sibling Duel!' },
      ny: { icon: '🪩', title: 'Starlight Reversi', desc: 'Deep 8×8 Othello strategy! Control the corners to flip whole rows against smart AI or a sibling!' }
    },
    {
      id: 'lights-out',
      cats: ['brain', 'complex'],
      complex: true,
      twoP: false,
      bg: '#f9a825',
      xmas: { icon: '💡', title: 'Fairy Lights Out', desc: 'Every tap flips a bulb AND its 4 neighbors! Light up the entire 3×3, 4×4, or 5×5 holiday grid!' },
      ny: { icon: '🌟', title: 'Starlight Cascade', desc: 'Deceptively tricky cascade toggle puzzle across 3×3, 4×4, and 5×5 grids—with exact Spark Hints!' }
    },
    {
      id: 'tower-hanoi',
      cats: ['brain', 'math', 'complex'],
      complex: true,
      twoP: false,
      bg: '#bf360c',
      xmas: { icon: '🗼', title: 'Tower of Tinsel', desc: 'Classic Tower of Hanoi from 3 rings (Par 7) up to 7 rings (Par 127)! Never stack wide on narrow!' },
      ny: { icon: '⚡', title: 'Tower of Starlight', desc: 'Spatial recursion challenge (3 to 7 rings) with Undo, optimal 2ⁿ−1 par tracking, and smart hints!' }
    },
    {
      id: 'laser-maze',
      cats: ['brain', 'complex'],
      complex: true,
      twoP: false,
      bg: '#00838f',
      xmas: { icon: '🔦', title: 'Ice Mirror Laser Maze', desc: 'Rotate / and \\ ice mirrors across 8 optics puzzles to bounce the golden beam through every 💎 prism!' },
      ny: { icon: '☄️', title: 'Starbeam Mirror Maze', desc: 'Align 6×6 ice mirrors in real time to ricochet the starbeam through every prism into the firework!' }
    }
  ];

  const FILTERS = [
    { id: 'all', label: '🌟 All 24 Games' },
    { id: 'brain', label: '🧩 Brain Teasers' },
    { id: '2p', label: '🤝 2-Player & Co-Op' },
    { id: 'simple', label: '🎈 Simple & Quick' },
    { id: 'math', label: '🔢 Math' },
    { id: 'reading', label: '📖 Reading & Words' }
  ];

  const store = window.ArcadeStore;
  let currentFilter = 'all';
  let currentGameId = null;
  let activeGameInstance = null;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function showToast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-pill';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2900);
  }

  function applySeasonToShell() {
    const shell = document.getElementById('arcade-shell');
    const season = store.getSeason();
    if (shell) shell.setAttribute('data-season', season);
    if (window.ArcadeFX) window.ArcadeFX.setSeason(season);
    document.title = season === 'christmas'
      ? 'Holiday Wonder Arcade — Nolan & Abby Christmas Edition'
      : 'Holiday Wonder Arcade — Nolan & Abby New Year Edition';
  }

  function renderHeader() {
    const hdr = document.getElementById('top-bar');
    if (!hdr) return;
    const season = store.getSeason();
    const p1 = store.getActiveProfile();
    const rank = store.getRank(p1.points).current;

    hdr.innerHTML = `
      <div class="brand-cluster" id="nav-home-logo" role="button" tabindex="0" aria-label="Return to Arcade Lobby">
        <div class="brand-emblem">${season === 'christmas' ? '🎄' : '🎆'}</div>
        <div class="brand-titles">
          <span class="brand-name">${season === 'christmas' ? 'North Pole Arcade' : 'Starlight New Year Arcade'}</span>
          <span class="season-sub">${store.getSeasonCountdownText()}</span>
        </div>
      </div>

      <div class="header-controls">
        <button id="btn-open-profiles" class="active-player-pill" title="Switch or Add Kid Profile">
          <span class="avatar-circle" style="background:${p1.color}">${p1.avatar}</span>
          <span>${escapeHtml(p1.name)} <small style="opacity:0.7;">(${rank.icon})</small></span>
          <span class="pill-pts">⭐ ${p1.points}</span>
          <span class="pill-coins">🪙 ${p1.coins || 0}</span>
        </button>

        <button id="btn-open-advent" class="btn btn-subtle btn-sm">${season === 'christmas' ? '📅 Advent' : '🎆 Vault'}</button>
        <button id="btn-open-globe" class="btn btn-subtle btn-sm">🔮 Globe</button>
        <button id="btn-open-coupons" class="btn btn-subtle btn-sm">🎟️ Rewards</button>
        <button id="btn-open-leaderboard" class="btn btn-gold btn-sm">🏆 Standings</button>
        <button id="btn-open-trophies" class="btn btn-subtle btn-sm">🏅 ${p1.badges.length}</button>
        <button id="btn-ipad-guide" class="btn btn-subtle btn-sm" title="How to add to iPad Home Screen">📱</button>
        <button id="btn-mute" class="btn btn-subtle btn-sm" aria-label="Toggle Sound">${store.data.muted ? '🔇' : '🔊'}</button>
      </div>
    `;

    const refreshAll = () => { renderHeader(); if (!currentGameId) renderStage(); };

    hdr.querySelector('#nav-home-logo').onclick = () => {
      if (currentGameId) {
        window.ArcadeSFX.tap();
        closeGameToLobby();
      }
    };
    hdr.querySelector('#btn-open-profiles').onclick = () => {
      window.ArcadeSFX.tap();
      openProfilesModal('manage');
    };
    hdr.querySelector('#btn-open-advent').onclick = () => {
      window.ArcadeSFX.tap();
      window.ArcadeFeatures.openAdventModal(store, refreshAll);
    };
    hdr.querySelector('#btn-open-globe').onclick = () => {
      window.ArcadeSFX.tap();
      window.ArcadeFeatures.openSnowglobeShopModal(store, refreshAll);
    };
    hdr.querySelector('#btn-open-coupons').onclick = () => {
      window.ArcadeSFX.tap();
      window.ArcadeFeatures.openCouponsModal(store, refreshAll);
    };
    hdr.querySelector('#btn-open-leaderboard').onclick = () => {
      window.ArcadeSFX.tap();
      openLeaderboardModal();
    };
    hdr.querySelector('#btn-open-trophies').onclick = () => {
      window.ArcadeSFX.tap();
      openTrophiesModal();
    };
    hdr.querySelector('#btn-ipad-guide').onclick = () => {
      window.ArcadeSFX.tap();
      openIpadModal();
    };
    hdr.querySelector('#btn-mute').onclick = () => {
      const m = store.toggleMute();
      if (!m) window.ArcadeSFX.tap();
      renderHeader();
    };
  }

  function renderStage() {
    const main = document.getElementById('main-stage');
    if (!main) return;

    if (currentGameId) {
      const meta = GAME_META.find(g => g.id === currentGameId);
      const season = store.getSeason();
      const info = season === 'christmas' ? meta.xmas : meta.ny;

      main.innerHTML = `
        <section class="game-screen">
          <div class="game-topbar">
            <div class="game-title-group">
              <button id="btn-back-lobby" class="btn btn-cream btn-sm">◀ Arcade Lobby</button>
              <h1>${info.icon} ${info.title}</h1>
            </div>
            <div style="font-size:0.84rem; font-weight:800; color:var(--ink-muted);">
              Playing as ${store.getActiveProfile().avatar} ${escapeHtml(store.getActiveProfile().name)}
            </div>
          </div>
          <div id="active-game-mount"></div>
        </section>
      `;

      main.querySelector('#btn-back-lobby').onclick = () => {
        window.ArcadeSFX.tap();
        closeGameToLobby();
      };

      const mountEl = main.querySelector('#active-game-mount');
      if (activeGameInstance && activeGameInstance.destroy) {
        activeGameInstance.destroy();
      }
      activeGameInstance = window.ArcadeGames[currentGameId].mount(mountEl, store);
      return;
    }

    // Render Lobby
    const season = store.getSeason();
    const p1 = store.getActiveProfile();
    const sortedProfiles = [...store.getProfiles()].sort((a, b) => b.points - a.points);
    const visibleGames = GAME_META.filter(g => currentFilter === 'all' || g.cats.includes(currentFilter));
    const openedDoors = ((p1.adventOpened && p1.adventOpened[season]) || []).length;
    const totalDoors = season === 'christmas' ? 25 : 12;

    main.innerHTML = `
      <section class="hero-strip">
        <div class="hero-copy">
          <h1>${season === 'christmas' ? 'Welcome to Nolan & Abby’s Holiday Workshop!' : 'Welcome to Nolan & Abby’s Starlight Gala!'}</h1>
          <p>
            ${season === 'christmas'
              ? '24 games—including the Brain Teaser & Mastermind Wing, Co-Op Boss Raids, 180° Tabletop Duels, Advent Doors, Snowglobe Shop, and Family Rewards!'
              : 'Happy New Year! Enjoy 24 starlight games—including Mastermind Brain Teasers, Co-Op Raids, 2P Air Hockey, Starlight Vault, and Family Rewards!'}
          </p>
          <div class="season-banner-controls">
            <span style="font-size:0.8rem; font-weight:800; opacity:0.85;">Theme:</span>
            <div class="season-seg" role="group" aria-label="Seasonal Theme Selector">
              <button data-sm="auto" class="${store.data.seasonMode === 'auto' ? 'active' : ''}">🗓️ Auto (Flips Jan 1)</button>
              <button data-sm="christmas" class="${store.data.seasonMode === 'christmas' ? 'active' : ''}">🎄 Christmas</button>
              <button data-sm="newyear" class="${store.data.seasonMode === 'newyear' ? 'active' : ''}">🎆 New Year's</button>
            </div>
          </div>
        </div>

        <div class="hero-standings">
          <div class="standings-head">
            <span>🏆 Family Leaderboard</span>
            <button id="hero-add-kid" class="btn btn-primary btn-sm" style="min-height:30px; padding:4px 10px; font-size:0.78rem;">+ Add Player</button>
          </div>
          <div class="mini-leader-list">
            ${sortedProfiles.slice(0, 3).map((p, idx) => {
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
              return `
                <div class="mini-leader-row ${p.id === p1.id ? 'is-current' : ''}" data-pid="${p.id}" title="Tap to play as ${escapeHtml(p.name)}">
                  <div class="mini-leader-left">
                    <span>${medal}</span>
                    <span>${p.avatar} ${escapeHtml(p.name)}</span>
                    <small style="opacity:0.65;">(${p.age ? 'Age ' + p.age : (p.ageTier === 'explorer' ? '7–8' : '9–11')})</small>
                  </div>
                  <div style="display:flex; gap:5px; align-items:center;">
                    <span class="pill-coins">🪙 ${p.coins || 0}</span>
                    <span class="pill-pts">${p.points} pts</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <section class="feature-hub-row" aria-label="Special Holiday Activities">
        <button id="hub-advent" class="hub-banner-btn">
          <div class="hub-banner-icon">${season === 'christmas' ? '📅' : '🎆'}</div>
          <div>
            <div style="font-weight:900; font-size:0.98rem;">${season === 'christmas' ? 'December Advent Calendar' : 'New Year Starlight Vault'}</div>
            <div style="font-size:0.8rem; opacity:0.8;">${escapeHtml(p1.name)}: ${openedDoors}/${totalDoors} Doors • ${(p1.stickers || []).length} Stickers</div>
          </div>
        </button>

        <button id="hub-globe" class="hub-banner-btn">
          <div class="hub-banner-icon">🔮</div>
          <div>
            <div style="font-weight:900; font-size:0.98rem;">Snowglobe & Coin Shop</div>
            <div style="font-size:0.8rem; opacity:0.8;">Customize Pets & Skies • 🪙 ${p1.coins || 0} Coins</div>
          </div>
        </button>

        <button id="hub-coupons" class="hub-banner-btn">
          <div class="hub-banner-icon">🎟️</div>
          <div>
            <div style="font-weight:900; font-size:0.98rem;">Family Reward Tickets</div>
            <div style="font-size:0.8rem; opacity:0.8;">Real-Life Milestones & Parent PIN</div>
          </div>
        </button>
      </section>

      <nav class="filter-bar" aria-label="Game Categories">
        ${FILTERS.map(f => `
          <button class="filter-chip ${currentFilter === f.id ? 'active' : ''}" data-fid="${f.id}">${f.label}</button>
        `).join('')}
      </nav>

      <section class="games-grid" aria-label="Games Collection">
        ${visibleGames.map(g => {
          const info = season === 'christmas' ? g.xmas : g.ny;
          const best = p1.bestScores[g.id] || 0;
          return `
            <article class="game-card" data-gid="${g.id}" id="card-${g.id}">
              <div>
                <div class="game-card-top">
                  <div class="game-icon-tile" style="background:${g.bg}; color:#fff;">${info.icon}</div>
                  <div class="game-badges">
                    ${g.coop ? `<span class="tag-badge two-p">🤝 Co-Op Team</span>` : g.twoP ? `<span class="tag-badge two-p">1P / 2P Duel</span>` : `<span class="tag-badge">Solo Quest</span>`}
                    <span class="tag-badge ${g.complex ? 'complex' : ''}">${g.complex ? 'Complex' : 'Simple'}</span>
                  </div>
                </div>
                <h2 style="margin-top:12px;">${info.title}</h2>
                <p>${info.desc}</p>
              </div>
              <div class="game-card-footer">
                <span>${best > 0 ? `Best: ⭐ ${best} pts` : 'Ages 7–11'}</span>
                <span class="play-cta-pill">Play ▶</span>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;

    const refreshLobby = () => { renderHeader(); renderStage(); };

    main.querySelector('#hub-advent').onclick = () => { window.ArcadeSFX.tap(); window.ArcadeFeatures.openAdventModal(store, refreshLobby); };
    main.querySelector('#hub-globe').onclick = () => { window.ArcadeSFX.tap(); window.ArcadeFeatures.openSnowglobeShopModal(store, refreshLobby); };
    main.querySelector('#hub-coupons').onclick = () => { window.ArcadeSFX.tap(); window.ArcadeFeatures.openCouponsModal(store, refreshLobby); };

    main.querySelectorAll('.season-seg button').forEach(b => {
      b.onclick = () => {
        store.setSeasonMode(b.dataset.sm);
        applySeasonToShell();
        renderHeader();
        renderStage();
      };
    });

    main.querySelector('#hero-add-kid').onclick = () => {
      window.ArcadeSFX.tap();
      openProfilesModal('create');
    };

    main.querySelectorAll('.mini-leader-row').forEach(row => {
      row.onclick = () => {
        window.ArcadeSFX.tap();
        store.setActiveProfile(row.dataset.pid);
        renderHeader();
        renderStage();
      };
    });

    main.querySelectorAll('.filter-chip').forEach(chip => {
      chip.onclick = () => {
        window.ArcadeSFX.tap();
        currentFilter = chip.dataset.fid;
        renderStage();
      };
    });

    main.querySelectorAll('.game-card').forEach(card => {
      card.onclick = () => {
        window.ArcadeSFX.tap();
        launchGame(card.dataset.gid);
      };
    });
  }

  function launchGame(gameId) {
    currentGameId = gameId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderStage();
  }

  function closeGameToLobby() {
    if (activeGameInstance && activeGameInstance.destroy) {
      activeGameInstance.destroy();
      activeGameInstance = null;
    }
    currentGameId = null;
    renderHeader();
    renderStage();
  }

  /* ========================================================================
     Modals: Kid Profiles, Leaderboard & Rivalries, Trophy Room, iPad Guide
     ======================================================================== */
  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function openProfilesModal(initialTab = 'manage', onDone = null) {
    const root = document.getElementById('modal-root');
    let selectedAvatarIdx = Math.floor(Math.random() * window.ArcadeCatalog.AVATARS.length);
    let selectedTier = 'explorer';
    let showCreateForm = initialTab === 'create';
    let draftName = '';

    function syncDraft() {
      const inp = root.querySelector('#new-prof-name');
      if (inp) draftName = inp.value;
    }

    function paint() {
      const profiles = store.getProfiles();
      const p1 = store.getActiveProfile();
      const p2 = store.getSecondProfile();

      root.innerHTML = `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card" role="dialog" aria-modal="true" aria-label="Kid Profiles">
            <div class="modal-header">
              <h2>${initialTab === 'pick-p2' ? '⚔️ Choose Player 2' : '👧🧒 Kid Profiles'}</h2>
              <button id="m-close" class="btn btn-cream btn-sm">✕ Done</button>
            </div>

            ${initialTab === 'pick-p2' ? `
              <p style="margin:0; font-size:0.92rem; color:var(--ink-body);">Tap who is playing against <strong>${p1.avatar} ${escapeHtml(p1.name)}</strong>:</p>
              <div class="profile-grid">
                ${profiles.filter(x => x.id !== p1.id).map(p => `
                  <div class="profile-tile ${p2 && p.id === p2.id ? 'selected' : ''}" data-pickp2="${p.id}" style="cursor:pointer;">
                    <div style="display:flex; align-items:center; gap:10px;">
                      <span class="avatar-circle" style="background:${p.color}">${p.avatar}</span>
                      <div>
                        <div style="font-weight:900;">${escapeHtml(p.name)}${p.age ? ` <small style="opacity:0.65;">(Age ${p.age})</small>` : ''}</div>
                        <div style="font-size:0.78rem; color:var(--ink-muted);">${p.ageTier === 'explorer' ? 'Explorer (Ages 7–8)' : 'Challenger (Ages 9–11)'}</div>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="profile-grid">
                ${profiles.map(p => {
                  const rk = store.getRank(p.points).current;
                  const isAct = p.id === p1.id;
                  return `
                    <div class="profile-tile ${isAct ? 'selected' : ''}">
                      <div style="display:flex; align-items:center; justify-content:space-between;">
                        <div style="display:flex; align-items:center; gap:9px;">
                          <button class="avatar-circle cycle-avatar" data-id="${p.id}" style="background:${p.color}; border:none; cursor:pointer;" title="Tap to change avatar">${p.avatar}</button>
                          <div>
                            <div style="font-weight:900;">${escapeHtml(p.name)}${p.age ? ` <small style="opacity:0.65;">(Age ${p.age})</small>` : ''}</div>
                            <div style="font-size:0.75rem; color:var(--ink-muted);">${rk.icon} ${rk.title}</div>
                          </div>
                        </div>
                        <span class="pill-pts">${p.points} pts</span>
                      </div>
                      <div style="display:flex; gap:6px; align-items:center; justify-content:space-between; font-size:0.78rem;">
                        <button class="btn btn-cream btn-sm toggle-tier" data-id="${p.id}" style="padding:4px 8px; min-height:30px; font-size:0.75rem;">
                          ${p.ageTier === 'explorer' ? 'Explorer 7–8 (Switch)' : 'Challenger 9–11 (Switch)'}
                        </button>
                        ${profiles.length > 1 ? `<button class="btn btn-cream btn-sm del-prof" data-id="${p.id}" style="padding:4px 8px; min-height:30px;" title="Remove Profile">🗑️</button>` : ''}
                      </div>
                      <button class="btn ${isAct ? 'btn-gold' : 'btn-primary'} btn-sm act-prof" data-id="${p.id}">
                        ${isAct ? '✓ Active Player 1' : 'Play as ' + escapeHtml(p.name)}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            `}

            ${!showCreateForm ? `
              <button id="m-show-add" class="btn btn-secondary">+ Create New Kid Profile</button>
            ` : `
              <div style="background:var(--surface-cream-2); padding:16px; border-radius:18px; display:flex; flex-direction:column; gap:12px;">
                <div style="font-weight:900;">✨ New Kid Profile</div>
                <input id="new-prof-name" class="input-field" type="text" maxlength="16" value="${escapeHtml(draftName)}" placeholder="Enter kid's name (e.g., Nolan, Abby)..." />
                <div style="display:flex; gap:8px;">
                  <button id="tier-exp" class="btn ${selectedTier === 'explorer' ? 'btn-primary' : 'btn-cream'} btn-sm" style="flex:1;">🎈 Ages 7–8 (Explorer)</button>
                  <button id="tier-cha" class="btn ${selectedTier === 'challenger' ? 'btn-primary' : 'btn-cream'} btn-sm" style="flex:1;">🚀 Ages 9–11 (Challenger)</button>
                </div>
                <div class="avatar-picker">
                  ${window.ArcadeCatalog.AVATARS.map((av, idx) => `
                    <button class="avatar-opt ${selectedAvatarIdx === idx ? 'selected' : ''}" data-aidx="${idx}" title="${av.label}">${av.icon}</button>
                  `).join('')}
                </div>
                <div style="display:flex; gap:8px; justify-content:flex-end;">
                  <button id="cancel-create" class="btn btn-cream btn-sm">Cancel</button>
                  <button id="save-prof" class="btn btn-gold">Create & Play!</button>
                </div>
              </div>
            `}
          </div>
        </div>
      `;

      const nameInp = root.querySelector('#new-prof-name');
      if (nameInp) {
        nameInp.oninput = () => { draftName = nameInp.value; };
        nameInp.onkeydown = (ev) => {
          if (ev.key === 'Enter') {
            const sb = root.querySelector('#save-prof');
            if (sb) sb.click();
          }
        };
      }

      root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
      root.querySelector('#m-close').onclick = () => {
        closeModal();
        if (onDone) onDone();
      };

      root.querySelectorAll('[data-pickp2]').forEach(el => {
        el.onclick = () => {
          window.ArcadeSFX.tap();
          store.setSecondProfile(el.dataset.pickp2);
          closeModal();
          if (onDone) onDone();
        };
      });

      root.querySelectorAll('.cycle-avatar').forEach(b => {
        b.onclick = () => {
          syncDraft();
          window.ArcadeSFX.tap();
          const pr = store.getProfiles().find(x => x.id === b.dataset.id);
          if (pr) {
            const avs = window.ArcadeCatalog.AVATARS;
            const curIdx = avs.findIndex(a => a.icon === pr.avatar);
            const nextAv = avs[(curIdx + 1) % avs.length];
            store.updateProfile(pr.id, { avatar: nextAv.icon, color: nextAv.bg });
            renderHeader();
            renderStage();
            paint();
          }
        };
      });

      root.querySelectorAll('.act-prof').forEach(b => {
        b.onclick = () => {
          syncDraft();
          window.ArcadeSFX.tap();
          store.setActiveProfile(b.dataset.id);
          renderHeader();
          renderStage();
          paint();
        };
      });

      root.querySelectorAll('.toggle-tier').forEach(b => {
        b.onclick = () => {
          syncDraft();
          window.ArcadeSFX.tap();
          const pr = store.getProfiles().find(x => x.id === b.dataset.id);
          if (pr) {
            store.updateProfile(pr.id, { ageTier: pr.ageTier === 'explorer' ? 'challenger' : 'explorer' });
            renderStage();
            paint();
          }
        };
      });

      root.querySelectorAll('.del-prof').forEach(b => {
        b.onclick = () => {
          syncDraft();
          window.ArcadeSFX.tap();
          store.deleteProfile(b.dataset.id);
          renderHeader();
          renderStage();
          paint();
        };
      });

      const showAdd = root.querySelector('#m-show-add');
      if (showAdd) showAdd.onclick = () => { window.ArcadeSFX.tap(); showCreateForm = true; paint(); };

      const tExp = root.querySelector('#tier-exp');
      if (tExp) tExp.onclick = () => { syncDraft(); selectedTier = 'explorer'; paint(); };
      const tCha = root.querySelector('#tier-cha');
      if (tCha) tCha.onclick = () => { syncDraft(); selectedTier = 'challenger'; paint(); };

      root.querySelectorAll('.avatar-opt').forEach(b => {
        b.onclick = () => { syncDraft(); selectedAvatarIdx = Number(b.dataset.aidx); paint(); };
      });

      const cancelBtn = root.querySelector('#cancel-create');
      if (cancelBtn) cancelBtn.onclick = () => { draftName = ''; showCreateForm = false; paint(); };

      const saveBtn = root.querySelector('#save-prof');
      if (saveBtn) {
        saveBtn.onclick = () => {
          syncDraft();
          const name = draftName.trim() || 'Explorer';
          const created = store.addProfile(name, selectedAvatarIdx, selectedTier);
          if (initialTab === 'pick-p2') {
            store.setSecondProfile(created.id);
          }
          window.ArcadeSFX.win();
          renderHeader();
          renderStage();
          closeModal();
          if (onDone) onDone();
        };
      }
    }

    paint();
  }

  function openLeaderboardModal() {
    const root = document.getElementById('modal-root');
    const sorted = [...store.getProfiles()].sort((a, b) => b.points - a.points);
    const rivalries = Object.entries(store.data.rivalries || {});

    root.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Family Leaderboard">
          <div class="modal-header">
            <h2>🏆 Family Holiday Standings</h2>
            <button id="m-close" class="btn btn-cream btn-sm">✕ Close</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${sorted.map((p, i) => {
              const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
              const rk = store.getRank(p.points);
              return `
                <div class="profile-tile" style="flex-direction:row; align-items:center; justify-content:space-between;">
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:1.45rem; font-weight:900;">${medal}</span>
                    <span class="avatar-circle" style="background:${p.color}">${p.avatar}</span>
                    <div>
                      <div style="font-weight:900; font-size:1.05rem;">${escapeHtml(p.name)}</div>
                      <div style="font-size:0.8rem; color:var(--ink-muted);">
                        ${rk.current.icon} ${rk.current.title} • ${p.wins} Wins • 🔥 Best Streak ${p.bestStreak} • 🏅 ${p.badges.length} Badges
                      </div>
                    </div>
                  </div>
                  <span class="pill-pts" style="font-size:1rem; padding:5px 12px;">⭐ ${p.points}</span>
                </div>
              `;
            }).join('')}
          </div>

          ${rivalries.length > 0 ? `
            <div style="background:var(--surface-cream-2); padding:14px; border-radius:16px;">
              <div style="font-weight:900; margin-bottom:8px;">⚔️ Head-to-Head Sibling Rivalries</div>
              ${rivalries.map(([key, rec]) => {
                const [idA, idB] = key.split('__');
                const pA = store.getProfiles().find(x => x.id === idA);
                const pB = store.getProfiles().find(x => x.id === idB);
                if (!pA || !pB) return '';
                return `<div style="font-size:0.9rem; font-weight:800; padding:4px 0;">
                  ${pA.avatar} ${escapeHtml(pA.name)} <strong>${rec[idA] || 0}</strong> — <strong>${rec[idB] || 0}</strong> ${escapeHtml(pB.name)} ${pB.avatar}
                  ${rec.ties ? `<small>(${rec.ties} ties)</small>` : ''}
                </div>`;
              }).join('')}
            </div>
          ` : ''}

          <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px;">
            <button id="reset-season-scores" class="btn btn-cream btn-sm">Reset All Scores</button>
            <button id="add-more-kids" class="btn btn-primary btn-sm">+ Add Another Kid</button>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
    root.querySelector('#m-close').onclick = closeModal;
    root.querySelector('#add-more-kids').onclick = () => openProfilesModal('create');
    root.querySelector('#reset-season-scores').onclick = () => {
      if (confirm('Reset everyone\'s points and badges to 0 for a brand-new tournament?')) {
        store.resetAllScores();
        renderHeader();
        renderStage();
        openLeaderboardModal();
      }
    };
  }

  function openTrophiesModal() {
    const root = document.getElementById('modal-root');
    const p1 = store.getActiveProfile();
    const rk = store.getRank(p1.points);

    root.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Trophy Room">
          <div class="modal-header">
            <h2>🏅 ${p1.avatar} ${escapeHtml(p1.name)}’s Trophy Cabinet</h2>
            <button id="m-close" class="btn btn-cream btn-sm">✕ Close</button>
          </div>

          <div style="background:var(--surface-cream-2); padding:12px 16px; border-radius:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <div style="font-weight:900;">Current Rank: ${rk.current.icon} ${rk.current.title}</div>
              <div style="font-size:0.82rem; color:var(--ink-muted);">
                ${rk.next ? `${rk.next.min - p1.points} more points to reach ${rk.next.icon} ${rk.next.title}!` : 'Highest Rank Achieved!'}
              </div>
            </div>
            <span class="pill-pts">${p1.badges.length} / ${window.ArcadeCatalog.BADGE_DEFS.length} Unlocked</span>
          </div>

          <div class="trophy-grid">
            ${window.ArcadeCatalog.BADGE_DEFS.map(b => {
              const has = p1.badges.includes(b.id);
              return `
                <div class="trophy-card ${has ? '' : 'locked'}">
                  <div style="font-size:2rem; margin-bottom:4px;">${b.icon}</div>
                  <div style="font-weight:900; font-size:0.88rem;">${b.name}</div>
                  <div style="font-size:0.76rem; color:var(--ink-muted); margin-top:3px;">${b.desc}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
    root.querySelector('#m-close').onclick = closeModal;
  }

  function openIpadModal() {
    const root = document.getElementById('modal-root');
    const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

    root.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Install on iPad">
          <div class="modal-header">
            <h2>📱 Add as an iPad Home Screen App</h2>
            <button id="m-close" class="btn btn-cream btn-sm">✕ Got It</button>
          </div>

          ${isStandalone ? `
            <div style="background:hsla(146,65%,42%,0.15); padding:14px; border-radius:16px; font-weight:800;">
              ✅ Awesome! You are already running Holiday Wonder Arcade in full-screen iPad App Mode!
            </div>
          ` : ''}

          <div style="display:flex; flex-direction:column; gap:12px; line-height:1.5; color:var(--ink-body);">
            <div class="profile-tile">
              <strong>1. Open in Safari on your iPad</strong>
              <span>Host the <code>holiday-arcade</code> folder on GitHub Pages, Netlify, Cloudflare Pages, or open the single-file <code>holiday_arcade.html</code> on your iPad.</span>
            </div>
            <div class="profile-tile">
              <strong>2. Tap the Share Button <code>[↑]</code></strong>
              <span>In Safari’s top bar on iPad, tap the Square-with-Up-Arrow Share icon.</span>
            </div>
            <div class="profile-tile">
              <strong>3. Tap “Add to Home Screen” <code>[+]</code></strong>
              <span>Tap <strong>Add</strong>! It installs a custom holiday game icon right on your iPad Home Screen, launches fullscreen with zero browser bars, saves all kid profiles & points locally, and works <strong>100% offline</strong>!</span>
            </div>
            <div class="profile-tile">
              <strong>🗓️ Automatic Seasonal Magic</strong>
              <span>Plays in cozy <strong>Christmas Mode</strong> during November & December, then automatically flips into <strong>New Year’s Sparkle Mode</strong> starting <strong>January 1</strong> (plus you can preview either season anytime from the Lobby!).</span>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
    root.querySelector('#m-close').onclick = closeModal;
  }

  window.ArcadeUI = {
    toast: showToast,
    openProfilesModal
  };

  function boot() {
    if (window.ArcadeSFX) window.ArcadeSFX.setMuted(store.data.muted);
    if (window.ArcadeFX) window.ArcadeFX.mount();
    applySeasonToShell();
    renderHeader();
    renderStage();

    store.subscribe((_data, meta) => {
      applySeasonToShell();
      renderHeader();
      if (meta && meta.seasonFlippedLive) {
        showToast('🎆 Happy New Year! The Arcade just flipped to Starlight Mode!');
        renderStage();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ==========================================================================
   GAME 8: Festive Flip Match (Simple & Fun Pairs — 1P Solo & 2P Sibling Duel!)
   ========================================================================== */
(function () {
  const ICONS = {
    christmas: ['🎄', '🎅', '🦌', '⛄', '🎁', '🔔', '🍪', '🧦', '🕯️', '🛷', '❄️', '🌟'],
    newyear: ['🎆', '🚀', '👑', '🪩', '🎊', '🎺', '🎈', '🕰️', '🌟', '🏮', '🎭', '🌠']
  };

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['memory-match'] = {
    id: 'memory-match',
    mount(container, store) {
      let mode = '1p'; // '1p' | '2p'
      let size = store.getActiveProfile().ageTier === 'challenger' ? 16 : 12; // 12, 16, 24
      let cards = [];
      let flipped = [];
      let lock = false;
      let moves = 0;
      let turn = 1;
      let p1Pairs = 0;
      let p2Pairs = 0;
      let done = false;
      let flipTimer = null;

      function setupBoard() {
        if (flipTimer) clearTimeout(flipTimer);
        const season = store.getSeason();
        const pool = ICONS[season].slice(0, size / 2);
        const deck = [...pool, ...pool].map((icon, idx) => ({
          id: idx,
          icon,
          matched: false
        }));
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        cards = deck;
        flipped = [];
        lock = false;
        moves = 0;
        turn = 1;
        p1Pairs = 0;
        p2Pairs = 0;
        done = false;
        render();
      }

      function tapCard(idx) {
        if (lock || done) return;
        if (flipped.includes(idx) || cards[idx].matched) return;

        window.ArcadeSFX.flip();
        flipped.push(idx);
        render();

        if (flipped.length === 2) {
          moves++;
          const [i1, i2] = flipped;
          if (cards[i1].icon === cards[i2].icon) {
            cards[i1].matched = true;
            cards[i2].matched = true;
            if (turn === 1) p1Pairs++;
            else p2Pairs++;
            flipped = [];
            window.ArcadeSFX.correct(turn === 1 ? p1Pairs : p2Pairs);

            if (cards.every(c => c.matched)) {
              done = true;
              finishMatch();
            }
            render();
          } else {
            lock = true;
            flipTimer = setTimeout(() => {
              flipped = [];
              lock = false;
              if (mode === '2p') turn = turn === 1 ? 2 : 1;
              render();
            }, 780);
          }
        }
      }

      function finishMatch() {
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        window.ArcadeSFX.win();
        window.ArcadeFX.celebrate(70);

        if (mode === '2p' && p2) {
          const winnerId = p1Pairs > p2Pairs ? p1.id : p2Pairs > p1Pairs ? p2.id : null;
          store.recordDuelResult(p1.id, p2.id, winnerId, 'memory-match', 125, 45);
        } else {
          const idealMoves = size * 0.85;
          const efficiency = Math.max(0, Math.round((idealMoves / Math.max(moves, 1)) * 60));
          const pts = (size === 24 ? 110 : size === 16 ? 80 : 65) + efficiency;
          store.awardPoints(p1.id, pts, { gameId: 'memory-match', won: true });
        }
      }

      function render() {
        const season = store.getSeason();
        const backMark = season === 'christmas' ? '❄️' : '✨';
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const colsClass = size === 24 ? 'cols-6' : 'cols-4';

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="mm-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P Solo</button>
              <button id="mm-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Duel</button>
            </div>
            <div class="seg-group">
              <button data-sz="12" class="seg-btn mm-sz ${size === 12 ? 'active' : ''}">12 Cards</button>
              <button data-sz="16" class="seg-btn mm-sz ${size === 16 ? 'active' : ''}">16 Cards</button>
              <button data-sz="24" class="seg-btn mm-sz ${size === 24 ? 'active' : ''}">24 Cards</button>
            </div>
            ${mode === '2p' && p2 ? `<button id="mm-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>` : ''}
            <button id="mm-reset" class="btn btn-secondary btn-sm">Shuffle</button>
          </div>

          <div class="hud-strip">
            ${mode === '2p' && p2 ? `
              <div class="hud-stat" style="${turn === 1 && !done ? 'color:var(--primary);' : ''}">
                ${turn === 1 && !done ? '▶ ' : ''}${p1.avatar} ${p1.name}: <span class="hud-badge">${p1Pairs} pairs</span>
              </div>
              <div class="hud-stat" style="font-size:0.86rem;">Match a pair = Go again!</div>
              <div class="hud-stat" style="${turn === 2 && !done ? 'color:var(--primary);' : ''}">
                ${turn === 2 && !done ? '▶ ' : ''}${p2.avatar} ${p2.name}: <span class="hud-badge">${p2Pairs} pairs</span>
              </div>
            ` : `
              <div class="hud-stat">🃏 Pairs Found: <span class="hud-badge">${p1Pairs} / ${size / 2}</span></div>
              <div class="hud-stat">👆 Flips: <span class="hud-badge">${moves}</span></div>
            `}
          </div>

          ${done ? `
            <div style="text-align:center; padding:8px;">
              <div style="font-weight:900; font-size:1.25rem; margin-bottom:8px;">
                ${mode === '2p' && p2
                  ? (p1Pairs > p2Pairs ? `🏆 ${p1.name} Wins (${p1Pairs}–${p2Pairs})!` : p2Pairs > p1Pairs ? `🏆 ${p2.name} Wins (${p2Pairs}–${p1Pairs})!` : `🤝 Tie (${p1Pairs}–${p2Pairs})!`)
                  : `🎉 Board Cleared in ${moves} flips!`}
              </div>
              <button id="mm-again" class="btn btn-gold">Play Another Round!</button>
            </div>
          ` : ''}

          <div class="memory-grid ${colsClass}">
            ${cards.map((c, idx) => {
              const up = c.matched || flipped.includes(idx);
              const cls = c.matched ? 'face-up matched' : up ? 'face-up' : 'face-down';
              return `<button class="mem-card ${cls}" data-idx="${idx}">${up ? c.icon : backMark}</button>`;
            }).join('')}
          </div>
        `;

        container.querySelector('#mm-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; setupBoard(); };
        const b2p = container.querySelector('#mm-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; setupBoard(); };
        container.querySelectorAll('.mm-sz').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); size = Number(b.dataset.sz); setupBoard(); };
        });
        const pickP2 = container.querySelector('#mm-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => setupBoard());
        container.querySelector('#mm-reset').onclick = () => { window.ArcadeSFX.tap(); setupBoard(); };
        const ag = container.querySelector('#mm-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); setupBoard(); };

        container.querySelectorAll('.mem-card').forEach(b => {
          b.onclick = () => tapCard(Number(b.dataset.idx));
        });
      }

      setupBoard();
      return {
        destroy() {
          if (flipTimer) clearTimeout(flipTimer);
        }
      };
    }
  };
})();

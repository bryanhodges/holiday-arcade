/* ==========================================================================
   GAME 2: Holiday War — Card Showdown (Classic War + Tactical Holiday Boost!)
   ========================================================================== */
(function () {
  const CARD_THEMES = {
    christmas: {
      back: '🎄',
      suits: ['❄️', '🔔', '🎁', '⭐'],
      ranks: {
        2: ['2', '🍪', 'Sugar Cookie'],
        3: ['3', '🧦', 'Wool Stocking'],
        4: ['4', '🕯️', 'Warm Candle'],
        5: ['5', '🔔', 'Sleigh Bell'],
        6: ['6', '⛄', 'Jolly Snowman'],
        7: ['7', '🎁', 'Velvet Gift'],
        8: ['8', '🎄', 'Pine Tree'],
        9: ['9', '🧝', 'Master Elf'],
        10: ['10', '🦌', 'Swift Reindeer'],
        11: ['J', '💂', 'Nutcracker'],
        12: ['Q', '❄️', 'Snow Queen'],
        13: ['K', '🛷', 'Sleigh King'],
        14: ['A', '🎅', 'Santa Ace!']
      }
    },
    newyear: {
      back: '🎆',
      suits: ['✨', '🎆', '🌠', '🎊'],
      ranks: {
        2: ['2', '🎈', 'Party Balloon'],
        3: ['3', '🎺', 'Golden Horn'],
        4: ['4', '🕯️', 'Wish Lantern'],
        5: ['5', '🎊', 'Confetti Pop'],
        6: ['6', '🪩', 'Mirror Ball'],
        7: ['7', '🏮', 'Sky Lantern'],
        8: ['8', '🌟', 'Bright Star'],
        9: ['9', '🎵', 'Midnight Band'],
        10: ['10', '🕰️', 'Grand Clock'],
        11: ['J', '🎭', 'Gala Prince'],
        12: ['Q', '🌠', 'Comet Queen'],
        13: ['K', '🚀', 'Rocket King'],
        14: ['A', '👑', 'New Year Ace!']
      }
    }
  };

  function buildDeck(halfDeck = true) {
    const suits = halfDeck ? [0, 1] : [0, 1, 2, 3];
    const deck = [];
    for (const s of suits) {
      for (let val = 2; val <= 14; val++) {
        deck.push({ val, suitIdx: s });
      }
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['war'] = {
    id: 'war',
    mount(container, store) {
      let mode = '1p';
      let halfDeck = true;
      let d1 = [];
      let d2 = [];
      let c1 = null;
      let c2 = null;
      let pot = [];
      let warState = false;
      let p1Boosts = 2;
      let p2Boosts = 2;
      let p1BoostArmed = false;
      let p2BoostArmed = false;
      let roundMsg = 'Tap FLIP BATTLE to start the showdown!';
      let winner = null;

      function startNewMatch() {
        const deck = buildDeck(halfDeck);
        const mid = deck.length / 2;
        d1 = deck.slice(0, mid);
        d2 = deck.slice(mid);
        c1 = null;
        c2 = null;
        pot = [];
        warState = false;
        p1Boosts = 2;
        p2Boosts = 2;
        p1BoostArmed = false;
        p2BoostArmed = false;
        winner = null;
        roundMsg = 'Tap FLIP BATTLE to draw cards!';
        render();
      }

      function checkGameOver() {
        if (d1.length === 0 && d2.length === 0) {
          winner = 'tie';
        } else if (d2.length === 0) {
          winner = 1;
        } else if (d1.length === 0) {
          winner = 2;
        }
        if (!winner) return false;

        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        if (mode === '2p' && p2) {
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(75);
          store.recordDuelResult(p1.id, p2.id, winner === 'tie' ? null : (winner === 1 ? p1.id : p2.id), 'war', 135, 45);
        } else {
          if (winner === 1) {
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(75);
            store.awardPoints(p1.id, halfDeck ? 120 : 165, { gameId: 'war', won: true });
          } else {
            window.ArcadeSFX.wrong();
            store.awardPoints(p1.id, 35, { gameId: 'war', won: false });
          }
        }
        return true;
      }

      function playRound() {
        if (winner) return;
        if (checkGameOver()) { render(); return; }

        // Bot occasionally uses its boost when slightly behind!
        if (mode === '1p' && p2Boosts > 0 && !p2BoostArmed && Math.random() < 0.22) {
          p2BoostArmed = true;
        }

        if (warState) {
          // Deal up to 3 face-down cards from each player (leaving at least 1 to flip!)
          for (let k = 0; k < 3; k++) {
            if (d1.length > 1) pot.push(d1.shift());
            if (d2.length > 1) pot.push(d2.shift());
          }
        }

        c1 = d1.shift();
        c2 = d2.shift();
        pot.push(c1, c2);

        const b1 = p1BoostArmed ? 2 : 0;
        const b2 = p2BoostArmed ? 2 : 0;
        if (p1BoostArmed) { p1Boosts--; p1BoostArmed = false; }
        if (p2BoostArmed) { p2Boosts--; p2BoostArmed = false; }

        c1 = Object.assign({}, c1, { boost: b1, eff: c1.val + b1 });
        c2 = Object.assign({}, c2, { boost: b2, eff: c2.val + b2 });

        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const p2Name = mode === '2p' && p2 ? p2.name : 'Holiday Bot';

        if (c1.eff > c2.eff) {
          window.ArcadeSFX.correct(warState ? 4 : 1);
          const wonCount = pot.length;
          // Shuffle won pot to prevent infinite cyclic War loops
          pot.sort(() => Math.random() - 0.5);
          d1.push(...pot);
          pot = [];
          warState = false;
          roundMsg = `${p1.name} wins ${wonCount} cards! (${c1.eff} beats ${c2.eff})`;
        } else if (c2.eff > c1.eff) {
          window.ArcadeSFX.flip();
          const wonCount = pot.length;
          pot.sort(() => Math.random() - 0.5);
          d2.push(...pot);
          pot = [];
          warState = false;
          roundMsg = `${p2Name} takes ${wonCount} cards! (${c2.eff} beats ${c1.eff})`;
        } else {
          window.ArcadeSFX.war();
          if (d1.length === 0 || d2.length === 0) {
            // Someone ran out during a tie
            checkGameOver();
            render();
            return;
          }
          warState = true;
          roundMsg = `⚡ TIE (${c1.eff} vs ${c2.eff})! W-A-R! Next flip stakes ${pot.length + Math.min(3, d1.length - 1) + Math.min(3, d2.length - 1) + 2} cards!`;
        }

        checkGameOver();
        render();
      }

      function renderCard(card, theme) {
        if (!card) {
          return `<div class="playing-card card-back"><span>${theme.back}</span></div>`;
        }
        const [label, art, title] = theme.ranks[card.val];
        const suit = theme.suits[card.suitIdx % theme.suits.length];
        const isRed = card.suitIdx % 2 === 0;
        const col = isRed ? 'var(--primary)' : 'var(--ink-strong)';
        return `
          <div class="playing-card" style="color:${col}">
            <div class="card-corner">${label} ${suit}${card.boost ? ' <span style="color:#e67e22">+2</span>' : ''}</div>
            <div class="card-center-art">${art}</div>
            <div class="card-label">${title}${card.boost ? ` (Power ${card.eff})` : ''}</div>
            <div class="card-corner bottom">${label} ${suit}</div>
          </div>
        `;
      }

      function render() {
        const season = store.getSeason();
        const theme = CARD_THEMES[season];
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const p2Title = mode === '2p' && p2 ? `${p2.avatar} ${p2.name}` : (season === 'christmas' ? '🧝 Jingle Bot' : '🤖 Starlight Bot');

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="war-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs Bot</button>
              <button id="war-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Pass & Play</button>
            </div>
            <div class="seg-group">
              <button id="war-half" class="seg-btn ${halfDeck ? 'active' : ''}">Quick (26 Cards)</button>
              <button id="war-full" class="seg-btn ${!halfDeck ? 'active' : ''}">Full (52 Cards)</button>
            </div>
            ${mode === '2p' && p2 ? `
              <button id="war-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>
              <button id="war-tabletop" class="btn ${store.data.tabletopMode ? 'btn-gold' : 'btn-cream'} btn-sm">🔄 Tabletop 180°</button>
            ` : ''}
            <button id="war-new" class="btn btn-secondary btn-sm">New Deck</button>
          </div>

          <div class="hud-strip" style="justify-content:center; text-align:center;">
            <div class="hud-stat">${warState ? `<span class="war-shout">⚔️ W-A-R! ⚔️</span>` : ''} ${roundMsg}</div>
          </div>

          <div class="war-arena">
            <div class="war-side">
              <div style="font-weight:900; font-size:1.05rem;">${p1.avatar} ${p1.name} • <span class="pill-pts">${d1.length} cards</span></div>
              ${renderCard(c1, theme)}
              <button id="war-b1" class="btn ${p1BoostArmed ? 'btn-gold' : 'btn-cream'} btn-sm" ${p1Boosts <= 0 || winner ? 'disabled' : ''}>
                ⚡ Boost +2 (${p1Boosts} left)${p1BoostArmed ? ' ✓ ARMED' : ''}
              </button>
            </div>

            <div class="war-center-stage">
              ${pot.length > 0 ? `<div class="hud-badge">Pot: ${pot.length} cards</div>` : ''}
              ${winner ? `
                <div style="font-weight:900; font-size:1.25rem;">
                  ${winner === 1 ? `🏆 ${p1.name} Wins!` : winner === 2 ? `🏆 ${mode === '2p' && p2 ? p2.name : 'Bot'} Wins!` : '🤝 Tie Match!'}
                </div>
                <button id="war-rematch" class="btn btn-gold btn-lg">Deal Again!</button>
              ` : `
                <button id="war-flip" class="btn ${warState ? 'btn-gold' : 'btn-primary'} btn-lg">
                  ${warState ? '🔥 FLIP FOR WAR!' : '🃏 FLIP BATTLE'}
                </button>
                <button id="war-fast5" class="btn btn-cream btn-sm">⚡ Fast 5 Flips</button>
              `}
            </div>

            <div class="war-side ${mode === '2p' && store.data.tabletopMode ? 'tabletop-flipped' : ''}">
              <div style="font-weight:900; font-size:1.05rem;">${p2Title} • <span class="pill-pts">${d2.length} cards</span></div>
              ${renderCard(c2, theme)}
              ${mode === '2p' ? `
                <button id="war-b2" class="btn ${p2BoostArmed ? 'btn-gold' : 'btn-cream'} btn-sm" ${p2Boosts <= 0 || winner ? 'disabled' : ''}>
                  ⚡ Boost +2 (${p2Boosts} left)${p2BoostArmed ? ' ✓ ARMED' : ''}
                </button>
              ` : `<div style="font-size:0.8rem; font-weight:700; opacity:0.7;">Bot Boosts: ${p2Boosts}</div>`}
            </div>
          </div>
        `;

        container.querySelector('#war-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; startNewMatch(); };
        const b2p = container.querySelector('#war-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; startNewMatch(); };
        container.querySelector('#war-half').onclick = () => { window.ArcadeSFX.tap(); halfDeck = true; startNewMatch(); };
        container.querySelector('#war-full').onclick = () => { window.ArcadeSFX.tap(); halfDeck = false; startNewMatch(); };
        container.querySelector('#war-new').onclick = () => { window.ArcadeSFX.tap(); startNewMatch(); };

        const pickP2 = container.querySelector('#war-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => startNewMatch());
        const ttBtn = container.querySelector('#war-tabletop');
        if (ttBtn) ttBtn.onclick = () => { window.ArcadeSFX.tap(); store.toggleTabletop(); render(); };

        const b1Btn = container.querySelector('#war-b1');
        if (b1Btn) b1Btn.onclick = () => { window.ArcadeSFX.tap(); p1BoostArmed = !p1BoostArmed; render(); };

        const b2Btn = container.querySelector('#war-b2');
        if (b2Btn) b2Btn.onclick = () => { window.ArcadeSFX.tap(); p2BoostArmed = !p2BoostArmed; render(); };

        const flipBtn = container.querySelector('#war-flip');
        if (flipBtn) flipBtn.onclick = () => playRound();

        const fastBtn = container.querySelector('#war-fast5');
        if (fastBtn) {
          fastBtn.onclick = () => {
            for (let i = 0; i < 5 && !winner; i++) playRound();
          };
        }

        const remBtn = container.querySelector('#war-rematch');
        if (remBtn) remBtn.onclick = () => { window.ArcadeSFX.tap(); startNewMatch(); };
      }

      startNewMatch();
      return { destroy() {} };
    }
  };
})();

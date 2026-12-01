/* ==========================================================================
   GAME 11: Snowball / Starlight Fleet (Battleship — 1P Smart Bot & 2P Privacy Curtain!)
   ========================================================================== */
(function () {
  const SIZE = 6;
  const SHIPS = [3, 2, 2]; // Total 7 ship cells on a punchy 6x6 sea grid!

  function randomBoard() {
    const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    SHIPS.forEach((len, sIdx) => {
      const id = sIdx + 1;
      let placed = false;
      while (!placed) {
        const horiz = Math.random() < 0.5;
        const r = Math.floor(Math.random() * (horiz ? SIZE : SIZE - len + 1));
        const c = Math.floor(Math.random() * (horiz ? SIZE - len + 1 : SIZE));
        let ok = true;
        for (let k = 0; k < len; k++) {
          if (grid[r + (horiz ? 0 : k)][c + (horiz ? k : 0)] !== 0) { ok = false; break; }
        }
        if (ok) {
          for (let k = 0; k < len; k++) {
            grid[r + (horiz ? 0 : k)][c + (horiz ? k : 0)] = id;
          }
          placed = true;
        }
      }
    });
    return grid;
  }

  function emptyShots() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0)); // 0 unknown, 1 miss, 2 hit
  }

  function countHits(shots) {
    let n = 0;
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (shots[r][c] === 2) n++;
    return n;
  }

  function pickBotShot(shots) {
    // Hunt adjacent to hits first!
    const targets = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (shots[r][c] === 2) {
          for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && shots[nr][nc] === 0) {
              targets.push([nr, nc]);
            }
          }
        }
      }
    }
    if (targets.length) return targets[Math.floor(Math.random() * targets.length)];

    const open = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (shots[r][c] === 0) open.push([r, c]);
      }
    }
    return open[Math.floor(Math.random() * open.length)];
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['battleship'] = {
    id: 'battleship',
    mount(container, store) {
      let mode = '1p'; // '1p' | '2p'
      let phase = 'setup1'; // 'setup1' | 'curtain' | 'setup2' | 'battle' | 'over'
      let nextAfterCurtain = 'battle';
      let curtainFor = 2;
      let turn = 1;
      let b1 = randomBoard();
      let b2 = randomBoard();
      let s1 = emptyShots(); // shots fired BY player 1 onto b2
      let s2 = emptyShots(); // shots fired BY player 2 onto b1
      let msg = 'Arrange your fleet or tap Start Battle!';
      let winner = null;
      let turnLock = false;
      let timerId = null;

      function startMatch() {
        if (timerId) clearTimeout(timerId);
        b1 = randomBoard();
        b2 = randomBoard();
        s1 = emptyShots();
        s2 = emptyShots();
        turn = 1;
        winner = null;
        turnLock = false;
        phase = 'setup1';
        msg = 'Tap Shuffle Fleet until you love your ship positions, then press Ready!';
        render();
      }

      function fireAt(r, c) {
        if (phase !== 'battle' || turnLock || winner) return;
        const targetBoard = turn === 1 ? b2 : b1;
        const myShots = turn === 1 ? s1 : s2;
        if (myShots[r][c] !== 0) return;

        const isHit = targetBoard[r][c] > 0;
        myShots[r][c] = isHit ? 2 : 1;
        if (isHit) window.ArcadeSFX.boom();
        else window.ArcadeSFX.splash();

        if (countHits(myShots) >= 7) {
          winner = turn;
          phase = 'over';
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(80);
          const p1 = store.getActiveProfile();
          const p2 = store.getSecondProfile();
          if (mode === '2p' && p2) {
            store.recordDuelResult(p1.id, p2.id, winner === 1 ? p1.id : p2.id, 'battleship', 150, 50);
          } else {
            store.awardPoints(p1.id, winner === 1 ? 145 : 35, { gameId: 'battleship', won: winner === 1 });
          }
          render();
          return;
        }

        if (isHit) {
          msg = '💥 DIRECT HIT! Take another bonus shot!';
          render();
          return;
        }

        msg = '💦 Splash—Miss!';
        turnLock = true;
        render();

        if (mode === '1p') {
          timerId = setTimeout(() => {
            botTurnLoop();
          }, 550);
        } else {
          timerId = setTimeout(() => {
            turnLock = false;
            turn = turn === 1 ? 2 : 1;
            curtainFor = turn;
            nextAfterCurtain = 'battle';
            phase = 'curtain';
            msg = 'Tap an enemy square to launch a snowball!';
            render();
          }, 700);
        }
      }

      function botTurnLoop() {
        const pick = pickBotShot(s2);
        if (!pick) { turnLock = false; render(); return; }
        const [r, c] = pick;
        const hit = b1[r][c] > 0;
        s2[r][c] = hit ? 2 : 1;
        if (hit) window.ArcadeSFX.boom();
        else window.ArcadeSFX.splash();

        if (countHits(s2) >= 7) {
          winner = 2;
          phase = 'over';
          turnLock = false;
          store.awardPoints(store.getActiveProfile().id, 35, { gameId: 'battleship', won: false });
          render();
          return;
        }
        if (hit) {
          msg = '🤖 Bot scored a HIT on your fleet and fires again!';
          render();
          timerId = setTimeout(botTurnLoop, 550);
        } else {
          turnLock = false;
          turn = 1;
          msg = '🤖 Bot missed! Your turn to fire!';
          render();
        }
      }

      function renderGrid(board, shots, showShips, interactive) {
        const shipIcon = store.getSeason() === 'christmas' ? '🛷' : '🚀';
        return `
          <div class="sea-grid">
            ${board.map((row, r) => row.map((cell, c) => {
              const sh = shots ? shots[r][c] : 0;
              let cls = '';
              let txt = '';
              if (sh === 2) { cls = 'hit'; txt = '💥'; }
              else if (sh === 1) { cls = 'miss'; txt = '•'; }
              else if (showShips && cell > 0) { cls = 'ship'; txt = shipIcon; }
              return `<button class="sea-cell ${cls}" ${interactive && sh === 0 ? `data-fire="${r}_${c}"` : 'disabled'}>${txt}</button>`;
            }).join('')).join('')}
          </div>
        `;
      }

      function render() {
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const curPlayer = turn === 1 ? p1 : (p2 || p1);

        let bodyHtml = '';
        if (phase === 'curtain') {
          const targetP = curtainFor === 1 ? p1 : p2;
          bodyHtml = `
            <div class="privacy-curtain">
              <div style="font-size:3rem;">🙈</div>
              <h2 style="margin:0;">Pass iPad to ${targetP.avatar} ${targetP.name}!</h2>
              <p style="margin:0; opacity:0.85;">No peeking at secret ship locations!</p>
              <button id="bs-reveal-turn" class="btn btn-gold btn-lg">I am ${targetP.name} — Show My Radar!</button>
            </div>
          `;
        } else if (phase === 'setup1' || phase === 'setup2') {
          const who = phase === 'setup1' ? p1 : p2;
          const myB = phase === 'setup1' ? b1 : b2;
          bodyHtml = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:14px;">
              <div style="font-weight:900; font-size:1.1rem;">⚓ ${who.avatar} ${who.name}: Position Your 3 Vessels (Lengths 3, 2, 2)</div>
              ${renderGrid(myB, null, true, false)}
              <div style="display:flex; gap:10px;">
                <button id="bs-shuffle" class="btn btn-cream">🎲 Shuffle My Fleet</button>
                <button id="bs-ready" class="btn btn-gold btn-lg">✓ Fleet Ready!</button>
              </div>
            </div>
          `;
        } else {
          const myBoard = turn === 1 ? b1 : b2;
          const myShots = turn === 1 ? s1 : s2;
          const oppShots = turn === 1 ? s2 : s1;
          bodyHtml = `
            <div class="hud-strip" style="justify-content:center; text-align:center;">
              <div class="hud-stat">
                ${phase === 'over'
                  ? (winner === 1 ? `🏆 ${p1.name} Sinks the Entire Enemy Fleet!` : `🏆 ${mode === '2p' && p2 ? p2.name : 'Admiral Bot'} Wins!`)
                  : `${curPlayer.avatar} ${curPlayer.name}’s Radar • ${msg}`}
              </div>
              ${phase === 'over' ? `<button id="bs-again" class="btn btn-gold btn-sm">New Battle</button>` : ''}
            </div>
            <div class="fleet-grids">
              <div style="text-align:center;">
                <div style="font-weight:900; margin-bottom:6px;">🎯 Enemy Waters — Tap to Fire! (${countHits(myShots)}/7 Hits)</div>
                ${renderGrid(turn === 1 ? b2 : b1, myShots, phase === 'over', phase === 'battle' && !turnLock)}
              </div>
              <div style="text-align:center;">
                <div style="font-weight:900; margin-bottom:6px;">🛡️ ${mode === '2p' ? curPlayer.name : p1.name}’s Fleet (${countHits(oppShots)}/7 Hit)</div>
                ${renderGrid(myBoard, oppShots, true, false)}
              </div>
            </div>
          `;
        }

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="bs-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs Bot</button>
              <button id="bs-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Secret Pass & Play</button>
            </div>
            ${mode === '2p' && p2 ? `<button id="bs-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>` : ''}
            <button id="bs-reset" class="btn btn-secondary btn-sm">Restart</button>
          </div>
          ${bodyHtml}
        `;

        container.querySelector('#bs-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; startMatch(); };
        const b2p = container.querySelector('#bs-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; startMatch(); };
        const pickP2 = container.querySelector('#bs-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => startMatch());
        container.querySelector('#bs-reset').onclick = () => { window.ArcadeSFX.tap(); startMatch(); };

        const shuf = container.querySelector('#bs-shuffle');
        if (shuf) {
          shuf.onclick = () => {
            window.ArcadeSFX.flip();
            if (phase === 'setup1') b1 = randomBoard();
            else b2 = randomBoard();
            render();
          };
        }

        const rdy = container.querySelector('#bs-ready');
        if (rdy) {
          rdy.onclick = () => {
            window.ArcadeSFX.tap();
            if (mode === '1p') {
              phase = 'battle';
              msg = 'Tap any square on Enemy Waters to launch your first shot!';
            } else if (phase === 'setup1') {
              curtainFor = 2;
              nextAfterCurtain = 'setup2';
              phase = 'curtain';
            } else {
              turn = 1;
              curtainFor = 1;
              nextAfterCurtain = 'battle';
              phase = 'curtain';
            }
            render();
          };
        }

        const rev = container.querySelector('#bs-reveal-turn');
        if (rev) {
          rev.onclick = () => {
            window.ArcadeSFX.tap();
            phase = nextAfterCurtain;
            render();
          };
        }

        const ag = container.querySelector('#bs-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); startMatch(); };

        container.querySelectorAll('[data-fire]').forEach(btn => {
          btn.onclick = () => {
            const [r, c] = btn.dataset.fire.split('_').map(Number);
            fireAt(r, c);
          };
        });
      }

      startMatch();
      return {
        destroy() {
          if (timerId) clearTimeout(timerId);
        }
      };
    }
  };
})();

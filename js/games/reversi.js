/* ==========================================================================
   GAME 21: Peppermint / Starlight Reversi (Othello — Positional AI & 2P Duel!)
   ========================================================================== */
(function () {
  const WEIGHTS = [
    [100, -22, 12,  8,  8, 12, -22, 100],
    [-22, -35, -4, -2, -2, -4, -35, -22],
    [ 12,  -4,  6,  2,  2,  6,  -4,  12],
    [  8,  -2,  2,  1,  1,  2,  -2,   8],
    [  8,  -2,  2,  1,  1,  2,  -2,   8],
    [ 12,  -4,  6,  2,  2,  6,  -4,  12],
    [-22, -35, -4, -2, -2, -4, -35, -22],
    [100, -22, 12,  8,  8, 12, -22, 100]
  ];

  const DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];

  function initBoard() {
    const b = Array.from({ length: 8 }, () => Array(8).fill(0));
    b[3][3] = 2; b[3][4] = 1;
    b[4][3] = 1; b[4][4] = 2;
    return b;
  }

  function flipsForMove(b, r, c, player) {
    if (b[r][c] !== 0) return [];
    const opp = player === 1 ? 2 : 1;
    const all = [];
    for (const [dr, dc] of DIRS) {
      const line = [];
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) {
        line.push([nr, nc]);
        nr += dr;
        nc += dc;
      }
      if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === player) {
        all.push(...line);
      }
    }
    return all;
  }

  function getLegalMoves(b, player) {
    const list = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const flips = flipsForMove(b, r, c, player);
        if (flips.length > 0) list.push({ r, c, flips });
      }
    }
    return list;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['reversi'] = {
    id: 'reversi',
    mount(container, store) {
      let mode = '1p';
      let diff = store.getActiveProfile().ageTier === 'challenger' ? 'expert' : 'easy';
      let board = initBoard();
      let turn = 1;
      let over = false;
      let note = 'Outflank opponent discs horizontally, vertically, or diagonally to flip them!';
      let botTimer = null;

      function resetGame() {
        if (botTimer) clearTimeout(botTimer);
        board = initBoard();
        turn = 1;
        over = false;
        note = 'Tap any square with a golden dot to trap and flip discs!';
        render();
      }

      function playAt(r, c) {
        if (over) return;
        const flips = flipsForMove(board, r, c, turn);
        if (!flips.length) return;

        board[r][c] = turn;
        for (const [fr, fc] of flips) board[fr][fc] = turn;
        window.ArcadeSFX.flip();

        const nextTurn = turn === 1 ? 2 : 1;
        const nextMoves = getLegalMoves(board, nextTurn);
        if (nextMoves.length > 0) {
          turn = nextTurn;
          note = `Flipped ${flips.length} disc${flips.length === 1 ? '' : 's'}!`;
        } else {
          const sameMoves = getLegalMoves(board, turn);
          if (sameMoves.length > 0) {
            note = `No legal moves for the other side—${turn === 1 ? store.getActiveProfile().name : 'Player 2'} goes again!`;
          } else {
            finishGame();
            render();
            return;
          }
        }
        render();

        if (!over && mode === '1p' && turn === 2) {
          botTimer = setTimeout(botMove, 430);
        }
      }

      function botMove() {
        if (over || turn !== 2) return;
        const moves = getLegalMoves(board, 2);
        if (!moves.length) return;
        let pick = moves[0];
        if (diff === 'easy') {
          pick = moves[Math.floor(Math.random() * moves.length)];
        } else {
          let bestSc = -99999;
          for (const m of moves) {
            const posScore = WEIGHTS[m.r][m.c] + m.flips.length * 2.5 + Math.random() * 2;
            if (posScore > bestSc) { bestSc = posScore; pick = m; }
          }
        }
        playAt(pick.r, pick.c);
      }

      function finishGame() {
        over = true;
        let c1 = 0, c2 = 0;
        board.forEach(row => row.forEach(v => { if (v === 1) c1++; else if (v === 2) c2++; }));
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        window.ArcadeSFX.win();
        window.ArcadeFX.celebrate(75);
        if (mode === '2p' && p2) {
          const winId = c1 > c2 ? p1.id : c2 > c1 ? p2.id : null;
          store.recordDuelResult(p1.id, p2.id, winId, 'reversi', 155, 50);
        } else {
          const pts = c1 > c2 ? (diff === 'expert' ? 185 : 135) : 40;
          store.awardPoints(p1.id, pts, { gameId: 'reversi', won: c1 > c2 });
        }
      }

      function render() {
        const season = store.getSeason();
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const p2Name = mode === '2p' && p2 ? `${p2.avatar} ${p2.name}` : (diff === 'expert' ? '🤖 Corner Master AI' : '🤖 Pip Bot');
        const p1Icon = season === 'christmas' ? '🍬' : '🌟';
        const p2Icon = season === 'christmas' ? '🔔' : '💠';

        let c1 = 0, c2 = 0;
        board.forEach(row => row.forEach(v => { if (v === 1) c1++; else if (v === 2) c2++; }));

        const legalSet = new Set();
        if (!over && !(mode === '1p' && turn === 2)) {
          getLegalMoves(board, turn).forEach(m => legalSet.add(`${m.r}_${m.c}`));
        }

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="rv-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs AI</button>
              <button id="rv-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Duel</button>
            </div>
            ${mode === '1p' ? `
              <div class="seg-group">
                <button id="rv-easy" class="seg-btn ${diff === 'easy' ? 'active' : ''}">Friendly AI</button>
                <button id="rv-exp" class="seg-btn ${diff === 'expert' ? 'active' : ''}">Expert Corner AI</button>
              </div>
            ` : `<button id="rv-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>`}
            <button id="rv-reset" class="btn btn-secondary btn-sm">New Board</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat" style="${turn === 1 && !over ? 'color:var(--primary);' : ''}">
              ${turn === 1 && !over ? '▶ ' : ''}${p1Icon} ${p1.name}: <span class="hud-badge">${c1}</span>
            </div>
            <div class="hud-stat" style="font-size:0.86rem;">
              ${over ? (c1 > c2 ? `🏆 ${p1.name} Wins ${c1}–${c2}!` : c2 > c1 ? `🏆 ${p2Name} Wins ${c2}–${c1}!` : `🤝 Tie ${c1}–${c2}!`) : note}
            </div>
            <div class="hud-stat" style="${turn === 2 && !over ? 'color:var(--primary);' : ''}">
              ${turn === 2 && !over ? '▶ ' : ''}${p2Icon} ${p2Name}: <span class="hud-badge">${c2}</span>
            </div>
          </div>

          ${over ? `<div style="text-align:center;"><button id="rv-again" class="btn btn-gold">Rematch!</button></div>` : ''}

          <div class="reversi-board">
            ${board.map((row, r) => row.map((v, c) => {
              const isLeg = legalSet.has(`${r}_${c}`);
              let disc = '';
              if (v === 1 || v === 2) {
                disc = `<div class="chk-piece p${v}">${v === 1 ? p1Icon : p2Icon}</div>`;
              }
              return `<div class="rev-sq ${isLeg ? 'legal' : ''}" data-rc="${r}_${c}">${disc}</div>`;
            }).join('')).join('')}
          </div>
        `;

        container.querySelector('#rv-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; resetGame(); };
        const b2p = container.querySelector('#rv-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; resetGame(); };
        const eBtn = container.querySelector('#rv-easy');
        if (eBtn) eBtn.onclick = () => { window.ArcadeSFX.tap(); diff = 'easy'; resetGame(); };
        const xBtn = container.querySelector('#rv-exp');
        if (xBtn) xBtn.onclick = () => { window.ArcadeSFX.tap(); diff = 'expert'; resetGame(); };
        const pickP2 = container.querySelector('#rv-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => resetGame());
        container.querySelector('#rv-reset').onclick = () => { window.ArcadeSFX.tap(); resetGame(); };
        const ag = container.querySelector('#rv-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); resetGame(); };

        container.querySelectorAll('.rev-sq').forEach(sq => {
          sq.onclick = () => {
            if (mode === '1p' && turn === 2) return;
            const [r, c] = sq.dataset.rc.split('_').map(Number);
            playAt(r, c);
          };
        });
      }

      resetGame();
      return {
        destroy() {
          if (botTimer) clearTimeout(botTimer);
        }
      };
    }
  };
})();

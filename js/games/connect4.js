/* ==========================================================================
   GAME 1: Festive Four (Connect 4 — 1P Smart Minimax Bot & 2P Profile Duel)
   ========================================================================== */
(function () {
  const ROWS = 6;
  const COLS = 7;

  function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  }

  function findDropRow(board, col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][col] === 0) return r;
    }
    return -1;
  }

  function checkWin(board) {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = board[r][c];
        if (!p) continue;
        for (const [dr, dc] of dirs) {
          const cells = [[r, c]];
          for (let k = 1; k < 4; k++) {
            const nr = r + dr * k;
            const nc = c + dc * k;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr][nc] !== p) break;
            cells.push([nr, nc]);
          }
          if (cells.length === 4) return { winner: p, cells };
        }
      }
    }
    const full = board[0].every(cell => cell !== 0);
    return full ? { winner: 'tie', cells: [] } : null;
  }

  function scoreWindow(w, botPlayer) {
    const opp = botPlayer === 2 ? 1 : 2;
    const bCount = w.filter(x => x === botPlayer).length;
    const oCount = w.filter(x => x === opp).length;
    const eCount = w.filter(x => x === 0).length;
    if (bCount === 4) return 10000;
    if (oCount === 4) return -10000;
    let sc = 0;
    if (bCount === 3 && eCount === 1) sc += 45;
    else if (bCount === 2 && eCount === 2) sc += 10;
    if (oCount === 3 && eCount === 1) sc -= 65;
    else if (oCount === 2 && eCount === 2) sc -= 12;
    return sc;
  }

  function evaluateBoard(board, botPlayer) {
    let score = 0;
    for (let r = 0; r < ROWS; r++) {
      if (board[r][3] === botPlayer) score += 6;
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c <= COLS - 4; c++) {
        score += scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]], botPlayer);
      }
    }
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r <= ROWS - 4; r++) {
        score += scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]], botPlayer);
      }
    }
    for (let r = 0; r <= ROWS - 4; r++) {
      for (let c = 0; c <= COLS - 4; c++) {
        score += scoreWindow([board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]], botPlayer);
        score += scoreWindow([board[r + 3][c], board[r + 2][c + 1], board[r + 1][c + 2], board[r][c + 3]], botPlayer);
      }
    }
    return score;
  }

  function minimax(board, depth, alpha, beta, maximizing, botPlayer) {
    const res = checkWin(board);
    if (res) {
      if (res.winner === botPlayer) return { score: 100000 + depth };
      if (res.winner === 'tie') return { score: 0 };
      return { score: -100000 - depth };
    }
    if (depth === 0) return { score: evaluateBoard(board, botPlayer) };

    const colOrder = [3, 2, 4, 1, 5, 0, 6].filter(c => board[0][c] === 0);
    if (maximizing) {
      let bestScore = -Infinity;
      let bestCol = colOrder[0];
      for (const c of colOrder) {
        const r = findDropRow(board, c);
        board[r][c] = botPlayer;
        const { score } = minimax(board, depth - 1, alpha, beta, false, botPlayer);
        board[r][c] = 0;
        if (score > bestScore) {
          bestScore = score;
          bestCol = c;
        }
        alpha = Math.max(alpha, bestScore);
        if (alpha >= beta) break;
      }
      return { score: bestScore, col: bestCol };
    } else {
      const opp = botPlayer === 2 ? 1 : 2;
      let bestScore = Infinity;
      let bestCol = colOrder[0];
      for (const c of colOrder) {
        const r = findDropRow(board, c);
        board[r][c] = opp;
        const { score } = minimax(board, depth - 1, alpha, beta, true, botPlayer);
        board[r][c] = 0;
        if (score < bestScore) {
          bestScore = score;
          bestCol = c;
        }
        beta = Math.min(beta, bestScore);
        if (alpha >= beta) break;
      }
      return { score: bestScore, col: bestCol };
    }
  }

  function chooseBotColumn(board, diff) {
    const valid = [0, 1, 2, 3, 4, 5, 6].filter(c => board[0][c] === 0);
    if (!valid.length) return -1;

    // Easy: block/take immediate wins 55% of time, else playful random
    if (diff === 'easy') {
      if (Math.random() < 0.45) {
        return valid[Math.floor(Math.random() * valid.length)];
      }
      return minimax(board, 1, -Infinity, Infinity, true, 2).col;
    }
    if (diff === 'medium') {
      if (Math.random() < 0.18) {
        return valid[Math.floor(Math.random() * valid.length)];
      }
      return minimax(board, 3, -Infinity, Infinity, true, 2).col;
    }
    return minimax(board, 5, -Infinity, Infinity, true, 2).col;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['connect4'] = {
    id: 'connect4',
    mount(container, store) {
      const p1 = store.getActiveProfile();
      let mode = store.getSecondProfile() ? '1p' : '1p';
      let botDiff = p1.ageTier === 'challenger' ? 'medium' : 'easy';
      let board = createEmptyBoard();
      let turn = 1;
      let lastMove = null;
      let winState = null;
      let botTimer = null;

      function resetMatch() {
        if (botTimer) clearTimeout(botTimer);
        board = createEmptyBoard();
        turn = 1;
        lastMove = null;
        winState = null;
        render();
      }

      function dropInCol(col) {
        if (winState) return;
        if (mode === '1p' && turn === 2) return;
        executeDrop(col);
      }

      function executeDrop(col) {
        const row = findDropRow(board, col);
        if (row === -1) return;
        board[row][col] = turn;
        lastMove = { r: row, c: col };
        window.ArcadeSFX.drop();

        const res = checkWin(board);
        if (res) {
          winState = res;
          finishGame(res);
          render();
          return;
        }

        turn = turn === 1 ? 2 : 1;
        render();

        if (mode === '1p' && turn === 2 && !winState) {
          botTimer = setTimeout(() => {
            const botCol = chooseBotColumn(board, botDiff);
            if (botCol !== -1) executeDrop(botCol);
          }, 420);
        }
      }

      function finishGame(res) {
        const activeP1 = store.getActiveProfile();
        const activeP2 = store.getSecondProfile();
        if (res.winner === 'tie') {
          window.ArcadeSFX.correct(2);
          if (mode === '2p' && activeP2) {
            store.recordDuelResult(activeP1.id, activeP2.id, null, 'connect4');
          } else {
            store.awardPoints(activeP1.id, 65, { gameId: 'connect4', won: true });
          }
          return;
        }

        if (mode === '2p' && activeP2) {
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(70);
          const winId = res.winner === 1 ? activeP1.id : activeP2.id;
          store.recordDuelResult(activeP1.id, activeP2.id, winId, 'connect4', 140, 45);
        } else {
          if (res.winner === 1) {
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(70);
            const pts = botDiff === 'hard' ? 185 : botDiff === 'medium' ? 145 : 110;
            store.awardPoints(activeP1.id, pts, { gameId: 'connect4', won: true });
          } else {
            window.ArcadeSFX.wrong();
            store.awardPoints(activeP1.id, 30, { gameId: 'connect4', won: false });
          }
        }
      }

      function render() {
        const season = store.getSeason();
        const curP1 = store.getActiveProfile();
        const curP2 = store.getSecondProfile();
        const p1Tok = curP1.equipped && curP1.equipped.token;
        const p2Tok = curP2 && curP2.equipped && curP2.equipped.token;
        const p1Icon = p1Tok === 't_gem' ? '💎' : p1Tok === 't_crown' ? '👑' : (season === 'christmas' ? '🍬' : '🌟');
        const p2Icon = mode === '2p' && p2Tok === 't_gem' ? '💠' : mode === '2p' && p2Tok === 't_crown' ? '👑' : (season === 'christmas' ? '🔔' : '💠');
        const botNames = season === 'christmas'
          ? { easy: 'Pip the Elf', medium: 'Comet Bot', hard: 'Frostbyte AI' }
          : { easy: 'Spark Bot', medium: 'Nova Bot', hard: 'Chrono AI' };

        const p2Label = mode === '2p' && curP2 ? `${curP2.avatar} ${curP2.name}` : `🤖 ${botNames[botDiff]}`;
        const rivalry = mode === '2p' && curP2 ? store.getRivalryRecord(curP1.id, curP2.id) : null;

        let statusBanner = '';
        if (winState) {
          if (winState.winner === 'tie') {
            statusBanner = `🤝 Full Board Draw! Great battle!`;
          } else if (winState.winner === 1) {
            statusBanner = `🎉 ${curP1.avatar} ${curP1.name} connects FOUR and wins!`;
          } else {
            statusBanner = mode === '2p' && curP2
              ? `🎉 ${curP2.avatar} ${curP2.name} connects FOUR and wins!`
              : `🤖 ${botNames[botDiff]} connected four! Ready for a rematch?`;
          }
        } else {
          statusBanner = turn === 1
            ? `${curP1.avatar} ${curP1.name}'s Turn — Tap a column!`
            : (mode === '2p' && curP2 ? `${curP2.avatar} ${curP2.name}'s Turn — Tap a column!` : `🤖 ${botNames[botDiff]} is thinking...`);
        }

        const winSet = new Set((winState ? winState.cells : []).map(([r, c]) => `${r}_${c}`));

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group" role="group" aria-label="Game Mode">
              <button id="c4-mode-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs Bot</button>
              <button id="c4-mode-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!curP2 ? 'disabled title="Add a 2nd kid profile first!"' : ''}>2P Pass & Play</button>
            </div>
            ${mode === '1p' ? `
              <div class="seg-group" role="group" aria-label="Bot Difficulty">
                <button data-diff="easy" class="seg-btn c4-diff ${botDiff === 'easy' ? 'active' : ''}">Easy</button>
                <button data-diff="medium" class="seg-btn c4-diff ${botDiff === 'medium' ? 'active' : ''}">Medium</button>
                <button data-diff="hard" class="seg-btn c4-diff ${botDiff === 'hard' ? 'active' : ''}">Hard</button>
              </div>
            ` : `
              <button id="c4-swap-p2" class="btn btn-cream btn-sm">Switch Player 2 (${curP2 ? curP2.name : ''})</button>
            `}
            <button id="c4-reset" class="btn btn-secondary btn-sm">New Board</button>
          </div>

          <div class="c4-layout">
            <div class="c4-players-bar">
              <div class="c4-player-card ${!winState && turn === 1 ? 'active-turn' : ''}">
                <span class="c4-disc-sample p1"></span>
                <span>${curP1.avatar} ${curP1.name}</span>
                ${rivalry ? `<span class="pill-pts">${rivalry.p1Wins} W</span>` : ''}
              </div>
              <div style="font-weight:900; opacity:0.65;">VS</div>
              <div class="c4-player-card ${!winState && turn === 2 ? 'active-turn' : ''}">
                <span class="c4-disc-sample p2"></span>
                <span>${p2Label}</span>
                ${rivalry ? `<span class="pill-pts">${rivalry.p2Wins} W</span>` : ''}
              </div>
            </div>

            <div class="hud-strip" style="justify-content:center; width:100%; max-width:520px;">
              <div class="hud-stat">${statusBanner}</div>
              ${winState ? `<button id="c4-rematch" class="btn btn-gold btn-sm">Play Again</button>` : ''}
            </div>

            <div class="c4-board-wrap">
              <div class="c4-drop-hints">
                ${[0, 1, 2, 3, 4, 5, 6].map(c => `
                  <button class="c4-col-btn" data-col="${c}" ${board[0][c] !== 0 || winState ? 'disabled' : ''} aria-label="Drop in column ${c + 1}">▼</button>
                `).join('')}
              </div>
              <div class="c4-grid">
                ${board.map((rowArr, r) => rowArr.map((cell, c) => {
                  const isNew = lastMove && lastMove.r === r && lastMove.c === c;
                  const isWin = winSet.has(`${r}_${c}`);
                  let discHtml = '';
                  if (cell !== 0) {
                    const cls = `c4-disc ${cell === 1 ? 'p1' : 'p2'} ${isWin ? 'win-pulse' : ''}`;
                    const style = isNew ? '' : 'animation:none;';
                    discHtml = `<div class="${cls}" style="${style}">${cell === 1 ? p1Icon : p2Icon}</div>`;
                  }
                  return `<div class="c4-cell" data-col="${c}">${discHtml}</div>`;
                }).join('')).join('')}
              </div>
            </div>
          </div>
        `;

        container.querySelector('#c4-mode-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; resetMatch(); };
        const btn2p = container.querySelector('#c4-mode-2p');
        if (btn2p && curP2) {
          btn2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; resetMatch(); };
        }
        container.querySelectorAll('.c4-diff').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); botDiff = b.dataset.diff; resetMatch(); };
        });
        const swapBtn = container.querySelector('#c4-swap-p2');
        if (swapBtn) {
          swapBtn.onclick = () => {
            window.ArcadeSFX.tap();
            if (window.ArcadeUI) window.ArcadeUI.openProfilesModal('pick-p2', () => resetMatch());
          };
        }
        container.querySelector('#c4-reset').onclick = () => { window.ArcadeSFX.tap(); resetMatch(); };
        const rem = container.querySelector('#c4-rematch');
        if (rem) rem.onclick = () => { window.ArcadeSFX.tap(); resetMatch(); };

        container.querySelectorAll('[data-col]').forEach(el => {
          el.onclick = () => dropInCol(Number(el.dataset.col));
        });
      }

      render();
      return {
        destroy() {
          if (botTimer) clearTimeout(botTimer);
        }
      };
    }
  };
})();

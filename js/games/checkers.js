/* ==========================================================================
   GAME 14: Holiday Checkers (8x8 Draughts — Multi-Jumps, Kings, 1P AI & 2P Tabletop!)
   ========================================================================== */
(function () {
  function initBoard() {
    // 0 empty, 1 P1 man, 2 P2 man, 3 P1 king, 4 P2 king
    const b = Array.from({ length: 8 }, () => Array(8).fill(0));
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = 2;
    }
    for (let r = 5; r < 8; r++) {
      for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = 1;
    }
    return b;
  }

  function ownerOf(v) {
    if (v === 1 || v === 3) return 1;
    if (v === 2 || v === 4) return 2;
    return 0;
  }

  function isKing(v) {
    return v === 3 || v === 4;
  }

  function dirsFor(v) {
    if (v === 1) return [[-1, -1], [-1, 1]];
    if (v === 2) return [[1, -1], [1, 1]];
    return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  }

  function movesForPiece(b, r, c, jumpsOnly = false) {
    const v = b[r][c];
    const me = ownerOf(v);
    if (!me) return [];
    const opp = me === 1 ? 2 : 1;
    const jumps = [];
    const steps = [];
    for (const [dr, dc] of dirsFor(v)) {
      const r1 = r + dr, c1 = c + dc;
      if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8) {
        if (b[r1][c1] === 0 && !jumpsOnly) {
          steps.push({ fr: r, fc: c, tr: r1, tc: c1, jr: null, jc: null });
        } else if (ownerOf(b[r1][c1]) === opp) {
          const r2 = r + dr * 2, c2 = c + dc * 2;
          if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r2][c2] === 0) {
            jumps.push({ fr: r, fc: c, tr: r2, tc: c2, jr: r1, jc: c1 });
          }
        }
      }
    }
    return jumpsOnly ? jumps : [...jumps, ...steps];
  }

  function allLegalMoves(b, player, chainPos = null) {
    if (chainPos) {
      return movesForPiece(b, chainPos.r, chainPos.c, true);
    }
    const all = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (ownerOf(b[r][c]) === player) {
          all.push(...movesForPiece(b, r, c, false));
        }
      }
    }
    // Kid-friendly Checkers: allow jumps OR regular moves freely (forced-jump often frustrates younger players!), while AI strongly prioritizes jumps!
    return all;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['checkers'] = {
    id: 'checkers',
    mount(container, store) {
      let mode = '1p';
      let board = initBoard();
      let turn = 1;
      let selected = null;
      let chainPiece = null;
      let winner = null;
      let botTimer = null;

      function resetGame() {
        if (botTimer) clearTimeout(botTimer);
        board = initBoard();
        turn = 1;
        selected = null;
        chainPiece = null;
        winner = null;
        render();
      }

      function applyMove(mv) {
        const piece = board[mv.fr][mv.fc];
        board[mv.fr][mv.fc] = 0;
        if (mv.jr !== null) {
          board[mv.jr][mv.jc] = 0;
          window.ArcadeSFX.correct(2);
        } else {
          window.ArcadeSFX.drop();
        }

        let promoted = false;
        let finalVal = piece;
        if (piece === 1 && mv.tr === 0) { finalVal = 3; promoted = true; }
        if (piece === 2 && mv.tr === 7) { finalVal = 4; promoted = true; }
        board[mv.tr][mv.tc] = finalVal;

        // Multi-jump check if it was a capture and didn't just crown
        if (mv.jr !== null && !promoted) {
          const further = movesForPiece(board, mv.tr, mv.tc, true);
          if (further.length > 0) {
            chainPiece = { r: mv.tr, c: mv.tc };
            selected = { r: mv.tr, c: mv.tc };
            render();
            if (mode === '1p' && turn === 2) {
              botTimer = setTimeout(botStep, 420);
            }
            return;
          }
        }

        chainPiece = null;
        selected = null;
        turn = turn === 1 ? 2 : 1;

        const nextMoves = allLegalMoves(board, turn);
        if (nextMoves.length === 0) {
          winner = turn === 1 ? 2 : 1;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(75);
          const p1 = store.getActiveProfile();
          const p2 = store.getSecondProfile();
          if (mode === '2p' && p2) {
            store.recordDuelResult(p1.id, p2.id, winner === 1 ? p1.id : p2.id, 'checkers', 150, 50);
          } else {
            store.awardPoints(p1.id, winner === 1 ? 155 : 40, { gameId: 'checkers', won: winner === 1 });
          }
          render();
          return;
        }

        render();
        if (!winner && mode === '1p' && turn === 2) {
          botTimer = setTimeout(botStep, 450);
        }
      }

      function botStep() {
        if (winner || turn !== 2) return;
        const moves = allLegalMoves(board, 2, chainPiece);
        if (!moves.length) return;
        // Score moves: jump (+50), promotion (+35), center control (+5)
        let best = [];
        let bestSc = -999;
        for (const m of moves) {
          let sc = 0;
          if (m.jr !== null) sc += 50;
          if (board[m.fr][m.fc] === 2 && m.tr === 7) sc += 35;
          if (m.tc >= 2 && m.tc <= 5) sc += 4;
          sc += Math.random() * 6;
          if (sc > bestSc) { bestSc = sc; best = [m]; }
        }
        applyMove(best[0]);
      }

      function clickSquare(r, c) {
        if (winner || (mode === '1p' && turn === 2)) return;
        const val = board[r][c];

        if (selected) {
          const legal = movesForPiece(board, selected.r, selected.c, !!chainPiece);
          const found = legal.find(m => m.tr === r && m.tc === c);
          if (found) {
            applyMove(found);
            return;
          }
        }

        if (!chainPiece && ownerOf(val) === turn) {
          window.ArcadeSFX.tap();
          selected = { r, c };
          render();
        }
      }

      function render() {
        const season = store.getSeason();
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const p2Label = mode === '2p' && p2 ? `${p2.avatar} ${p2.name}` : '🤖 Grandmaster Elf';
        const kingIcon = season === 'christmas' ? '🎅' : '👑';

        const destMap = new Set();
        if (selected) {
          movesForPiece(board, selected.r, selected.c, !!chainPiece).forEach(m => {
            destMap.add(`${m.tr}_${m.tc}`);
          });
        }

        let c1 = 0, c2 = 0;
        board.forEach(row => row.forEach(v => {
          if (ownerOf(v) === 1) c1++;
          if (ownerOf(v) === 2) c2++;
        }));

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="ck-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs Bot</button>
              <button id="ck-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Tabletop</button>
            </div>
            ${mode === '2p' && p2 ? `
              <button id="ck-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>
              <button id="ck-tt" class="btn ${store.data.tabletopMode ? 'btn-gold' : 'btn-cream'} btn-sm">🔄 Tabletop 180°</button>
            ` : ''}
            <button id="ck-reset" class="btn btn-secondary btn-sm">New Board</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat ${turn === 2 && mode === '2p' && store.data.tabletopMode ? 'tabletop-flipped' : ''}" style="${turn === 2 && !winner ? 'color:var(--primary);' : ''}">
              ${turn === 2 && !winner ? '▶ ' : ''}${p2Label} (${c2} left)
            </div>
            <div class="hud-stat">
              ${winner ? `🏆 ${winner === 1 ? p1.name : (mode === '2p' && p2 ? p2.name : 'Bot')} Wins!` : (chainPiece ? '⚡ Double Jump Ready!' : 'Tap a piece, then a golden dot!')}
            </div>
            <div class="hud-stat" style="${turn === 1 && !winner ? 'color:var(--primary);' : ''}">
              ${turn === 1 && !winner ? '▶ ' : ''}${p1.avatar} ${p1.name} (${c1} left)
            </div>
          </div>

          ${winner ? `<div style="text-align:center;"><button id="ck-again" class="btn btn-gold">Play Again</button></div>` : ''}

          <div class="checkers-board">
            ${board.map((row, r) => row.map((val, c) => {
              const dark = (r + c) % 2 === 1;
              const isDest = destMap.has(`${r}_${c}`);
              const isSel = selected && selected.r === r && selected.c === c;
              let pieceHtml = '';
              if (val) {
                const own = ownerOf(val);
                const flipP2 = own === 2 && mode === '2p' && store.data.tabletopMode ? 'tabletop-flipped' : '';
                pieceHtml = `<div class="chk-piece p${own} ${isSel ? 'selected' : ''} ${flipP2}">${isKing(val) ? kingIcon : ''}</div>`;
              }
              return `<div class="chk-sq ${dark ? 'dark' : 'light'} ${isDest ? 'legal-dest' : ''}" data-rc="${r}_${c}">${pieceHtml}</div>`;
            }).join('')).join('')}
          </div>
        `;

        container.querySelector('#ck-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; resetGame(); };
        const b2p = container.querySelector('#ck-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; resetGame(); };
        const pickP2 = container.querySelector('#ck-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => resetGame());
        const tt = container.querySelector('#ck-tt');
        if (tt) tt.onclick = () => { window.ArcadeSFX.tap(); store.toggleTabletop(); render(); };
        container.querySelector('#ck-reset').onclick = () => { window.ArcadeSFX.tap(); resetGame(); };
        const ag = container.querySelector('#ck-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); resetGame(); };

        container.querySelectorAll('[data-rc]').forEach(sq => {
          sq.onclick = () => {
            const [r, c] = sq.dataset.rc.split('_').map(Number);
            clickSquare(r, c);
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

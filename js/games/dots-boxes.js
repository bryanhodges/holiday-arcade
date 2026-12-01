/* ==========================================================================
   GAME 13: Gift-Wrap Dots & Boxes (1P Smart Bot & 2P Sibling Duel)
   ========================================================================== */
(function () {
  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['dots-boxes'] = {
    id: 'dots-boxes',
    mount(container, store) {
      let mode = '1p';
      let boxN = 3; // 3x3 = 9 boxes (fast) or 4x4 = 16 boxes
      let hEdges = []; // (boxN+1) x boxN
      let vEdges = []; // boxN x (boxN+1)
      let owners = []; // boxN x boxN (0, 1, 2)
      let turn = 1;
      let done = false;
      let botTimer = null;

      function resetBoard() {
        if (botTimer) clearTimeout(botTimer);
        hEdges = Array.from({ length: boxN + 1 }, () => Array(boxN).fill(0));
        vEdges = Array.from({ length: boxN }, () => Array(boxN + 1).fill(0));
        owners = Array.from({ length: boxN }, () => Array(boxN).fill(0));
        turn = 1;
        done = false;
        render();
      }

      function boxSideCount(r, c) {
        let cnt = 0;
        if (hEdges[r][c]) cnt++;
        if (hEdges[r + 1][c]) cnt++;
        if (vEdges[r][c]) cnt++;
        if (vEdges[r][c + 1]) cnt++;
        return cnt;
      }

      function claimLine(kind, r, c) {
        if (done) return;
        if (kind === 'h') {
          if (hEdges[r][c]) return;
          hEdges[r][c] = turn;
        } else {
          if (vEdges[r][c]) return;
          vEdges[r][c] = turn;
        }

        let claimedAny = false;
        for (let br = 0; br < boxN; br++) {
          for (let bc = 0; bc < boxN; bc++) {
            if (!owners[br][bc] && boxSideCount(br, bc) === 4) {
              owners[br][bc] = turn;
              claimedAny = true;
            }
          }
        }

        let p1Score = 0, p2Score = 0;
        for (let br = 0; br < boxN; br++) {
          for (let bc = 0; bc < boxN; bc++) {
            if (owners[br][bc] === 1) p1Score++;
            else if (owners[br][bc] === 2) p2Score++;
          }
        }

        if (p1Score + p2Score === boxN * boxN) {
          done = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(75);
          const p1 = store.getActiveProfile();
          const p2 = store.getSecondProfile();
          if (mode === '2p' && p2) {
            const winId = p1Score > p2Score ? p1.id : p2Score > p1Score ? p2.id : null;
            store.recordDuelResult(p1.id, p2.id, winId, 'dots-boxes', 135, 45);
          } else {
            store.awardPoints(p1.id, p1Score > p2Score ? 130 : 40, { gameId: 'dots-boxes', won: p1Score > p2Score });
          }
          render();
          return;
        }

        if (claimedAny) {
          window.ArcadeSFX.correct(2);
        } else {
          window.ArcadeSFX.tap();
          turn = turn === 1 ? 2 : 1;
        }
        render();

        if (!done && mode === '1p' && turn === 2) {
          botTimer = setTimeout(botPlay, 400);
        }
      }

      function botPlay() {
        if (done || turn !== 2) return;
        const moves = [];
        for (let r = 0; r <= boxN; r++) {
          for (let c = 0; c < boxN; c++) if (!hEdges[r][c]) moves.push(['h', r, c]);
        }
        for (let r = 0; r < boxN; r++) {
          for (let c = 0; c <= boxN; c++) if (!vEdges[r][c]) moves.push(['v', r, c]);
        }
        if (!moves.length) return;

        // 1. Complete any 3-side box immediately!
        for (const [k, r, c] of moves) {
          if (completesBox(k, r, c)) {
            claimLine(k, r, c);
            return;
          }
        }
        // 2. Prefer safe edges that don't create a 3-side box for opponent
        const safe = moves.filter(([k, r, c]) => !createsThirdSide(k, r, c));
        const pool = safe.length ? safe : moves;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        claimLine(pick[0], pick[1], pick[2]);
      }

      function completesBox(kind, r, c) {
        const adj = kind === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]];
        return adj.some(([br, bc]) => br >= 0 && br < boxN && bc >= 0 && bc < boxN && boxSideCount(br, bc) === 3);
      }

      function createsThirdSide(kind, r, c) {
        const adj = kind === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]];
        return adj.some(([br, bc]) => br >= 0 && br < boxN && bc >= 0 && bc < boxN && boxSideCount(br, bc) === 2);
      }

      function render() {
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const p2Label = mode === '2p' && p2 ? `${p2.avatar} ${p2.name}` : '🤖 Wrapper Bot';

        let s1 = 0, s2 = 0;
        for (let r = 0; r < boxN; r++) {
          for (let c = 0; c < boxN; c++) {
            if (owners[r][c] === 1) s1++;
            else if (owners[r][c] === 2) s2++;
          }
        }

        const step = 76;
        const pad = 28;
        const svgSize = pad * 2 + boxN * step;

        let boxesSvg = '';
        for (let r = 0; r < boxN; r++) {
          for (let c = 0; c < boxN; c++) {
            if (owners[r][c]) {
              const x = pad + c * step + 6;
              const y = pad + r * step + 6;
              const fill = owners[r][c] === 1 ? 'hsla(352, 82%, 55%, 0.22)' : 'hsla(42, 96%, 54%, 0.34)';
              const icon = owners[r][c] === 1 ? p1.avatar : (mode === '2p' && p2 ? p2.avatar : '🤖');
              boxesSvg += `
                <rect x="${x}" y="${y}" width="${step - 12}" height="${step - 12}" rx="12" fill="${fill}" />
                <text x="${pad + c * step + step / 2}" y="${pad + r * step + step / 2 + 8}" text-anchor="middle" font-size="24">${icon}</text>
              `;
            }
          }
        }

        let linesSvg = '';
        for (let r = 0; r <= boxN; r++) {
          for (let c = 0; c < boxN; c++) {
            const x1 = pad + c * step, y1 = pad + r * step;
            const x2 = x1 + step, y2 = y1;
            const val = hEdges[r][c];
            const stroke = val === 1 ? 'var(--p1-token)' : val === 2 ? 'var(--p2-token)' : 'rgba(0,0,0,0.13)';
            linesSvg += `
              <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${val ? 8 : 5}" stroke-linecap="round" />
              ${!val && !done ? `<line class="db-edge" data-k="h" data-r="${r}" data-c="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="28" style="cursor:pointer" />` : ''}
            `;
          }
        }

        for (let r = 0; r < boxN; r++) {
          for (let c = 0; c <= boxN; c++) {
            const x1 = pad + c * step, y1 = pad + r * step;
            const x2 = x1, y2 = y1 + step;
            const val = vEdges[r][c];
            const stroke = val === 1 ? 'var(--p1-token)' : val === 2 ? 'var(--p2-token)' : 'rgba(0,0,0,0.13)';
            linesSvg += `
              <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${val ? 8 : 5}" stroke-linecap="round" />
              ${!val && !done ? `<line class="db-edge" data-k="v" data-r="${r}" data-c="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="28" style="cursor:pointer" />` : ''}
            `;
          }
        }

        let dotsSvg = '';
        for (let r = 0; r <= boxN; r++) {
          for (let c = 0; c <= boxN; c++) {
            dotsSvg += `<circle cx="${pad + c * step}" cy="${pad + r * step}" r="7" fill="var(--ink-strong)" />`;
          }
        }

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="db-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs Bot</button>
              <button id="db-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Duel</button>
            </div>
            <div class="seg-group">
              <button id="db-3" class="seg-btn ${boxN === 3 ? 'active' : ''}">Quick (9 Boxes)</button>
              <button id="db-4" class="seg-btn ${boxN === 4 ? 'active' : ''}">Big (16 Boxes)</button>
            </div>
            ${mode === '2p' && p2 ? `<button id="db-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>` : ''}
            <button id="db-reset" class="btn btn-secondary btn-sm">New Grid</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat" style="${turn === 1 && !done ? 'color:var(--primary);' : ''}">
              ${turn === 1 && !done ? '▶ ' : ''}${p1.avatar} ${p1.name}: <span class="hud-badge">${s1}</span>
            </div>
            <div class="hud-stat" style="font-size:0.86rem;">Close a box = Bonus turn!</div>
            <div class="hud-stat" style="${turn === 2 && !done ? 'color:var(--primary);' : ''}">
              ${turn === 2 && !done ? '▶ ' : ''}${p2Label}: <span class="hud-badge">${s2}</span>
            </div>
          </div>

          ${done ? `
            <div style="text-align:center;">
              <div style="font-weight:900; font-size:1.25rem; margin-bottom:8px;">
                ${s1 > s2 ? `🏆 ${p1.name} Wraps ${s1} Boxes and Wins!` : s2 > s1 ? `🏆 ${mode === '2p' && p2 ? p2.name : 'Wrapper Bot'} Wins (${s2}–${s1})!` : '🤝 Exact Tie!'}
              </div>
              <button id="db-again" class="btn btn-gold">Play Again</button>
            </div>
          ` : ''}

          <div class="dots-board-wrap">
            <svg width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}" style="max-width:100%; height:auto; background:#ffffff; border-radius:22px; box-shadow:0 5px 0 var(--surface-cream-shadow);">
              ${boxesSvg}
              ${linesSvg}
              ${dotsSvg}
            </svg>
          </div>
        `;

        container.querySelector('#db-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; resetBoard(); };
        const b2p = container.querySelector('#db-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; resetBoard(); };
        container.querySelector('#db-3').onclick = () => { window.ArcadeSFX.tap(); boxN = 3; resetBoard(); };
        container.querySelector('#db-4').onclick = () => { window.ArcadeSFX.tap(); boxN = 4; resetBoard(); };
        const pickP2 = container.querySelector('#db-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => resetBoard());
        container.querySelector('#db-reset').onclick = () => { window.ArcadeSFX.tap(); resetBoard(); };
        const ag = container.querySelector('#db-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); resetBoard(); };

        container.querySelectorAll('.db-edge').forEach(line => {
          line.onclick = () => {
            if (mode === '1p' && turn === 2) return;
            claimLine(line.dataset.k, Number(line.dataset.r), Number(line.dataset.c));
          };
        });
      }

      resetBoard();
      return {
        destroy() {
          if (botTimer) clearTimeout(botTimer);
        }
      };
    }
  };
})();

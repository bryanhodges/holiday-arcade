/* ==========================================================================
   GAME 18: Starlight Nonograms (Picross Pixel Art Logic — 5x5 to 8x8!)
   ========================================================================== */
(function () {
  const GRIDS = [
    {
      name: 'Holiday Heart (5×5)',
      icon: '❤️',
      rows: [
        '01010',
        '11111',
        '11111',
        '01110',
        '00100'
      ]
    },
    {
      name: 'Evergreen Pine (5×5)',
      icon: '🌲',
      rows: [
        '00100',
        '01110',
        '11111',
        '00100',
        '01110'
      ]
    },
    {
      name: 'Midnight Crown (5×5)',
      icon: '👑',
      rows: [
        '10101',
        '11111',
        '11111',
        '01110',
        '01110'
      ]
    },
    {
      name: 'Wrapped Gift (6×6)',
      icon: '🎁',
      rows: [
        '010010',
        '111111',
        '101101',
        '111111',
        '101101',
        '111111'
      ]
    },
    {
      name: 'Jolly Snowman (7×7)',
      icon: '⛄',
      rows: [
        '0011100',
        '0011100',
        '0111110',
        '0011100',
        '0110110',
        '1111111',
        '0111110'
      ]
    },
    {
      name: 'Starlight Rocket (7×7)',
      icon: '🚀',
      rows: [
        '0001000',
        '0011100',
        '0010100',
        '0111110',
        '0111110',
        '1101011',
        '1001001'
      ]
    },
    {
      name: 'Sleigh Bell (7×7)',
      icon: '🔔',
      rows: [
        '0011100',
        '0111110',
        '0110110',
        '0111110',
        '1111111',
        '0001000',
        '0011100'
      ]
    },
    {
      name: 'Grand Ice Castle (8×8)',
      icon: '🏰',
      rows: [
        '10100101',
        '11100111',
        '11111111',
        '01111110',
        '01011010',
        '01111110',
        '11100111',
        '11100111'
      ]
    }
  ];

  function runsOf(bits) {
    const out = [];
    let cur = 0;
    for (const b of bits) {
      if (b === 1) cur++;
      else if (cur > 0) { out.push(cur); cur = 0; }
    }
    if (cur > 0) out.push(cur);
    return out.length ? out : [0];
  }

  function arraysEqual(a, b) {
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['nonograms'] = {
    id: 'nonograms',
    mount(container, store) {
      let idx = store.getActiveProfile().ageTier === 'challenger' ? 4 : 0;
      let tool = 'fill'; // 'fill' | 'cross'
      let board = []; // 0 empty, 1 filled, 2 crossed
      let won = false;

      function loadGrid(i) {
        idx = ((i % GRIDS.length) + GRIDS.length) % GRIDS.length;
        const n = GRIDS[idx].rows.length;
        board = Array.from({ length: n }, () => Array(n).fill(0));
        won = false;
        render();
      }

      function isSolved() {
        const g = GRIDS[idx];
        const n = g.rows.length;
        // Accept any board whose row & col run-lengths match every single clue (handles symmetric variations fairly!)
        for (let r = 0; r < n; r++) {
          const targetRuns = runsOf(g.rows[r].split('').map(Number));
          const curRuns = runsOf(board[r].map(v => (v === 1 ? 1 : 0)));
          if (!arraysEqual(targetRuns, curRuns)) return false;
        }
        for (let c = 0; c < n; c++) {
          const targetCol = g.rows.map(row => Number(row[c]));
          const curCol = board.map(row => (row[c] === 1 ? 1 : 0));
          if (!arraysEqual(runsOf(targetCol), runsOf(curCol))) return false;
        }
        return true;
      }

      function tapCell(r, c) {
        if (won) return;
        window.ArcadeSFX.tap();
        if (tool === 'fill') {
          board[r][c] = board[r][c] === 1 ? 0 : 1;
        } else {
          board[r][c] = board[r][c] === 2 ? 0 : 2;
        }

        if (isSolved()) {
          won = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(85);
          const n = GRIDS[idx].rows.length;
          const pts = n >= 8 ? 190 : n >= 7 ? 150 : 105;
          store.awardPoints(store.getActiveProfile().id, pts, { gameId: 'nonograms', won: true });
        }
        render();
      }

      function revealHint() {
        if (won) return;
        const g = GRIDS[idx];
        const n = g.rows.length;
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const want = Number(g.rows[r][c]);
            if (want === 1 && board[r][c] !== 1) {
              board[r][c] = 1;
              window.ArcadeSFX.correct(2);
              if (isSolved()) {
                won = true;
                window.ArcadeSFX.win();
                store.awardPoints(store.getActiveProfile().id, 95, { gameId: 'nonograms', won: true });
              }
              render();
              return;
            }
          }
        }
      }

      function render() {
        const g = GRIDS[idx];
        const n = g.rows.length;
        const rowClues = g.rows.map(r => runsOf(r.split('').map(Number)));
        const colClues = Array.from({ length: n }, (_, c) => runsOf(g.rows.map(r => Number(r[c]))));

        container.innerHTML = `
          <div class="mode-toolbar">
            <button id="nn-prev" class="btn btn-cream btn-sm">◀ Prev</button>
            <span class="hud-badge">Puzzle ${idx + 1}/${GRIDS.length}: ${n}×${n}</span>
            <button id="nn-next" class="btn btn-cream btn-sm">Next ▶</button>
            <div class="seg-group">
              <button id="nn-fill" class="seg-btn ${tool === 'fill' ? 'active' : ''}">🎨 Fill Square</button>
              <button id="nn-cross" class="seg-btn ${tool === 'cross' ? 'active' : ''}">✕ Mark Empty</button>
            </div>
            <button id="nn-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Hint</button>
            <button id="nn-reset" class="btn btn-secondary btn-sm">Clear</button>
          </div>

          <div style="text-align:center; font-weight:800; font-size:0.9rem; color:var(--ink-body);">
            ${won
              ? `🎉 Picture Revealed: ${g.icon} ${g.name}!`
              : 'Numbers tell you the exact lengths of connected filled blocks in that row or column!'}
          </div>

          ${won ? `<div style="text-align:center;"><button id="nn-adv" class="btn btn-gold btn-lg">Next Nonogram ▶</button></div>` : ''}

          <div style="overflow-x:auto;">
            <table class="nono-table">
              <thead>
                <tr>
                  <th></th>
                  ${colClues.map((cl, c) => {
                    const curCol = runsOf(board.map(r => (r[c] === 1 ? 1 : 0)));
                    const ok = arraysEqual(cl, curCol);
                    return `<th class="nono-clue col ${ok ? 'done' : ''}">${cl.join('<br/>')}</th>`;
                  }).join('')}
                </tr>
              </thead>
              <tbody>
                ${board.map((row, r) => {
                  const cl = rowClues[r];
                  const curRow = runsOf(row.map(v => (v === 1 ? 1 : 0)));
                  const ok = arraysEqual(cl, curRow);
                  return `
                    <tr>
                      <th class="nono-clue ${ok ? 'done' : ''}">${cl.join(' ')}</th>
                      ${row.map((v, c) => {
                        const cls = v === 1 ? 'filled' : v === 2 ? 'crossed' : '';
                        return `<td><button class="nono-cell ${cls}" data-rc="${r}_${c}">${v === 2 ? '✕' : ''}</button></td>`;
                      }).join('')}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `;

        container.querySelector('#nn-prev').onclick = () => { window.ArcadeSFX.tap(); loadGrid(idx - 1); };
        container.querySelector('#nn-next').onclick = () => { window.ArcadeSFX.tap(); loadGrid(idx + 1); };
        container.querySelector('#nn-fill').onclick = () => { window.ArcadeSFX.tap(); tool = 'fill'; render(); };
        container.querySelector('#nn-cross').onclick = () => { window.ArcadeSFX.tap(); tool = 'cross'; render(); };
        container.querySelector('#nn-hint').onclick = revealHint;
        container.querySelector('#nn-reset').onclick = () => { window.ArcadeSFX.tap(); loadGrid(idx); };
        const adv = container.querySelector('#nn-adv');
        if (adv) adv.onclick = () => { window.ArcadeSFX.tap(); loadGrid(idx + 1); };

        container.querySelectorAll('.nono-cell').forEach(b => {
          b.onclick = () => {
            const [r, c] = b.dataset.rc.split('_').map(Number);
            tapCell(r, c);
          };
        });
      }

      loadGrid(idx);
      return { destroy() {} };
    }
  };
})();

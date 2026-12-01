/* ==========================================================================
   GAME 20: Holiday Sudoku (4x4 Emoji Icons, 6x6 Challenger, & Full 9x9 + Pencil Notes!)
   ========================================================================== */
(function () {
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Mathematically exact Sudoku generator via canonical pattern + valid band/stack/symbol permutations!
  function generateSudoku(size) {
    // Box dimensions: 4x4 -> 2x2, 6x6 -> 2x3 (2 rows, 3 cols), 9x9 -> 3x3
    const boxR = size === 4 ? 2 : size === 6 ? 2 : 3;
    const boxC = size === 4 ? 2 : size === 6 ? 3 : 3;
    const nBands = size / boxR;
    const nStacks = size / boxC;

    // Canonical base solution: (r * boxC + Math.floor(r / boxR) + c) % size + 1
    const base = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (__, c) => ((r * boxC + Math.floor(r / boxR) + c) % size) + 1)
    );

    // Permute rows within bands and bands themselves
    const rowOrder = [];
    for (const band of shuffle([...Array(nBands).keys()])) {
      for (const rInBand of shuffle([...Array(boxR).keys()])) {
        rowOrder.push(band * boxR + rInBand);
      }
    }

    // Permute cols within stacks and stacks themselves
    const colOrder = [];
    for (const stack of shuffle([...Array(nStacks).keys()])) {
      for (const cInStack of shuffle([...Array(boxC).keys()])) {
        colOrder.push(stack * boxC + cInStack);
      }
    }

    // Permute symbols 1..size
    const symMap = shuffle([...Array(size).keys()].map(x => x + 1));

    const solution = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (__, c) => symMap[base[rowOrder[r]][colOrder[c]] - 1])
    );

    // Remove cells according to size
    const blanks = size === 4 ? 6 : size === 6 ? 15 : 38;
    const puzzle = solution.map(row => [...row]);
    const coords = [];
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) coords.push([r, c]);
    for (const [r, c] of shuffle(coords).slice(0, blanks)) {
      puzzle[r][c] = 0;
    }

    return { solution, puzzle, boxR, boxC };
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['sudoku'] = {
    id: 'sudoku',
    mount(container, store) {
      let size = store.getActiveProfile().ageTier === 'challenger' ? 6 : 4; // 4, 6, 9
      let pencilMode = false;
      let data = null;
      let grid = [];
      let notes = []; // r x c -> Set of candidate numbers
      let sel = null;
      let won = false;

      function startNew() {
        data = generateSudoku(size);
        grid = data.puzzle.map(r => [...r]);
        notes = Array.from({ length: size }, () => Array.from({ length: size }, () => new Set()));
        sel = null;
        won = false;
        render();
      }

      function hasConflict(r, c, val) {
        if (!val) return false;
        for (let k = 0; k < size; k++) {
          if (k !== c && grid[r][k] === val) return true;
          if (k !== r && grid[k][c] === val) return true;
        }
        const br = Math.floor(r / data.boxR) * data.boxR;
        const bc = Math.floor(c / data.boxC) * data.boxC;
        for (let rr = br; rr < br + data.boxR; rr++) {
          for (let cc = bc; cc < bc + data.boxC; cc++) {
            if ((rr !== r || cc !== c) && grid[rr][cc] === val) return true;
          }
        }
        return false;
      }

      function checkSolved() {
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!grid[r][c] || hasConflict(r, c, grid[r][c])) return false;
          }
        }
        return true;
      }

      function enterVal(val) {
        if (won || !sel) return;
        const { r, c } = sel;
        if (data.puzzle[r][c] !== 0) return;

        if (val === 0) {
          window.ArcadeSFX.tap();
          grid[r][c] = 0;
          notes[r][c].clear();
          render();
          return;
        }

        if (pencilMode) {
          window.ArcadeSFX.tap();
          grid[r][c] = 0;
          if (notes[r][c].has(val)) notes[r][c].delete(val);
          else notes[r][c].add(val);
          render();
          return;
        }

        grid[r][c] = val;
        notes[r][c].clear();
        if (hasConflict(r, c, val)) {
          window.ArcadeSFX.wrong();
        } else {
          window.ArcadeSFX.tap();
          if (checkSolved()) {
            won = true;
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(85);
            const pts = size === 9 ? 220 : size === 6 ? 150 : 100;
            store.awardPoints(store.getActiveProfile().id, pts, { gameId: 'sudoku', won: true });
          }
        }
        render();
      }

      function giveHint() {
        if (won) return;
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (grid[r][c] !== data.solution[r][c]) {
              grid[r][c] = data.solution[r][c];
              notes[r][c].clear();
              sel = { r, c };
              window.ArcadeSFX.correct(2);
              if (checkSolved()) {
                won = true;
                window.ArcadeSFX.win();
                store.awardPoints(store.getActiveProfile().id, size === 9 ? 170 : 95, { gameId: 'sudoku', won: true });
              }
              render();
              return;
            }
          }
        }
      }

      function render() {
        const season = store.getSeason();
        const icons4 = season === 'christmas' ? ['', '🎄', '🦌', '⛄', '🔔'] : ['', '🎆', '🚀', '🌟', '👑'];
        const disp = (v) => (size === 4 ? (icons4[v] || '') : (v || ''));

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button data-sz="4" class="seg-btn sdk-sz ${size === 4 ? 'active' : ''}">4×4 Icons</button>
              <button data-sz="6" class="seg-btn sdk-sz ${size === 6 ? 'active' : ''}">6×6 Numbers</button>
              <button data-sz="9" class="seg-btn sdk-sz ${size === 9 ? 'active' : ''}">9×9 Classic</button>
            </div>
            ${size >= 6 ? `
              <button id="sdk-pencil" class="btn ${pencilMode ? 'btn-gold' : 'btn-cream'} btn-sm">✏️ Notes ${pencilMode ? 'ON' : 'OFF'}</button>
            ` : ''}
            <button id="sdk-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Hint</button>
            <button id="sdk-new" class="btn btn-secondary btn-sm">New Sudoku</button>
          </div>

          <div style="text-align:center; font-size:0.88rem; font-weight:800; color:var(--ink-body);">
            ${won
              ? `🏆 SUDOKU MASTER! Every row, column, and ${data.boxR}×${data.boxC} box is complete!`
              : `Fill every row, column, and bold ${data.boxR}×${data.boxC} box without repeating any symbol!`}
          </div>

          ${won ? `<div style="text-align:center;"><button id="sdk-again" class="btn btn-gold btn-lg">Play Another Sudoku ▶</button></div>` : ''}

          <div class="sudoku-grid" style="grid-template-columns: repeat(${size}, 1fr); width:max-content;">
            ${grid.map((row, r) => row.map((v, c) => {
              const given = data.puzzle[r][c] !== 0;
              const isSel = sel && sel.r === r && sel.c === c;
              const bad = !given && v !== 0 && hasConflict(r, c, v);
              const bRight = (c + 1) % data.boxC === 0 && c < size - 1 ? 'border-right:3px solid var(--ink-strong);' : '';
              const bBottom = (r + 1) % data.boxR === 0 && r < size - 1 ? 'border-bottom:3px solid var(--ink-strong);' : '';
              let inner = disp(v);
              if (!v && notes[r][c].size > 0) {
                inner = `<div class="sdk-notes">${Array.from({ length: size }, (_, k) => `<span>${notes[r][c].has(k + 1) ? k + 1 : ''}</span>`).join('')}</div>`;
              }
              return `<button class="sdk-cell ${given ? 'given' : ''} ${isSel ? 'selected' : ''} ${bad ? 'conflict' : ''}" data-rc="${r}_${c}" style="${bRight}${bBottom}">${inner}</button>`;
            }).join('')).join('')}
          </div>

          ${!won ? `
            <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:6px;">
              ${Array.from({ length: size }, (_, i) => i + 1).map(v => `
                <button class="btn btn-primary sdk-num" data-v="${v}" style="min-width:48px; font-size:1.2rem;">${disp(v)}</button>
              `).join('')}
              <button class="btn btn-cream sdk-num" data-v="0">⌫ Clear</button>
            </div>
          ` : ''}
        `;

        container.querySelectorAll('.sdk-sz').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); size = Number(b.dataset.sz); pencilMode = false; startNew(); };
        });
        const pen = container.querySelector('#sdk-pencil');
        if (pen) pen.onclick = () => { window.ArcadeSFX.tap(); pencilMode = !pencilMode; render(); };
        container.querySelector('#sdk-hint').onclick = giveHint;
        container.querySelector('#sdk-new').onclick = () => { window.ArcadeSFX.tap(); startNew(); };
        const ag = container.querySelector('#sdk-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); startNew(); };

        container.querySelectorAll('.sdk-cell').forEach(b => {
          b.onclick = () => {
            const [r, c] = b.dataset.rc.split('_').map(Number);
            if (data.puzzle[r][c] !== 0) return;
            window.ArcadeSFX.tap();
            sel = { r, c };
            render();
          };
        });

        container.querySelectorAll('.sdk-num').forEach(b => {
          b.onclick = () => enterVal(Number(b.dataset.v));
        });
      }

      startNew();
      return { destroy() {} };
    }
  };
})();

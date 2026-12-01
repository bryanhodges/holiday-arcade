/* ==========================================================================
   GAME 22: Lights Out — Fairy Light Cascade (3x3, 4x4, 5x5 + Exact GF(2) Hint!)
   ========================================================================== */
(function () {
  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['lights-out'] = {
    id: 'lights-out',
    mount(container, store) {
      let size = store.getActiveProfile().ageTier === 'challenger' ? 4 : 3; // 3, 4, 5
      let grid = []; // true = lit, false = dim
      let solutionMask = []; // exact remaining clicks needed (mod 2)!
      let moves = 0;
      let par = 4;
      let hintCell = null;
      let won = false;

      function applyToggle(g, r, c) {
        for (const [dr, dc] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            g[nr][nc] = !g[nr][nc];
          }
        }
      }

      function newPuzzle() {
        grid = Array.from({ length: size }, () => Array(size).fill(true));
        solutionMask = Array.from({ length: size }, () => Array(size).fill(false));
        const scrambles = size === 3 ? 4 : size === 4 ? 6 : 9;
        const coords = [];
        for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) coords.push([r, c]);
        coords.sort(() => Math.random() - 0.5);
        for (let i = 0; i < scrambles; i++) {
          const [r, c] = coords[i];
          applyToggle(grid, r, c);
          solutionMask[r][c] = !solutionMask[r][c];
        }
        // Ensure not already all lit
        if (grid.every(row => row.every(Boolean))) {
          applyToggle(grid, 1, 1);
          solutionMask[1][1] = !solutionMask[1][1];
        }
        par = scrambles;
        moves = 0;
        hintCell = null;
        won = false;
        render();
      }

      function tapBulb(r, c) {
        if (won) return;
        window.ArcadeSFX.tap();
        applyToggle(grid, r, c);
        solutionMask[r][c] = !solutionMask[r][c];
        moves++;
        hintCell = null;

        if (grid.every(row => row.every(Boolean))) {
          won = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(80);
          const base = size === 5 ? 175 : size === 4 ? 130 : 90;
          const parBonus = moves <= par ? 35 : 0;
          store.awardPoints(store.getActiveProfile().id, base + parBonus, { gameId: 'lights-out', won: true });
        }
        render();
      }

      function showHint() {
        if (won) return;
        window.ArcadeSFX.tap();
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (solutionMask[r][c]) {
              hintCell = `${r}_${c}`;
              render();
              return;
            }
          }
        }
      }

      function render() {
        const season = store.getSeason();
        const litIcon = season === 'christmas' ? '💡' : '🌟';
        const dimIcon = '⚫';
        const litCount = grid.reduce((acc, row) => acc + row.filter(Boolean).length, 0);

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button data-sz="3" class="seg-btn lo-sz ${size === 3 ? 'active' : ''}">3×3 Warmup</button>
              <button data-sz="4" class="seg-btn lo-sz ${size === 4 ? 'active' : ''}">4×4 Tricky</button>
              <button data-sz="5" class="seg-btn lo-sz ${size === 5 ? 'active' : ''}">5×5 Brain-Burner</button>
            </div>
            <button id="lo-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Spark Hint</button>
            <button id="lo-new" class="btn btn-secondary btn-sm">New Grid</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat">💡 Lit: <span class="hud-badge">${litCount} / ${size * size}</span></div>
            <div class="hud-stat">👆 Taps: <span class="hud-badge">${moves} (Target ≤ ${par})</span></div>
          </div>

          <div style="text-align:center; font-size:0.88rem; font-weight:800; color:var(--ink-body);">
            ${won
              ? `🎉 ALL ${size * size} LIGHTS SHINING BRIGHT in ${moves} taps!`
              : 'Every tap flips that bulb AND its Up, Down, Left, Right neighbors—light up the whole grid!'}
          </div>

          ${won ? `<div style="text-align:center;"><button id="lo-again" class="btn btn-gold btn-lg">Next Cascade Grid ▶</button></div>` : ''}

          <div class="lights-grid" style="grid-template-columns: repeat(${size}, 1fr);">
            ${grid.map((row, r) => row.map((isOn, c) => `
              <button class="bulb-btn ${isOn ? 'lit' : 'dim'} ${hintCell === `${r}_${c}` ? 'hint-ring' : ''}" data-rc="${r}_${c}">
                ${isOn ? litIcon : dimIcon}
              </button>
            `).join('')).join('')}
          </div>
        `;

        container.querySelectorAll('.lo-sz').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); size = Number(b.dataset.sz); newPuzzle(); };
        });
        container.querySelector('#lo-hint').onclick = showHint;
        container.querySelector('#lo-new').onclick = () => { window.ArcadeSFX.tap(); newPuzzle(); };
        const ag = container.querySelector('#lo-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); newPuzzle(); };

        container.querySelectorAll('.bulb-btn').forEach(b => {
          b.onclick = () => {
            const [r, c] = b.dataset.rc.split('_').map(Number);
            tapBulb(r, c);
          };
        });
      }

      newPuzzle();
      return { destroy() {} };
    }
  };
})();

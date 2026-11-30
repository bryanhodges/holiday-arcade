/* ==========================================================================
   GAME 4: Workshop Number Alchemy (Complex Puzzle — Make Target 12 / 15 / 24!)
   ========================================================================== */
(function () {
  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['number-alchemy'] = {
    id: 'number-alchemy',
    mount(container, store) {
      let tier = store.getActiveProfile().ageTier;
      let puzzleIdx = 0;
      let tiles = [];
      let history = [];
      let selectedIdx = null;
      let selectedOp = null;
      let usedHint = false;
      let solved = false;
      let statusMsg = 'Tap a number tile, pick an operation (+ − × ÷), then tap a second tile to combine them!';

      function getPool() {
        return window.ArcadeContent.ALCHEMY_PUZZLES.filter(p => p.tier === tier);
      }

      function loadPuzzle(idx) {
        const pool = getPool();
        puzzleIdx = ((idx % pool.length) + pool.length) % pool.length;
        const puz = pool[puzzleIdx];
        tiles = puz.nums.map((v, i) => ({ id: i + '_' + v, val: v }));
        history = [];
        selectedIdx = null;
        selectedOp = null;
        usedHint = false;
        solved = false;
        statusMsg = `Combine all 4 tiles so the final tile equals ${puz.target}!`;
        render();
      }

      function tapTile(i) {
        if (solved) return;
        if (selectedIdx === null) {
          window.ArcadeSFX.tap();
          selectedIdx = i;
          render();
          return;
        }
        if (selectedIdx === i) {
          window.ArcadeSFX.tap();
          selectedIdx = null;
          selectedOp = null;
          render();
          return;
        }
        if (!selectedOp) {
          window.ArcadeSFX.tap();
          selectedIdx = i;
          render();
          return;
        }

        // Combine tiles[selectedIdx] (op) tiles[i]
        const a = tiles[selectedIdx].val;
        const b = tiles[i].val;
        let res = null;
        if (selectedOp === '+') res = a + b;
        else if (selectedOp === '-') {
          if (a - b < 0) {
            window.ArcadeSFX.wrong();
            statusMsg = `Oops! ${a} − ${b} goes below zero—try ${b} − ${a} instead!`;
            selectedIdx = null;
            selectedOp = null;
            render();
            return;
          }
          res = a - b;
        } else if (selectedOp === '×') res = a * b;
        else if (selectedOp === '÷') {
          if (b === 0 || a % b !== 0) {
            window.ArcadeSFX.wrong();
            statusMsg = `Whole numbers only! ${a} ÷ ${b} doesn't divide evenly.`;
            selectedIdx = null;
            selectedOp = null;
            render();
            return;
          }
          res = a / b;
        }

        history.push(tiles.map(t => Object.assign({}, t)));
        const nextTiles = [];
        tiles.forEach((t, idx) => {
          if (idx === selectedIdx) return;
          if (idx === i) {
            nextTiles.push({ id: Date.now() + '_' + idx, val: res });
          } else {
            nextTiles.push(t);
          }
        });
        tiles = nextTiles;
        selectedIdx = null;
        selectedOp = null;

        const puz = getPool()[puzzleIdx];
        if (tiles.length === 1) {
          if (tiles[0].val === puz.target) {
            solved = true;
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(75);
            const pts = usedHint ? 60 : (tier === 'challenger' ? 115 : 95);
            store.awardPoints(store.getActiveProfile().id, pts, { gameId: 'number-alchemy', won: true });
            statusMsg = `🎉 Genius! You forged ${puz.target}!`;
          } else {
            window.ArcadeSFX.wrong();
            statusMsg = `Almost! You made ${tiles[0].val}, but the target is ${puz.target}. Tap Undo or Reset!`;
          }
        } else {
          window.ArcadeSFX.correct(4 - tiles.length);
          statusMsg = `Nice! ${a} and ${b} merged into ${res}. Keep going!`;
        }
        render();
      }

      function render() {
        const pool = getPool();
        const puz = pool[puzzleIdx];

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="na-exp" class="seg-btn ${tier === 'explorer' ? 'active' : ''}">Explorer (7–8)</button>
              <button id="na-cha" class="seg-btn ${tier === 'challenger' ? 'active' : ''}">Challenger 24 (9–11)</button>
            </div>
            <span class="hud-badge">Puzzle ${puzzleIdx + 1} / ${pool.length}</span>
            <button id="na-prev" class="btn btn-cream btn-sm">◀ Prev</button>
            <button id="na-next" class="btn btn-cream btn-sm">Next ▶</button>
          </div>

          <div class="alchemy-stage">
            <div class="target-medallion">
              <div class="lbl">Target Number</div>
              <div class="val">${puz.target}</div>
            </div>

            <div class="hud-strip" style="justify-content:center; max-width:600px; width:100%; text-align:center;">
              <div class="hud-stat">${statusMsg}</div>
            </div>

            <div class="alchemy-tiles">
              ${tiles.map((t, idx) => `
                <button class="num-card-tile ${selectedIdx === idx ? 'selected' : ''}" data-idx="${idx}">${t.val}</button>
              `).join('')}
            </div>

            <div class="ops-row">
              ${['+', '-', '×', '÷'].map(op => `
                <button class="op-btn ${selectedOp === op ? 'selected' : ''}" data-op="${op}" ${solved ? 'disabled' : ''}>${op === '-' ? '−' : op}</button>
              `).join('')}
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
              <button id="na-undo" class="btn btn-cream btn-sm" ${history.length === 0 || solved ? 'disabled' : ''}>↩️ Undo Step</button>
              <button id="na-reset" class="btn btn-secondary btn-sm" ${solved ? 'disabled' : ''}>🔄 Reset 4 Tiles</button>
              <button id="na-hint" class="btn btn-cream btn-sm" ${solved ? 'disabled' : ''}>💡 Hint</button>
              ${solved ? `<button id="na-advance" class="btn btn-gold btn-lg">Next Alchemy Puzzle ▶</button>` : ''}
            </div>
          </div>
        `;

        container.querySelector('#na-exp').onclick = () => { window.ArcadeSFX.tap(); tier = 'explorer'; loadPuzzle(0); };
        container.querySelector('#na-cha').onclick = () => { window.ArcadeSFX.tap(); tier = 'challenger'; loadPuzzle(0); };
        container.querySelector('#na-prev').onclick = () => { window.ArcadeSFX.tap(); loadPuzzle(puzzleIdx - 1); };
        container.querySelector('#na-next').onclick = () => { window.ArcadeSFX.tap(); loadPuzzle(puzzleIdx + 1); };

        container.querySelectorAll('.num-card-tile').forEach(b => {
          b.onclick = () => tapTile(Number(b.dataset.idx));
        });
        container.querySelectorAll('.op-btn').forEach(b => {
          b.onclick = () => {
            if (selectedIdx === null) {
              statusMsg = 'First tap a number tile, then choose an operation!';
              render();
              return;
            }
            window.ArcadeSFX.tap();
            selectedOp = b.dataset.op;
            render();
          };
        });

        container.querySelector('#na-undo').onclick = () => {
          if (!history.length) return;
          window.ArcadeSFX.tap();
          tiles = history.pop();
          selectedIdx = null;
          selectedOp = null;
          render();
        };
        container.querySelector('#na-reset').onclick = () => {
          window.ArcadeSFX.tap();
          loadPuzzle(puzzleIdx);
        };
        container.querySelector('#na-hint').onclick = () => {
          window.ArcadeSFX.tap();
          usedHint = true;
          statusMsg = `💡 Workshop Hint: ${puz.hint}`;
          render();
        };
        const adv = container.querySelector('#na-advance');
        if (adv) adv.onclick = () => { window.ArcadeSFX.tap(); loadPuzzle(puzzleIdx + 1); };
      }

      loadPuzzle(Math.floor(Math.random() * getPool().length));
      return { destroy() {} };
    }
  };
})();

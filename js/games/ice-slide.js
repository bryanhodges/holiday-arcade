/* ==========================================================================
   GAME 9: Penguin / Star Skater Ice Maze (Complex Spatial Logic — 12 Levels!)
   ========================================================================== */
(function () {
  const DIRS = {
    U: [-1, 0, '⬆️ UP'],
    D: [1, 0, '⬇️ DOWN'],
    L: [0, -1, '⬅️ LEFT'],
    R: [0, 1, '➡️ RIGHT']
  };

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['ice-slide'] = {
    id: 'ice-slide',
    mount(container, store) {
      const levels = window.ArcadeContent.ICE_LEVELS;
      let lvlIdx = store.getActiveProfile().ageTier === 'challenger' ? 3 : 0;
      let pos = { r: 0, c: 0 };
      let goal = { r: 0, c: 0 };
      let stars = [];
      let collected = new Set();
      let history = [];
      let moves = 0;
      let won = false;
      let hintText = '';
      let clearedSet = new Set();

      function parseLevel(idx) {
        lvlIdx = ((idx % levels.length) + levels.length) % levels.length;
        const lv = levels[lvlIdx];
        stars = [];
        for (let r = 0; r < lv.rows.length; r++) {
          for (let c = 0; c < lv.rows[r].length; c++) {
            const ch = lv.rows[r][c];
            if (ch === 'S') pos = { r, c };
            else if (ch === 'G') goal = { r, c };
            else if (ch === '*') stars.push({ r, c, key: `${r}_${c}` });
          }
        }
        collected = new Set();
        history = [];
        moves = 0;
        won = false;
        hintText = 'Swipe on the ice or tap the arrows! You slide until hitting a snowbank!';
        render();
      }

      function simulateSlide(rows, r, c, dr, dc, starKeysSet) {
        const H = rows.length, W = rows[0].length;
        const nextSet = new Set(starKeysSet);
        while (true) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= H || nc < 0 || nc >= W || rows[nr][nc] === '#') {
            return { r, c, set: nextSet };
          }
          r = nr;
          c = nc;
          const k = `${r}_${c}`;
          if (stars.some(s => s.key === k)) nextSet.add(k);
        }
      }

      function moveDir(dirKey) {
        if (won || !DIRS[dirKey]) return;
        const [dr, dc] = DIRS[dirKey];
        const lv = levels[lvlIdx];
        const sim = simulateSlide(lv.rows, pos.r, pos.c, dr, dc, collected);
        if (sim.r === pos.r && sim.c === pos.c) {
          window.ArcadeSFX.wrong();
          return;
        }
        history.push({ r: pos.r, c: pos.c, collected: new Set(collected), moves });
        const gainedStar = sim.set.size > collected.size;
        pos = { r: sim.r, c: sim.c };
        collected = sim.set;
        moves++;
        hintText = '';

        if (pos.r === goal.r && pos.c === goal.c && collected.size === stars.length) {
          won = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(75);
          if (!clearedSet.has(lvlIdx)) {
            clearedSet.add(lvlIdx);
            const parBonus = moves <= lv.par ? 45 : moves <= lv.par + 2 ? 20 : 0;
            const pts = 70 + lvlIdx * 6 + parBonus;
            store.awardPoints(store.getActiveProfile().id, pts, {
              gameId: 'ice-slide',
              won: true,
              isIceClear: true
            });
          }
        } else if (pos.r === goal.r && pos.c === goal.c && collected.size < stars.length) {
          window.ArcadeSFX.tap();
          hintText = `Collect all ${stars.length} Golden Stars ⭐ before stopping on the Goal Portal!`;
        } else if (gainedStar) {
          window.ArcadeSFX.correct(collected.size + 1);
        } else {
          window.ArcadeSFX.flip();
        }
        render();
      }

      // Live BFS solver from current state so Hint works anytime!
      function computeLiveHint() {
        const lv = levels[lvlIdx];
        const encodeSet = (s) => stars.map(st => (s.has(st.key) ? '1' : '0')).join('');
        const targetMask = '1'.repeat(stars.length);
        const startKey = `${pos.r},${pos.c},${encodeSet(collected)}`;
        const queue = [{ r: pos.r, c: pos.c, set: new Set(collected), firstDir: null }];
        const seen = new Set([startKey]);

        while (queue.length > 0) {
          const cur = queue.shift();
          if (cur.r === goal.r && cur.c === goal.c && encodeSet(cur.set) === targetMask) {
            return cur.firstDir;
          }
          for (const dKey of ['U', 'D', 'L', 'R']) {
            const [dr, dc] = DIRS[dKey];
            const nxt = simulateSlide(lv.rows, cur.r, cur.c, dr, dc, cur.set);
            const k = `${nxt.r},${nxt.c},${encodeSet(nxt.set)}`;
            if (!seen.has(k)) {
              seen.add(k);
              queue.push({ r: nxt.r, c: nxt.c, set: nxt.set, firstDir: cur.firstDir || dKey });
            }
          }
        }
        return null;
      }

      function onKeyDown(e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        const map = { ArrowUp: 'U', w: 'U', W: 'U', ArrowDown: 'D', s: 'D', S: 'D', ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R' };
        if (map[e.key]) {
          e.preventDefault();
          moveDir(map[e.key]);
        }
      }
      window.addEventListener('keydown', onKeyDown);

      function render() {
        const lv = levels[lvlIdx];
        const season = store.getSeason();
        const skater = season === 'christmas' ? '🐧' : '⛸️';
        const goalIcon = season === 'christmas' ? '🎄' : '🎆';
        const cols = lv.rows[0].length;

        container.innerHTML = `
          <div class="mode-toolbar">
            <button id="ice-prev" class="btn btn-cream btn-sm">◀ Prev Rink</button>
            <span class="hud-badge">Rink ${lvlIdx + 1}/${levels.length}: ${lv.name} (Par ${lv.par})</span>
            <button id="ice-next" class="btn btn-cream btn-sm">Next Rink ▶</button>
            <button id="ice-undo" class="btn btn-cream btn-sm" ${!history.length || won ? 'disabled' : ''}>↩️ Undo</button>
            <button id="ice-reset" class="btn btn-secondary btn-sm">🔄 Restart</button>
          </div>

          <div class="hud-strip">
            <div class="hud-stat">⭐ Stars: <span class="hud-badge">${collected.size} / ${stars.length}</span></div>
            <div class="hud-stat">⛸️ Slides: <span class="hud-badge">${moves} (Par ${lv.par})</span></div>
            <button id="ice-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Next Slide Hint</button>
          </div>

          ${hintText ? `<div style="text-align:center; font-weight:800; font-size:0.92rem; color:var(--ink-body);">${hintText}</div>` : ''}

          <div class="ice-layout">
            <div id="ice-touch-grid" class="ice-grid" style="grid-template-columns: repeat(${cols}, 1fr);">
              ${lv.rows.map((rowStr, r) => rowStr.split('').map((ch, c) => {
                const isWall = ch === '#';
                const isGoal = r === goal.r && c === goal.c;
                const isPlayer = r === pos.r && c === pos.c;
                const hasStar = stars.some(s => s.r === r && s.c === c && !collected.has(s.key));
                let inner = '';
                if (isPlayer) inner = skater;
                else if (hasStar) inner = '⭐';
                else if (isGoal) inner = goalIcon;
                else if (isWall) inner = '🧊';
                return `<div class="maze-cell ${isWall ? 'wall' : ''} ${isGoal ? 'goal' : ''}">${inner}</div>`;
              }).join('')).join('')}
            </div>

            <div class="dpad-box">
              ${won ? `
                <div style="text-align:center;">
                  <div style="font-size:2.2rem;">${moves <= lv.par ? '🌟🌟🌟' : '🌟🌟'}</div>
                  <div style="font-weight:900; margin:6px 0 10px;">Cleared in ${moves} slides!</div>
                  <button id="ice-adv" class="btn btn-gold">Next Ice Rink ▶</button>
                </div>
              ` : `
                <div style="font-weight:900; font-size:0.86rem;">Slide Controls</div>
                <div class="dpad-grid">
                  <div></div>
                  <button class="btn btn-primary dpad-btn" data-dir="U" aria-label="Slide Up">▲</button>
                  <div></div>
                  <button class="btn btn-primary dpad-btn" data-dir="L" aria-label="Slide Left">◀</button>
                  <button class="btn btn-primary dpad-btn" data-dir="D" aria-label="Slide Down">▼</button>
                  <button class="btn btn-primary dpad-btn" data-dir="R" aria-label="Slide Right">▶</button>
                </div>
                <div style="font-size:0.76rem; text-align:center; color:var(--ink-muted);">Tip: You can also swipe directly across the ice!</div>
              `}
            </div>
          </div>
        `;

        container.querySelector('#ice-prev').onclick = () => { window.ArcadeSFX.tap(); parseLevel(lvlIdx - 1); };
        container.querySelector('#ice-next').onclick = () => { window.ArcadeSFX.tap(); parseLevel(lvlIdx + 1); };
        container.querySelector('#ice-reset').onclick = () => { window.ArcadeSFX.tap(); parseLevel(lvlIdx); };
        container.querySelector('#ice-undo').onclick = () => {
          if (!history.length) return;
          window.ArcadeSFX.tap();
          const prev = history.pop();
          pos = { r: prev.r, c: prev.c };
          collected = prev.collected;
          moves = prev.moves;
          render();
        };
        container.querySelector('#ice-hint').onclick = () => {
          window.ArcadeSFX.tap();
          const best = computeLiveHint();
          hintText = best ? `💡 Smart Skater Hint: Try sliding ${DIRS[best][2]} next!` : 'Tap Restart to reset from the start!';
          render();
        };
        const adv = container.querySelector('#ice-adv');
        if (adv) adv.onclick = () => { window.ArcadeSFX.tap(); parseLevel(lvlIdx + 1); };

        container.querySelectorAll('.dpad-btn').forEach(b => {
          b.onclick = () => moveDir(b.dataset.dir);
        });

        // Touch swipe support on the ice grid for iPad!
        const gridEl = container.querySelector('#ice-touch-grid');
        let sx = 0, sy = 0;
        gridEl.addEventListener('touchstart', (ev) => {
          if (!ev.touches.length) return;
          sx = ev.touches[0].clientX;
          sy = ev.touches[0].clientY;
        }, { passive: true });
        gridEl.addEventListener('touchend', (ev) => {
          if (!ev.changedTouches.length) return;
          const dx = ev.changedTouches[0].clientX - sx;
          const dy = ev.changedTouches[0].clientY - sy;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) moveDir(dx > 0 ? 'R' : 'L');
          else moveDir(dy > 0 ? 'D' : 'U');
        }, { passive: true });
      }

      parseLevel(lvlIdx);
      return {
        destroy() {
          window.removeEventListener('keydown', onKeyDown);
        }
      };
    }
  };
})();

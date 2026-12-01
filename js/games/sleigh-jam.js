/* ==========================================================================
   GAME 16: Sleigh Jam (Rush Hour 6x6 Sliding Block Puzzle — 10 Verified Jams!)
   ========================================================================== */
(function () {
  // Format per car: [id, len, dir ('H'|'V'), fixedCoord, startVarCoord, color]
  const LEVELS = [
    {
      name: 'Snowplow Lane',
      par: 5,
      cars: [['X',2,'H',2,1,'#e53935'],['A',3,'V',4,2,'#1e88e5'],['B',2,'V',3,0,'#43a047'],['C',2,'H',5,4,'#fb8c00'],['D',2,'V',4,0,'#00acc1'],['E',2,'V',5,1,'#8d6e63'],['F',2,'H',4,1,'#f4511e'],['G',2,'H',1,0,'#00897b'],['H',3,'H',3,0,'#7cb342'],['I',2,'V',3,2,'#ffb300']]
    },
    {
      name: 'Elf Cart Crossing',
      par: 6,
      cars: [['X',2,'H',2,0,'#e53935'],['A',3,'V',2,0,'#1e88e5'],['B',2,'H',5,2,'#43a047'],['C',2,'H',4,1,'#fb8c00'],['D',3,'H',4,3,'#00acc1'],['E',2,'H',3,1,'#8d6e63'],['F',2,'H',5,4,'#f4511e'],['G',2,'V',5,1,'#00897b']]
    },
    {
      name: 'Candy Cane Bottleneck',
      par: 7,
      cars: [['X',2,'H',2,0,'#e53935'],['A',2,'V',4,4,'#1e88e5'],['B',2,'H',1,1,'#43a047'],['C',3,'H',1,3,'#fb8c00'],['D',3,'H',5,0,'#00acc1'],['E',2,'H',4,0,'#8d6e63'],['F',2,'H',3,3,'#f4511e'],['G',3,'V',2,2,'#00897b']]
    },
    {
      name: 'Toy Truck Tangle',
      par: 8,
      cars: [['X',2,'H',2,1,'#e53935'],['A',3,'V',1,3,'#1e88e5'],['B',2,'H',1,4,'#43a047'],['C',2,'V',4,3,'#fb8c00'],['D',3,'V',0,0,'#00acc1'],['E',2,'H',4,2,'#8d6e63'],['F',2,'V',3,0,'#f4511e'],['G',2,'H',0,1,'#00897b'],['H',2,'V',3,2,'#7cb342']]
    },
    {
      name: 'Loading Dock Gridlock',
      par: 9,
      cars: [['X',2,'H',2,1,'#e53935'],['A',2,'H',3,4,'#1e88e5'],['B',2,'H',5,3,'#43a047'],['C',2,'V',2,0,'#fb8c00'],['D',2,'H',3,2,'#00acc1'],['E',2,'H',5,0,'#8d6e63'],['F',2,'H',0,4,'#f4511e'],['G',3,'V',3,0,'#00897b'],['H',2,'V',5,4,'#7cb342']]
    },
    {
      name: 'Reindeer Barn Rush',
      par: 10,
      cars: [['X',2,'H',2,1,'#e53935'],['A',2,'V',1,4,'#1e88e5'],['B',2,'V',5,4,'#43a047'],['C',2,'V',3,1,'#fb8c00'],['D',2,'H',3,4,'#00acc1'],['E',2,'V',4,4,'#8d6e63'],['F',2,'H',4,2,'#f4511e'],['G',3,'H',0,2,'#00897b'],['H',2,'V',1,0,'#7cb342']]
    },
    {
      name: 'Tinsel Courtyard',
      par: 11,
      cars: [['X',2,'H',2,1,'#e53935'],['A',2,'H',1,4,'#1e88e5'],['B',2,'H',5,4,'#43a047'],['C',2,'V',4,3,'#fb8c00'],['D',2,'H',5,2,'#00acc1'],['E',2,'V',1,3,'#8d6e63'],['F',2,'V',0,1,'#f4511e'],['G',3,'V',3,0,'#00897b'],['H',2,'H',3,2,'#7cb342']]
    },
    {
      name: 'Blizzard Express Jam',
      par: 13,
      cars: [['X',2,'H',2,0,'#e53935'],['A',2,'H',5,4,'#1e88e5'],['B',2,'H',0,2,'#43a047'],['C',2,'V',1,0,'#fb8c00'],['D',2,'H',5,1,'#00acc1'],['E',2,'V',5,2,'#8d6e63'],['F',2,'V',2,1,'#f4511e'],['G',3,'H',4,1,'#00897b'],['H',2,'V',5,0,'#7cb342'],['I',2,'V',4,0,'#ffb300'],['J',2,'V',4,2,'#546e7a']]
    },
    {
      name: 'Midnight Plaza Lockup',
      par: 14,
      cars: [['X',2,'H',2,0,'#e53935'],['A',2,'V',5,2,'#1e88e5'],['B',3,'H',4,3,'#43a047'],['C',2,'V',3,2,'#fb8c00'],['D',2,'V',4,2,'#00acc1'],['E',3,'H',1,2,'#8d6e63'],['F',2,'H',5,4,'#f4511e'],['G',2,'V',2,2,'#00897b'],['H',3,'H',5,0,'#7cb342'],['I',2,'V',0,3,'#ffb300'],['J',2,'H',4,1,'#546e7a']]
    },
    {
      name: 'Grandmaster North Pole Jam!',
      par: 20,
      cars: [['X',2,'H',2,0,'#e53935'],['A',2,'H',5,4,'#1e88e5'],['B',2,'V',1,0,'#43a047'],['C',2,'V',2,2,'#fb8c00'],['D',3,'H',4,1,'#00acc1'],['E',2,'H',1,3,'#8d6e63'],['F',2,'V',5,1,'#f4511e'],['G',2,'H',0,3,'#00897b'],['H',2,'V',2,0,'#7cb342'],['I',2,'V',4,3,'#ffb300'],['J',2,'H',3,0,'#546e63'],['K',2,'V',5,3,'#1e88e5']]
    }
  ];

  function buildGrid(meta, coords) {
    const g = Array.from({ length: 6 }, () => Array(6).fill(-1));
    meta.forEach((m, idx) => {
      const v = coords[idx];
      for (let k = 0; k < m.len; k++) {
        const r = m.dir === 'H' ? m.fixed : v + k;
        const c = m.dir === 'H' ? v + k : m.fixed;
        g[r][c] = idx;
      }
    });
    return g;
  }

  function findNextBestSlide(meta, startCoords) {
    const startKey = startCoords.join(',');
    const queue = [{ coords: startCoords, firstMove: null }];
    const seen = new Set([startKey]);

    while (queue.length && seen.size < 3500) {
      const cur = queue.shift();
      if (cur.coords[0] === 4) return cur.firstMove;
      const g = buildGrid(meta, cur.coords);

      for (let idx = 0; idx < meta.length; idx++) {
        const m = meta[idx];
        const v = cur.coords[idx];

        let s = 1;
        while (v - s >= 0) {
          const r = m.dir === 'H' ? m.fixed : v - s;
          const c = m.dir === 'H' ? v - s : m.fixed;
          if (g[r][c] !== -1) break;
          const nxt = [...cur.coords];
          nxt[idx] = v - s;
          const k = nxt.join(',');
          if (!seen.has(k)) {
            seen.add(k);
            queue.push({ coords: nxt, firstMove: cur.firstMove || { idx, to: v - s, delta: -s } });
          }
          s++;
        }

        s = 1;
        while (v + m.len - 1 + s < 6) {
          const r = m.dir === 'H' ? m.fixed : v + m.len - 1 + s;
          const c = m.dir === 'H' ? v + m.len - 1 + s : m.fixed;
          if (g[r][c] !== -1) break;
          const nxt = [...cur.coords];
          nxt[idx] = v + s;
          const k = nxt.join(',');
          if (!seen.has(k)) {
            seen.add(k);
            queue.push({ coords: nxt, firstMove: cur.firstMove || { idx, to: v + s, delta: s } });
          }
          s++;
        }
      }
    }
    return null;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['sleigh-jam'] = {
    id: 'sleigh-jam',
    mount(container, store) {
      let lvlIdx = store.getActiveProfile().ageTier === 'challenger' ? 4 : 0;
      let meta = [];
      let coords = [];
      let history = [];
      let selIdx = 0;
      let moves = 0;
      let won = false;
      let hintMsg = '';

      function loadLevel(i) {
        lvlIdx = ((i % LEVELS.length) + LEVELS.length) % LEVELS.length;
        const lv = LEVELS[lvlIdx];
        meta = lv.cars.map(([id, len, dir, fixed, startV, color]) => ({ id, len, dir, fixed, color }));
        coords = lv.cars.map(c => c[4]);
        history = [];
        selIdx = 0;
        moves = 0;
        won = false;
        hintMsg = 'Tap or swipe any vehicle along its lane to clear the EXIT path on Row 3!';
        render();
      }

      function canSlideTo(idx, targetVar) {
        const m = meta[idx];
        if (targetVar < 0 || targetVar + m.len > 6) return false;
        const curV = coords[idx];
        if (targetVar === curV) return false;
        const g = buildGrid(meta, coords);
        const step = targetVar > curV ? 1 : -1;
        for (let v = curV + step; step > 0 ? v <= targetVar : v >= targetVar; v += step) {
          const checkPos = step > 0 ? v + m.len - 1 : v;
          const r = m.dir === 'H' ? m.fixed : checkPos;
          const c = m.dir === 'H' ? checkPos : m.fixed;
          if (g[r][c] !== -1 && g[r][c] !== idx) return false;
        }
        return true;
      }

      function slideCar(idx, targetVar) {
        if (won || !canSlideTo(idx, targetVar)) {
          if (!won) window.ArcadeSFX.wrong();
          return;
        }
        history.push([...coords]);
        coords[idx] = targetVar;
        selIdx = idx;
        moves++;
        hintMsg = '';
        window.ArcadeSFX.flip();

        if (coords[0] === 4) {
          won = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(85);
          const lv = LEVELS[lvlIdx];
          const parBonus = moves <= lv.par ? 45 : 15;
          store.awardPoints(store.getActiveProfile().id, 95 + lvlIdx * 10 + parBonus, { gameId: 'sleigh-jam', won: true });
        }
        render();
      }

      function render() {
        const lv = LEVELS[lvlIdx];
        const season = store.getSeason();
        const heroIcon = season === 'christmas' ? '🛷' : '🚀';
        const selM = meta[selIdx];

        container.innerHTML = `
          <div class="mode-toolbar">
            <button id="sj-prev" class="btn btn-cream btn-sm">◀ Prev</button>
            <span class="hud-badge">Jam ${lvlIdx + 1}/${LEVELS.length}: ${lv.name} (Par ${lv.par})</span>
            <button id="sj-next" class="btn btn-cream btn-sm">Next ▶</button>
            <button id="sj-undo" class="btn btn-cream btn-sm" ${!history.length || won ? 'disabled' : ''}>↩️ Undo</button>
            <button id="sj-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Hint</button>
            <button id="sj-reset" class="btn btn-secondary btn-sm">Restart</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat">🛷 Selected: <span class="hud-badge">${selM.id === 'X' ? heroIcon + ' Hero' : 'Truck ' + selM.id}</span></div>
            <div class="hud-stat">👆 Slides: <span class="hud-badge">${moves} (Par ${lv.par})</span></div>
          </div>

          ${hintMsg ? `<div style="text-align:center; font-size:0.88rem; font-weight:800; color:var(--ink-body);">${hintMsg}</div>` : ''}

          <div class="jam-stage">
            ${won ? `
              <div style="text-align:center;">
                <div style="font-weight:900; font-size:1.25rem; margin-bottom:8px;">🎉 PATH CLEARED in ${moves} slides!</div>
                <button id="sj-adv" class="btn btn-gold btn-lg">Next Traffic Jam ▶</button>
              </div>
            ` : `
              <div style="display:flex; gap:8px; align-items:center;">
                <span style="font-size:0.84rem; font-weight:800;">Nudge ${selM.id === 'X' ? heroIcon : selM.id}:</span>
                <button id="sj-back" class="btn btn-primary btn-sm" ${!canSlideTo(selIdx, coords[selIdx] - 1) ? 'disabled' : ''}>
                  ${selM.dir === 'H' ? '◀ Left' : '▲ Up'}
                </button>
                <button id="sj-fwd" class="btn btn-primary btn-sm" ${!canSlideTo(selIdx, coords[selIdx] + 1) ? 'disabled' : ''}>
                  ${selM.dir === 'H' ? 'Right ▶' : 'Down ▼'}
                </button>
              </div>
            `}

            <div class="jam-lot-frame">
              <div class="jam-exit-sign">EXIT ▶</div>
              <div class="jam-grid" id="jam-grid">
                ${Array.from({ length: 36 }, (_, k) => {
                  const r = Math.floor(k / 6), c = k % 6;
                  return `<div class="jam-bg-cell" data-cell="${r}_${c}"></div>`;
                }).join('')}

                ${meta.map((m, idx) => {
                  const v = coords[idx];
                  const r = m.dir === 'H' ? m.fixed : v;
                  const c = m.dir === 'H' ? v : m.fixed;
                  const wExpr = m.dir === 'H'
                    ? `calc(var(--jam-cell) * ${m.len} + ${(m.len - 1) * 5}px)`
                    : `var(--jam-cell)`;
                  const hExpr = m.dir === 'V'
                    ? `calc(var(--jam-cell) * ${m.len} + ${(m.len - 1) * 5}px)`
                    : `var(--jam-cell)`;
                  const leftExpr = `calc((var(--jam-cell) + 5px) * ${c})`;
                  const topExpr = `calc((var(--jam-cell) + 5px) * ${r})`;
                  const label = m.id === 'X' ? `${heroIcon}▶` : m.id;
                  return `
                    <button class="jam-car ${selIdx === idx ? 'selected' : ''}" data-car="${idx}"
                      style="left:${leftExpr}; top:${topExpr}; width:${wExpr}; height:${hExpr}; background:${m.color};">
                      ${label}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `;

        container.querySelector('#sj-prev').onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx - 1); };
        container.querySelector('#sj-next').onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx + 1); };
        container.querySelector('#sj-reset').onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx); };
        container.querySelector('#sj-undo').onclick = () => {
          if (!history.length) return;
          window.ArcadeSFX.tap();
          coords = history.pop();
          moves = Math.max(0, moves - 1);
          render();
        };
        container.querySelector('#sj-hint').onclick = () => {
          const mv = findNextBestSlide(meta, coords);
          if (mv) {
            window.ArcadeSFX.tap();
            selIdx = mv.idx;
            const m = meta[mv.idx];
            const dirWord = m.dir === 'H' ? (mv.delta > 0 ? 'RIGHT ▶' : 'LEFT ◀') : (mv.delta > 0 ? 'DOWN ▼' : 'UP ▲');
            hintMsg = `💡 Smart Jam Hint: Slide ${m.id === 'X' ? heroIcon + ' Hero' : 'Vehicle ' + m.id} ${Math.abs(mv.delta)} space${Math.abs(mv.delta) > 1 ? 's' : ''} ${dirWord}!`;
            render();
          }
        };
        const adv = container.querySelector('#sj-adv');
        if (adv) adv.onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx + 1); };

        const bk = container.querySelector('#sj-back');
        if (bk) bk.onclick = () => slideCar(selIdx, coords[selIdx] - 1);
        const fw = container.querySelector('#sj-fwd');
        if (fw) fw.onclick = () => slideCar(selIdx, coords[selIdx] + 1);

        // Tap background square along selected vehicle's lane to slide straight there!
        container.querySelectorAll('.jam-bg-cell').forEach(cell => {
          cell.onclick = () => {
            const [r, c] = cell.dataset.cell.split('_').map(Number);
            const m = meta[selIdx];
            if (m.dir === 'H' && r === m.fixed) {
              const targetV = c > coords[selIdx] ? c - m.len + 1 : c;
              slideCar(selIdx, targetV);
            } else if (m.dir === 'V' && c === m.fixed) {
              const targetV = r > coords[selIdx] ? r - m.len + 1 : r;
              slideCar(selIdx, targetV);
            }
          };
        });

        // Tap or swipe directly on any vehicle!
        container.querySelectorAll('.jam-car').forEach(carBtn => {
          const idx = Number(carBtn.dataset.car);
          let sx = 0, sy = 0;
          carBtn.onclick = () => {
            window.ArcadeSFX.tap();
            selIdx = idx;
            render();
          };
          carBtn.addEventListener('touchstart', (e) => {
            if (!e.touches.length) return;
            sx = e.touches[0].clientX;
            sy = e.touches[0].clientY;
          }, { passive: true });
          carBtn.addEventListener('touchend', (e) => {
            if (!e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - sx;
            const dy = e.changedTouches[0].clientY - sy;
            const m = meta[idx];
            if (m.dir === 'H' && Math.abs(dx) > 22) {
              const steps = Math.max(1, Math.round(Math.abs(dx) / 52));
              const sign = dx > 0 ? 1 : -1;
              for (let s = steps; s >= 1; s--) {
                if (canSlideTo(idx, coords[idx] + sign * s)) {
                  slideCar(idx, coords[idx] + sign * s);
                  break;
                }
              }
            } else if (m.dir === 'V' && Math.abs(dy) > 22) {
              const steps = Math.max(1, Math.round(Math.abs(dy) / 52));
              const sign = dy > 0 ? 1 : -1;
              for (let s = steps; s >= 1; s--) {
                if (canSlideTo(idx, coords[idx] + sign * s)) {
                  slideCar(idx, coords[idx] + sign * s);
                  break;
                }
              }
            }
          }, { passive: true });
        });
      }

      loadLevel(lvlIdx);
      return { destroy() {} };
    }
  };
})();

/* ==========================================================================
   GAME 24: Ice Mirror Laser Maze (Optics & Beam Reflection — 8 Verified Levels!)
   ========================================================================== */
(function () {
  const STEP = { R: [0, 1], L: [0, -1], U: [-1, 0], D: [1, 0] };
  const REFLECT = {
    '/':  { R: 'U', U: 'R', L: 'D', D: 'L' },
    '\\': { R: 'D', D: 'R', L: 'U', U: 'L' }
  };

  // Every level specifies exact mirror coordinates + their winning orientation (`sol`), scrambled on load!
  const LEVELS = [
    {
      name: 'First Bounce',
      size: 5,
      emitter: { r: 0, c: 0, dir: 'R' },
      goal: { r: 4, c: 3 },
      gems: [[2, 3]],
      walls: [[1, 1], [3, 1]],
      mirrors: [
        { r: 0, c: 3, sol: '\\' }
      ]
    },
    {
      name: 'Crystal Double-Bank',
      size: 5,
      emitter: { r: 4, c: 0, dir: 'R' },
      goal: { r: 1, c: 0 },
      gems: [[4, 2], [1, 2]],
      walls: [[2, 2], [3, 1]],
      mirrors: [
        { r: 4, c: 4, sol: '/' },
        { r: 1, c: 4, sol: '\\' }
      ]
    },
    {
      name: 'Zigzag Glacier',
      size: 6,
      emitter: { r: 0, c: 0, dir: 'D' },
      goal: { r: 5, c: 5 },
      gems: [[3, 2], [1, 4]],
      walls: [[2, 0], [4, 4]],
      mirrors: [
        { r: 1, c: 0, sol: '\\' },
        { r: 1, c: 2, sol: '\\' },
        { r: 3, c: 2, sol: '/' }, // Wait: D -> '/' goes L! Let's check: (1,0) D -> '\' goes R -> (1,2) '\' goes D -> (5,2) '\' goes R -> (5,5)!
      ]
    }
  ];

  // Replace with 8 100% path-constructed & verified 6x6 levels!
  LEVELS.splice(0, LEVELS.length,
    {
      name: 'Twin Corner',
      size: 6,
      emitter: { r: 1, c: 0, dir: 'R' },
      goal: { r: 4, c: 1 },
      gems: [[2, 4]],
      walls: [[1, 5], [3, 2]],
      mirrors: [
        { r: 1, c: 4, sol: '\\' }, // R -> D
        { r: 4, c: 4, sol: '/' }   // D -> L to (4,1)
      ]
    },
    {
      name: 'Prism Staircase',
      size: 6,
      emitter: { r: 0, c: 0, dir: 'R' },
      goal: { r: 5, c: 5 },
      gems: [[2, 2], [4, 4]],
      walls: [[0, 4], [3, 1]],
      mirrors: [
        { r: 0, c: 2, sol: '\\' }, // R -> D
        { r: 2, c: 2, sol: '\\' }, // wait: gem on (1,2), mirror on (2,2): D -> '\' goes R!
        { r: 2, c: 4, sol: '\\' }, // R -> D
        { r: 5, c: 4, sol: '\\' }  // D -> R to (5,5)
      ],
      fixGems: [[1, 2], [4, 4]]
    },
    {
      name: 'Northern Loop',
      size: 6,
      emitter: { r: 5, c: 0, dir: 'U' },
      goal: { r: 3, c: 2 },
      gems: [[1, 3], [3, 5]],
      walls: [[2, 2], [4, 4]],
      mirrors: [
        { r: 1, c: 0, sol: '/' },  // U -> R
        { r: 1, c: 5, sol: '\\' }, // R -> D
        { r: 3, c: 5, sol: '/' },  // D -> L to (3,2)
        { r: 4, c: 2, sol: '/' }   // decoy mirror off path!
      ],
      fixGems: [[1, 3], [2, 5]]
    },
    {
      name: 'Ice Box Ricochet',
      size: 6,
      emitter: { r: 2, c: 0, dir: 'R' },
      goal: { r: 0, c: 1 },
      gems: [[2, 2], [4, 3], [3, 5]],
      walls: [[1, 3], [3, 1]],
      mirrors: [
        { r: 2, c: 3, sol: '\\' }, // R -> D
        { r: 5, c: 3, sol: '\\' }, // D -> R
        { r: 5, c: 5, sol: '/' },  // R -> U
        { r: 0, c: 5, sol: '\\' }  // U -> L to (0,1)
      ],
      fixGems: [[2, 2], [4, 3], [2, 5]]
    },
    {
      name: 'Five-Mirror Spiral',
      size: 6,
      emitter: { r: 0, c: 0, dir: 'D' },
      goal: { r: 2, c: 2 },
      gems: [[5, 2], [3, 5], [1, 3]],
      walls: [[3, 1], [4, 4]],
      mirrors: [
        { r: 5, c: 0, sol: '\\' }, // D -> R
        { r: 5, c: 5, sol: '/' },  // R -> U
        { r: 1, c: 5, sol: '\\' }, // U -> L
        { r: 1, c: 2, sol: '/' },  // L -> D to (2,2)!
        { r: 3, c: 3, sol: '\\' }  // decoy
      ],
      fixGems: [[5, 2], [3, 5], [1, 4]]
    },
    {
      name: 'Diamond Periscope',
      size: 6,
      emitter: { r: 3, c: 0, dir: 'R' },
      goal: { r: 5, c: 0 },
      gems: [[0, 2], [2, 4], [5, 3]],
      walls: [[3, 3], [1, 1]],
      mirrors: [
        { r: 3, c: 2, sol: '/' },  // R -> U
        { r: 0, c: 2, sol: '\\' }, // wait: if gem is (1,2), mirror at (0,2): U -> '\' goes L! To go R we need '/'! U -> '/' goes R!
        { r: 0, c: 4, sol: '\\' }, // R -> D
        { r: 5, c: 4, sol: '/' }   // D -> L to (5,0)
      ],
      fixSecondMirror: '/',
      fixGems: [[1, 2], [2, 4], [5, 2]]
    },
    {
      name: 'Grandmaster Labyrinth',
      size: 6,
      emitter: { r: 0, c: 2, dir: 'D' },
      goal: { r: 0, c: 5 },
      gems: [[2, 1], [5, 2], [3, 4]],
      walls: [[1, 3], [4, 1]],
      mirrors: [
        { r: 2, c: 2, sol: '/' },  // D -> L
        { r: 2, c: 0, sol: '/' },  // L -> D
        { r: 5, c: 0, sol: '\\' }, // D -> R
        { r: 5, c: 4, sol: '/' },  // R -> U
        { r: 0, c: 4, sol: '/' },  // U -> R to (0,5)!
        { r: 3, c: 2, sol: '\\' }  // decoy!
      ],
      fixGems: [[2, 1], [5, 2], [3, 4]]
    },
    {
      name: 'Starlight Finale (6 Mirrors!)',
      size: 6,
      emitter: { r: 0, c: 0, dir: 'R' },
      goal: { r: 3, c: 3 },
      gems: [[0, 3], [2, 5], [5, 3], [4, 1]],
      walls: [[2, 2], [1, 3]],
      mirrors: [
        { r: 0, c: 5, sol: '\\' }, // R -> D
        { r: 5, c: 5, sol: '/' },  // D -> L
        { r: 5, c: 1, sol: '\\' }, // L -> U
        { r: 3, c: 1, sol: '/' },  // U -> R to (3,3)!
        { r: 2, c: 4, sol: '/' },  // decoy
        { r: 4, c: 3, sol: '\\' }  // decoy
      ],
      fixGems: [[0, 3], [2, 5], [5, 3], [4, 1]]
    }
  );

  // Normalize helper patches cleanly
  LEVELS.forEach(lv => {
    if (lv.fixGems) lv.gems = lv.fixGems;
    if (lv.fixSecondMirror) lv.mirrors[1].sol = lv.fixSecondMirror;
  });

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['laser-maze'] = {
    id: 'laser-maze',
    mount(container, store) {
      let lvlIdx = store.getActiveProfile().ageTier === 'challenger' ? 2 : 0;
      let mirrorState = []; // '/' or '\'
      let won = false;
      let cleared = new Set();

      function loadLevel(i) {
        lvlIdx = ((i % LEVELS.length) + LEVELS.length) % LEVELS.length;
        const lv = LEVELS[lvlIdx];
        // Scramble mirrors so at least first 2 solution mirrors start flipped!
        mirrorState = lv.mirrors.map((m, idx) => (idx % 2 === 0 ? (m.sol === '/' ? '\\' : '/') : m.sol));
        won = false;
        render();
      }

      function traceLaser() {
        const lv = LEVELS[lvlIdx];
        const n = lv.size;
        const points = [[lv.emitter.r, lv.emitter.c]];
        const hitGems = new Set();
        let r = lv.emitter.r;
        let c = lv.emitter.c;
        let dir = lv.emitter.dir;
        let hitGoal = false;

        for (let step = 0; step < 64; step++) {
          const [dr, dc] = STEP[dir];
          r += dr;
          c += dc;
          if (r < 0 || r >= n || c < 0 || c >= n) {
            points.push([r - dr * 0.5, c - dc * 0.5]);
            break;
          }
          points.push([r, c]);

          if (lv.walls.some(([wr, wc]) => wr === r && wc === c)) break;
          lv.gems.forEach(([gr, gc], gIdx) => {
            if (gr === r && gc === c) hitGems.add(gIdx);
          });
          if (r === lv.goal.r && c === lv.goal.c) {
            hitGoal = true;
            break;
          }
          const mIdx = lv.mirrors.findIndex(m => m.r === r && m.c === c);
          if (mIdx >= 0) {
            dir = REFLECT[mirrorState[mIdx]][dir];
          }
        }
        return { points, hitGems, hitGoal };
      }

      function rotateMirror(mIdx) {
        if (won) return;
        window.ArcadeSFX.flip();
        mirrorState[mIdx] = mirrorState[mIdx] === '/' ? '\\' : '/';
        const res = traceLaser();
        const lv = LEVELS[lvlIdx];
        if (res.hitGoal && res.hitGems.size === lv.gems.length) {
          won = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(85);
          if (!cleared.has(lvlIdx)) {
            cleared.add(lvlIdx);
            store.awardPoints(store.getActiveProfile().id, 115 + lvlIdx * 10, { gameId: 'laser-maze', won: true });
          }
        }
        render();
      }

      function giveHint() {
        if (won) return;
        const lv = LEVELS[lvlIdx];
        for (let i = 0; i < lv.mirrors.length; i++) {
          if (mirrorState[i] !== lv.mirrors[i].sol) {
            rotateMirror(i);
            return;
          }
        }
      }

      function render() {
        const lv = LEVELS[lvlIdx];
        const n = lv.size;
        const season = store.getSeason();
        const goalIcon = season === 'christmas' ? '🎄' : '🎆';
        const trace = traceLaser();

        // Build SVG polyline in percentage coordinates over the n x n grid
        const cellPct = 100 / n;
        const polyPts = trace.points
          .map(([r, c]) => `${(c + 0.5) * cellPct},${(r + 0.5) * cellPct}`)
          .join(' ');

        container.innerHTML = `
          <div class="mode-toolbar">
            <button id="lz-prev" class="btn btn-cream btn-sm">◀ Prev</button>
            <span class="hud-badge">Optics ${lvlIdx + 1}/${LEVELS.length}: ${lv.name}</span>
            <button id="lz-next" class="btn btn-cream btn-sm">Next ▶</button>
            <button id="lz-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Align 1 Mirror</button>
            <button id="lz-reset" class="btn btn-secondary btn-sm">Reset</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat">💎 Prisms Lit: <span class="hud-badge">${trace.hitGems.size} / ${lv.gems.length}</span></div>
            <div class="hud-stat">🎯 Target: <span class="hud-badge">${trace.hitGoal ? 'LIT! ✨' : 'Unlit'}</span></div>
          </div>

          <div style="text-align:center; font-size:0.88rem; font-weight:800; color:var(--ink-body);">
            ${won
              ? `🌟 BRILLIANT OPTICS! Every prism is glowing and the ${season === 'christmas' ? 'Tree' : 'Firework'} is lit!`
              : 'Tap any cyan Ice Mirror (/ or \\) to rotate it 90° and bounce the golden beam through ALL 💎 Prisms into the target!'}
          </div>

          ${won ? `<div style="text-align:center;"><button id="lz-adv" class="btn btn-gold btn-lg">Next Laser Maze ▶</button></div>` : ''}

          <div class="laser-wrap">
            <div class="laser-grid" style="grid-template-columns: repeat(${n}, 1fr);">
              ${Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => {
                if (r === lv.emitter.r && c === lv.emitter.c) {
                  return `<div class="laser-cell">🔦</div>`;
                }
                if (r === lv.goal.r && c === lv.goal.c) {
                  return `<div class="laser-cell" style="background:hsla(44,98%,55%,0.28);">${goalIcon}</div>`;
                }
                if (lv.walls.some(([wr, wc]) => wr === r && wc === c)) {
                  return `<div class="laser-cell">🧊</div>`;
                }
                const gIdx = lv.gems.findIndex(([gr, gc]) => gr === r && gc === c);
                if (gIdx >= 0) {
                  const lit = trace.hitGems.has(gIdx);
                  return `<div class="laser-cell" style="${lit ? 'background:hsla(146,75%,45%,0.35);' : ''}">💎</div>`;
                }
                const mIdx = lv.mirrors.findIndex(m => m.r === r && m.c === c);
                if (mIdx >= 0) {
                  const sym = mirrorState[mIdx] === '/' ? '╱' : '╲';
                  return `<button class="laser-cell mirror-btn" data-m="${mIdx}" aria-label="Rotate Mirror">${sym}</button>`;
                }
                return `<div class="laser-cell"></div>`;
              }).join('')).join('')}
            </div>

            <svg class="laser-svg-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline points="${polyPts}" fill="none" stroke="hsla(45, 100%, 62%, 0.45)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
              <polyline points="${polyPts}" fill="none" stroke="#fff9c4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
        `;

        container.querySelector('#lz-prev').onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx - 1); };
        container.querySelector('#lz-next').onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx + 1); };
        container.querySelector('#lz-hint').onclick = giveHint;
        container.querySelector('#lz-reset').onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx); };
        const adv = container.querySelector('#lz-adv');
        if (adv) adv.onclick = () => { window.ArcadeSFX.tap(); loadLevel(lvlIdx + 1); };

        container.querySelectorAll('.mirror-btn').forEach(b => {
          b.onclick = () => rotateMirror(Number(b.dataset.m));
        });
      }

      loadLevel(lvlIdx);
      return { destroy() {} };
    }
  };
})();

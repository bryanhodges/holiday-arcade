/* ==========================================================================
   GAME 17: North Pole / Starlight Logic Grids (Einstein's Riddle Deduction!)
   ========================================================================== */
(function () {
  const PUZZLES = [
    {
      tier: 'explorer',
      title: 'The Three Elf Wrappers',
      rows: ['🧝 Pip', '🧝‍♀️ Fizz', '🧝‍♂️ Tock'],
      cols: ['🚂 Train', '🔭 Scope', '⛸️ Skates'],
      solution: [1, 2, 0], // Pip->Scope(1), Fizz->Skates(2), Tock->Train(0)
      clues: [
        'Tock loves locomotives, so he wrapped the Wooden Train!',
        'Pip did NOT wrap the Ice Skates.',
        'Each elf wrapped a completely different gift.'
      ]
    },
    {
      tier: 'explorer',
      title: 'Reindeer Snack Time',
      rows: ['🦌 Dasher', '🦌 Comet', '🦌 Vixen'],
      cols: ['🥕 Carrots', '🍎 Apples', '🌾 Oats'],
      solution: [2, 0, 1], // Dasher->Oats, Comet->Carrots, Vixen->Apples
      clues: [
        'Neither Dasher nor Vixen ate the Carrots.',
        'Vixen loves crisp red fruit—she picked the Apples!',
        'The remaining snack belongs to Dasher.'
      ]
    },
    {
      tier: 'explorer',
      title: 'Midnight Party Hats',
      rows: ['🐧 Nolan', '🦄 Abby', '🦊 Leo'],
      cols: ['👑 Gold Crown', '🎩 Top Hat', '🌟 Star Band'],
      solution: [1, 2, 0], // Nolan->Top Hat, Abby->Star Band, Leo->Gold Crown
      clues: [
        'Abby chose the glowing Star Band for midnight.',
        'Nolan did NOT wear the Gold Crown.',
        'Everyone wore a different party hat!'
      ]
    },
    {
      tier: 'challenger',
      title: 'Four Workshop Inventors',
      rows: ['🧝 Pippa', '🧝 Milo', '🧝 Zara', '🧝 Bram'],
      cols: ['🤖 Robot', '🛷 Jet-Sled', '🔮 Globe', '🪗 Music Box'],
      solution: [2, 3, 1, 0], // Pippa->Globe(2), Milo->Music Box(3), Zara->Jet-Sled(1), Bram->Robot(0)
      clues: [
        'Zara tests fast outdoor vehicles, so she built the Jet-Sled.',
        'Neither Pippa nor Milo built the walking Robot.',
        'Milo tuned brass chimes all morning for his Music Box.',
        'Each inventor created exactly one marvel!'
      ]
    },
    {
      tier: 'challenger',
      title: 'Starlight Gala Fireworks',
      rows: ['🚀 Tube A', '🚀 Tube B', '🚀 Tube C', '🚀 Tube D'],
      cols: ['🥇 Gold', '🩵 Cyan', '🪸 Coral', '🤍 Silver'],
      solution: [3, 0, 2, 1], // A->Silver(3), B->Gold(0), C->Coral(2), D->Cyan(1)
      clues: [
        'Tube B launches the bright Gold burst.',
        'Tube A launches neither Cyan nor Coral.',
        'Tube D was loaded with copper-barium Cyan stars!',
        'Every launch tube holds a distinct color.'
      ]
    },
    {
      tier: 'challenger',
      title: 'The Great Hot Cocoa Mystery',
      rows: ['🐻‍❄️ Barnaby', '🦉 Clara', '🦊 Astrid', '🐶 Dash'],
      cols: ['🍬 Peppermint', '🍂 Cinnamon', '🧡 Caramel', '🍫 Double Choc'],
      solution: [1, 0, 3, 2], // Barnaby->Cinnamon(1), Clara->Peppermint(0), Astrid->Double Choc(3), Dash->Caramel(2)
      clues: [
        'Astrid ordered the richest mug: Double Chocolate!',
        'Neither Barnaby nor Dash likes cool Peppermint in their cocoa.',
        'Barnaby stirred a fragrant Cinnamon stick into his mug.',
        'Each friend drank a different cocoa flavor.'
      ]
    }
  ];

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['logic-grid'] = {
    id: 'logic-grid',
    mount(container, store) {
      let idx = store.getActiveProfile().ageTier === 'challenger' ? 3 : 0;
      let autoX = true;
      let grid = []; // 0 empty, 1 no (X), 2 yes (✓)
      let won = false;
      let feedback = '';

      function loadPuzzle(i) {
        idx = ((i % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
        const n = PUZZLES[idx].rows.length;
        grid = Array.from({ length: n }, () => Array(n).fill(0));
        won = false;
        feedback = 'Tap a box once for ✕ (No), twice for ✓ (Yes!), three times to clear.';
        render();
      }

      function toggleCell(r, c) {
        if (won) return;
        const puz = PUZZLES[idx];
        const n = puz.rows.length;
        window.ArcadeSFX.tap();
        const nextVal = (grid[r][c] + 1) % 3;
        grid[r][c] = nextVal;

        if (nextVal === 2 && autoX) {
          for (let k = 0; k < n; k++) {
            if (k !== c && grid[r][k] === 0) grid[r][k] = 1;
            if (k !== r && grid[k][c] === 0) grid[k][c] = 1;
          }
        }
        checkSolved();
        render();
      }

      function checkSolved() {
        const puz = PUZZLES[idx];
        const n = puz.rows.length;
        for (let r = 0; r < n; r++) {
          const yesCols = [];
          for (let c = 0; c < n; c++) if (grid[r][c] === 2) yesCols.push(c);
          if (yesCols.length !== 1 || yesCols[0] !== puz.solution[r]) return;
        }
        won = true;
        window.ArcadeSFX.win();
        window.ArcadeFX.celebrate(80);
        const pts = puz.tier === 'challenger' ? 155 : 110;
        store.awardPoints(store.getActiveProfile().id, pts, { gameId: 'logic-grid', won: true });
        feedback = '🏆 Elementary, my dear Detective! Every single match is 100% deduced!';
      }

      function giveHint() {
        if (won) return;
        const puz = PUZZLES[idx];
        const n = puz.rows.length;
        for (let r = 0; r < n; r++) {
          const ansC = puz.solution[r];
          if (grid[r][ansC] !== 2) {
            window.ArcadeSFX.correct(2);
            grid[r][ansC] = 2;
            if (autoX) {
              for (let k = 0; k < n; k++) {
                if (k !== ansC) grid[r][k] = 1;
                if (k !== r) grid[k][ansC] = 1;
              }
            }
            feedback = `💡 Deductive Hint: ${puz.rows[r]} matches with ${puz.cols[ansC]}!`;
            checkSolved();
            render();
            return;
          }
        }
      }

      function render() {
        const puz = PUZZLES[idx];

        container.innerHTML = `
          <div class="mode-toolbar">
            <button id="lg-prev" class="btn btn-cream btn-sm">◀ Prev Mystery</button>
            <span class="hud-badge">Grid ${idx + 1}/${PUZZLES.length}: ${puz.title} (${puz.rows.length}×${puz.cols.length})</span>
            <button id="lg-next" class="btn btn-cream btn-sm">Next ▶</button>
            <button id="lg-autox" class="btn ${autoX ? 'btn-gold' : 'btn-cream'} btn-sm">Auto-✕ ${autoX ? 'ON' : 'OFF'}</button>
            <button id="lg-speak" class="btn btn-cream btn-sm">🔊 Read Clues</button>
            <button id="lg-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Hint</button>
          </div>

          <div style="text-align:center; font-weight:800; font-size:0.9rem; color:var(--ink-body);">${feedback}</div>

          <div class="logic-layout">
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${puz.clues.map((cl, i) => `
                <div class="q-box" style="padding:12px 14px; font-weight:800;">
                  🔍 Clue #${i + 1}: ${cl}
                </div>
              `).join('')}
              ${won ? `<button id="lg-adv" class="btn btn-gold btn-lg">Solve Next Logic Grid ▶</button>` : ''}
            </div>

            <div style="overflow-x:auto;">
              <table class="logic-table">
                <thead>
                  <tr>
                    <th></th>
                    ${puz.cols.map(c => `<th>${c}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${puz.rows.map((rName, r) => `
                    <tr>
                      <th style="text-align:right;">${rName}</th>
                      ${puz.cols.map((_, c) => {
                        const v = grid[r][c];
                        const cls = v === 2 ? 'st-yes' : v === 1 ? 'st-no' : '';
                        const sym = v === 2 ? '✓' : v === 1 ? '✕' : '';
                        return `<td><button class="logic-cell-btn ${cls}" data-rc="${r}_${c}">${sym}</button></td>`;
                      }).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;

        container.querySelector('#lg-prev').onclick = () => { window.ArcadeSFX.stopSpeak(); window.ArcadeSFX.tap(); loadPuzzle(idx - 1); };
        container.querySelector('#lg-next').onclick = () => { window.ArcadeSFX.stopSpeak(); window.ArcadeSFX.tap(); loadPuzzle(idx + 1); };
        container.querySelector('#lg-autox').onclick = () => { window.ArcadeSFX.tap(); autoX = !autoX; render(); };
        container.querySelector('#lg-speak').onclick = () => {
          window.ArcadeSFX.speak(`${puz.title}. ${puz.clues.join(' ')}`);
        };
        container.querySelector('#lg-hint').onclick = giveHint;
        const adv = container.querySelector('#lg-adv');
        if (adv) adv.onclick = () => { window.ArcadeSFX.tap(); loadPuzzle(idx + 1); };

        container.querySelectorAll('.logic-cell-btn').forEach(b => {
          b.onclick = () => {
            const [r, c] = b.dataset.rc.split('_').map(Number);
            toggleCell(r, c);
          };
        });
      }

      loadPuzzle(idx);
      return {
        destroy() {
          window.ArcadeSFX.stopSpeak();
        }
      };
    }
  };
})();

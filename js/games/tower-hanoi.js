/* ==========================================================================
   GAME 23: Tower of Tinsel / Starlight Rings (Tower of Hanoi — 3 to 7 Rings!)
   ========================================================================== */
(function () {
  const RING_COLORS = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#00acc1', '#1e88e5', '#8d6e63'];

  // Compute exact optimal next move from arbitrary valid Tower of Hanoi state!
  function bestHanoiMove(pegs, n, targetPeg) {
    if (n === 0) return null;
    let curPeg = -1;
    for (let p = 0; p < 3; p++) {
      if (pegs[p].includes(n)) { curPeg = p; break; }
    }
    if (curPeg === targetPeg) {
      return bestHanoiMove(pegs, n - 1, targetPeg);
    }
    const auxPeg = 3 - curPeg - targetPeg;
    // To move disc n from curPeg -> targetPeg, all discs 1..(n-1) must be on auxPeg!
    const allSmallerOnAux = Array.from({ length: n - 1 }, (_, i) => i + 1).every(d => pegs[auxPeg].includes(d));
    if (allSmallerOnAux) {
      return { from: curPeg, to: targetPeg };
    }
    return bestHanoiMove(pegs, n - 1, auxPeg);
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['tower-hanoi'] = {
    id: 'tower-hanoi',
    mount(container, store) {
      let ringCount = store.getActiveProfile().ageTier === 'challenger' ? 5 : 3; // 3..7
      let pegs = [[], [], []]; // bottom-to-top, largest number = widest ring
      let selectedPeg = null;
      let history = [];
      let moves = 0;
      let won = false;
      let msg = '';

      function resetTower() {
        pegs = [
          Array.from({ length: ringCount }, (_, i) => ringCount - i),
          [],
          []
        ];
        selectedPeg = null;
        history = [];
        moves = 0;
        won = false;
        msg = 'Move the entire stack to Peg 3! Never place a wider ring on top of a smaller ring.';
        render();
      }

      function tapPeg(pIdx) {
        if (won) return;
        if (selectedPeg === null) {
          if (pegs[pIdx].length === 0) return;
          window.ArcadeSFX.tap();
          selectedPeg = pIdx;
          render();
          return;
        }
        if (selectedPeg === pIdx) {
          window.ArcadeSFX.tap();
          selectedPeg = null;
          render();
          return;
        }

        const movingRing = pegs[selectedPeg][pegs[selectedPeg].length - 1];
        const destTop = pegs[pIdx][pegs[pIdx].length - 1];
        if (destTop !== undefined && movingRing > destTop) {
          window.ArcadeSFX.wrong();
          msg = `Oops! Ring #${movingRing} is wider than Ring #${destTop}!`;
          selectedPeg = null;
          render();
          return;
        }

        history.push(pegs.map(arr => [...arr]));
        pegs[selectedPeg].pop();
        pegs[pIdx].push(movingRing);
        selectedPeg = null;
        moves++;
        window.ArcadeSFX.drop();

        const par = (1 << ringCount) - 1;
        if (pegs[2].length === ringCount) {
          won = true;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(85);
          const base = 60 + ringCount * 24;
          const parBonus = moves === par ? 45 : moves <= Math.round(par * 1.2) ? 20 : 0;
          store.awardPoints(store.getActiveProfile().id, base + parBonus, { gameId: 'tower-hanoi', won: true });
          msg = moves === par
            ? `🏆 PERFECT OPTIMAL SOLUTION in ${moves} moves (2^${ringCount} − 1)!`
            : `🎉 Tower rebuilt on Peg 3 in ${moves} moves!`;
        } else {
          msg = `Nice move! Optimal Par is ${par} moves.`;
        }
        render();
      }

      function render() {
        const par = (1 << ringCount) - 1;

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              ${[3, 4, 5, 6, 7].map(n => `
                <button data-n="${n}" class="seg-btn th-n ${ringCount === n ? 'active' : ''}">${n} Rings</button>
              `).join('')}
            </div>
            <button id="th-undo" class="btn btn-cream btn-sm" ${!history.length || won ? 'disabled' : ''}>↩️ Undo</button>
            <button id="th-hint" class="btn btn-cream btn-sm" ${won ? 'disabled' : ''}>💡 Hint</button>
            <button id="th-reset" class="btn btn-secondary btn-sm">Restart</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat">🗼 Rings: <span class="hud-badge">${ringCount}</span></div>
            <div class="hud-stat">👆 Moves: <span class="hud-badge">${moves} (Optimal Par: ${par})</span></div>
          </div>

          <div style="text-align:center; font-weight:800; font-size:0.9rem; color:var(--ink-body);">${msg}</div>

          ${won && ringCount < 7 ? `
            <div style="text-align:center;">
              <button id="th-levelup" class="btn btn-gold btn-lg">Level Up to ${ringCount + 1} Rings ▶</button>
            </div>
          ` : ''}

          <div class="hanoi-stage">
            ${[0, 1, 2].map(pIdx => {
              const stack = [...pegs[pIdx]].reverse(); // top-to-bottom for flex rendering
              return `
                <div class="hanoi-peg-zone ${selectedPeg === pIdx ? 'selected' : ''}" data-peg="${pIdx}">
                  <div class="hanoi-rod"></div>
                  ${stack.map((ringSize, idx) => {
                    const widthPct = 28 + (ringSize / ringCount) * 64;
                    const lift = selectedPeg === pIdx && idx === 0 ? 'transform:translateY(-14px);' : '';
                    return `<div class="hanoi-disc" style="width:${widthPct}%; background:${RING_COLORS[(ringSize - 1) % RING_COLORS.length]}; ${lift}">${ringSize}</div>`;
                  }).join('')}
                  <div style="margin-top:10px; font-weight:900; font-size:0.8rem; z-index:2; color:var(--ink-muted);">
                    Peg ${pIdx + 1}${pIdx === 2 ? ' 🎯' : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;

        container.querySelectorAll('.th-n').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); ringCount = Number(b.dataset.n); resetTower(); };
        });
        container.querySelector('#th-undo').onclick = () => {
          if (!history.length) return;
          window.ArcadeSFX.tap();
          pegs = history.pop();
          selectedPeg = null;
          moves = Math.max(0, moves - 1);
          render();
        };
        container.querySelector('#th-hint').onclick = () => {
          const best = bestHanoiMove(pegs, ringCount, 2);
          if (best) {
            window.ArcadeSFX.tap();
            selectedPeg = best.from;
            msg = `💡 Optimal Recursive Hint: Move the top ring from Peg ${best.from + 1} → Peg ${best.to + 1}!`;
            render();
          }
        };
        container.querySelector('#th-reset').onclick = () => { window.ArcadeSFX.tap(); resetTower(); };
        const lu = container.querySelector('#th-levelup');
        if (lu) lu.onclick = () => { window.ArcadeSFX.tap(); ringCount++; resetTower(); };

        container.querySelectorAll('.hanoi-peg-zone').forEach(z => {
          z.onclick = () => tapPeg(Number(z.dataset.peg));
        });
      }

      resetTower();
      return { destroy() {} };
    }
  };
})();

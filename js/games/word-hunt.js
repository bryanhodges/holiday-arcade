/* ==========================================================================
   GAME 7: Gingerbread / Starlight Word Hunt (4x4 Boggle + Secret Bonus Word!)
   ========================================================================== */
(function () {
  function areAdjacent(i1, i2) {
    const r1 = Math.floor(i1 / 4), c1 = i1 % 4;
    const r2 = Math.floor(i2 / 4), c2 = i2 % 4;
    return Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1 && i1 !== i2;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['word-hunt'] = {
    id: 'word-hunt',
    mount(container, store) {
      let freeTap = store.getActiveProfile().ageTier === 'explorer';
      let timedMode = false;
      let timeLeft = 90;
      let timerId = null;
      let boardIdx = 0;
      let chain = [];
      let found = [];
      let score = 0;
      let feedback = 'Tap letters to spell words (3+ letters)! Find the 7-letter Bonus Word!';
      let finished = false;

      function getBoards() {
        const season = store.getSeason();
        const list = window.ArcadeContent.WORD_HUNT_BOARDS;
        const seasonal = list.filter(b => b.season === season);
        return seasonal.length ? seasonal : list;
      }

      function stopTimer() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startBoard(idx) {
        stopTimer();
        const boards = getBoards();
        boardIdx = ((idx % boards.length) + boards.length) % boards.length;
        chain = [];
        found = [];
        score = 0;
        finished = false;
        timeLeft = 90;
        feedback = freeTap
          ? 'Explorer Free-Spell: Tap ANY tiles on the board to build 3+ letter words!'
          : 'Classic Boggle Path: Tap touching tiles (horizontally, vertically, or diagonally)!';

        if (timedMode) {
          timerId = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
              timeLeft = 0;
              finishRound();
            } else {
              const tEl = container.querySelector('#wh-timer');
              if (tEl) tEl.textContent = `${timeLeft}s`;
            }
          }, 1000);
        }
        render();
      }

      function finishRound() {
        if (finished) return;
        stopTimer();
        finished = true;
        if (found.length > 0) {
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(70);
          const pts = Math.min(260, Math.max(35, score));
          store.awardPoints(store.getActiveProfile().id, pts, { gameId: 'word-hunt', won: found.length >= 3 });
        }
        render();
      }

      function tapCell(idx) {
        if (finished) return;
        if (chain.length > 0 && chain[chain.length - 1] === idx) {
          window.ArcadeSFX.tap();
          chain.pop();
          render();
          return;
        }
        if (chain.includes(idx)) return;
        if (!freeTap && chain.length > 0 && !areAdjacent(chain[chain.length - 1], idx)) {
          window.ArcadeSFX.wrong();
          feedback = 'Tiles must touch in Classic Path mode! (Or switch to Explorer Free-Tap above)';
          render();
          return;
        }
        window.ArcadeSFX.tap();
        chain.push(idx);
        render();
      }

      function submitWord() {
        if (finished || chain.length < 3) {
          window.ArcadeSFX.wrong();
          feedback = 'Words need at least 3 letters!';
          render();
          return;
        }
        const b = getBoards()[boardIdx];
        const word = chain.map(i => b.grid[i]).join('');
        chain = [];

        if (found.includes(word)) {
          window.ArcadeSFX.wrong();
          feedback = `You already found ${word}!`;
          render();
          return;
        }

        const isBonus = word === b.bonus;
        if (isBonus || window.ArcadeContent.COMMON_WORDS.has(word)) {
          found.unshift(word);
          const pts = isBonus ? 90 : word.length >= 6 ? 45 : word.length === 5 ? 30 : word.length === 4 ? 20 : 12;
          score += pts;
          if (isBonus) {
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(80);
            feedback = `🌟 INCREDIBLE! You found the 7-letter Holiday Bonus Word: ${word} (+90)!`;
          } else {
            window.ArcadeSFX.correct(found.length);
            feedback = `✨ Great word: ${word} (+${pts} pts)!`;
          }
        } else {
          window.ArcadeSFX.wrong();
          feedback = `Hmm, "${word}" isn't in our workshop dictionary—try another word!`;
        }
        render();
      }

      function render() {
        const b = getBoards()[boardIdx];
        const currentWord = chain.map(i => b.grid[i]).join('');
        const foundBonus = found.includes(b.bonus);

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="wh-free" class="seg-btn ${freeTap ? 'active' : ''}">Explorer (Any Tile)</button>
              <button id="wh-adj" class="seg-btn ${!freeTap ? 'active' : ''}">Challenger (Touching Path)</button>
            </div>
            <div class="seg-group">
              <button id="wh-zen" class="seg-btn ${!timedMode ? 'active' : ''}">Relaxed</button>
              <button id="wh-90" class="seg-btn ${timedMode ? 'active' : ''}">90s Timer</button>
            </div>
            <button id="wh-new" class="btn btn-secondary btn-sm">New Tray</button>
            ${!finished && found.length > 0 ? `<button id="wh-bank" class="btn btn-gold btn-sm">💰 Bank ${score} Pts</button>` : ''}
          </div>

          <div class="hud-strip">
            <div class="hud-stat">🔤 Words: <span class="hud-badge">${found.length}</span></div>
            <div class="hud-stat">⭐ Score: <span class="hud-badge">${score}</span></div>
            ${timedMode ? `<div class="hud-stat">⏱️ <span id="wh-timer" class="hud-badge">${timeLeft}s</span></div>` : ''}
            <div class="hud-stat" style="font-size:0.86rem;">🎁 Bonus Hint: <em>${b.hint}</em> ${foundBonus ? '✅' : `(${b.bonus.length} letters)`}</div>
          </div>

          <div class="wordhunt-layout">
            <div class="boggle-board">
              ${b.grid.split('').map((ch, idx) => {
                const step = chain.indexOf(idx);
                return `
                  <button class="boggle-tile ${step >= 0 ? 'in-chain' : ''}" data-idx="${idx}" ${finished ? 'disabled' : ''}>
                    ${step >= 0 ? `<span class="step-num">${step + 1}</span>` : ''}
                    ${ch}
                  </button>
                `;
              }).join('')}
            </div>

            <div class="found-words-panel">
              <div class="current-word-bar">
                <span>${currentWord || '<span style="opacity:0.35; font-size:0.95rem;">Tap letters...</span>'}</span>
                <div style="display:flex; gap:6px;">
                  <button id="wh-clear" class="btn btn-cream btn-sm" ${!chain.length ? 'disabled' : ''}>Clear</button>
                  <button id="wh-submit" class="btn btn-primary btn-sm" ${chain.length < 3 ? 'disabled' : ''}>Submit ✓</button>
                </div>
              </div>

              <div style="font-size:0.9rem; font-weight:800; color:var(--ink-body);">${feedback}</div>

              ${finished ? `
                <div style="background:#ffffff; padding:14px; border-radius:14px; text-align:center;">
                  <div style="font-weight:900; font-size:1.15rem; margin-bottom:8px;">🎉 Round Banked! ${found.length} words • ${score} pts!</div>
                  <button id="wh-next-board" class="btn btn-gold">Next Letter Tray ▶</button>
                </div>
              ` : ''}

              <div class="found-chips">
                ${found.map(w => `<span class="found-chip ${w === b.bonus ? 'bonus-word' : ''}">${w === b.bonus ? '🌟 ' : ''}${w}</span>`).join('')}
              </div>
            </div>
          </div>
        `;

        container.querySelector('#wh-free').onclick = () => { window.ArcadeSFX.tap(); freeTap = true; chain = []; render(); };
        container.querySelector('#wh-adj').onclick = () => { window.ArcadeSFX.tap(); freeTap = false; chain = []; render(); };
        container.querySelector('#wh-zen').onclick = () => { window.ArcadeSFX.tap(); timedMode = false; startBoard(boardIdx); };
        container.querySelector('#wh-90').onclick = () => { window.ArcadeSFX.tap(); timedMode = true; startBoard(boardIdx); };
        container.querySelector('#wh-new').onclick = () => { window.ArcadeSFX.tap(); startBoard(boardIdx + 1); };

        const bankBtn = container.querySelector('#wh-bank');
        if (bankBtn) bankBtn.onclick = () => finishRound();
        const nb = container.querySelector('#wh-next-board');
        if (nb) nb.onclick = () => { window.ArcadeSFX.tap(); startBoard(boardIdx + 1); };

        container.querySelector('#wh-clear').onclick = () => { window.ArcadeSFX.tap(); chain = []; render(); };
        container.querySelector('#wh-submit').onclick = () => submitWord();
        container.querySelectorAll('.boggle-tile').forEach(btn => {
          btn.onclick = () => tapCell(Number(btn.dataset.idx));
        });
      }

      startBoard(0);
      return {
        destroy() {
          stopTimer();
        }
      };
    }
  };
})();

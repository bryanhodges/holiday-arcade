/* ==========================================================================
   GAME 10: Holiday Secret Code Word (Wordle-Style — 4-Letter Explorer & 5-Letter Challenger)
   ========================================================================== */
(function () {
  const ROWS_KB = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
  ];

  function evaluateGuess(guess, target) {
    const len = target.length;
    const res = Array(len).fill('absent');
    const remain = {};
    for (let i = 0; i < len; i++) {
      if (guess[i] === target[i]) {
        res[i] = 'correct';
      } else {
        remain[target[i]] = (remain[target[i]] || 0) + 1;
      }
    }
    for (let i = 0; i < len; i++) {
      if (res[i] === 'correct') continue;
      const ch = guess[i];
      if (remain[ch] > 0) {
        res[i] = 'present';
        remain[ch]--;
      }
    }
    return res;
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['word-guess'] = {
    id: 'word-guess',
    mount(container, store) {
      let tier = store.getActiveProfile().ageTier; // explorer = 4 letters, challenger = 5 letters
      let current = null;
      let guesses = []; // [{ word, evals }]
      let draft = '';
      let showClue = tier === 'explorer';
      let status = 'playing'; // 'playing' | 'won' | 'lost'
      let msg = '';

      function newPuzzle() {
        const pool = tier === 'explorer' ? window.ArcadeContent.WORDLE_4 : window.ArcadeContent.WORDLE_5;
        current = pool[Math.floor(Math.random() * pool.length)];
        guesses = [];
        draft = '';
        showClue = tier === 'explorer';
        status = 'playing';
        msg = tier === 'explorer'
          ? 'Spell a 4-letter word and tap ENTER! Green = Right Spot, Gold = Wrong Spot!'
          : 'Guess the 5-letter holiday word in 6 tries! Green = Right Spot, Gold = Wrong Spot!';
        render();
      }

      function pressKey(k) {
        if (status !== 'playing') return;
        const len = current.word.length;
        if (k === '⌫' || k === 'BACKSPACE') {
          if (draft.length > 0) {
            window.ArcadeSFX.tap();
            draft = draft.slice(0, -1);
            render();
          }
          return;
        }
        if (k === 'ENTER') {
          if (draft.length < len) {
            window.ArcadeSFX.wrong();
            msg = `Type ${len} letters first, then tap ENTER!`;
            render();
            return;
          }
          const evals = evaluateGuess(draft, current.word);
          guesses.push({ word: draft, evals });
          const won = draft === current.word;
          draft = '';
          if (won) {
            status = 'won';
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(75);
            const bonus = (7 - guesses.length) * 15;
            const pts = (tier === 'challenger' ? 105 : 85) + bonus;
            store.awardPoints(store.getActiveProfile().id, pts, { gameId: 'word-guess', won: true });
            msg = `🎉 Brilliant! You cracked ${current.word} in ${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}!`;
          } else if (guesses.length >= 6) {
            status = 'lost';
            window.ArcadeSFX.wrong();
            store.awardPoints(store.getActiveProfile().id, 30, { gameId: 'word-guess', won: false });
            msg = `Nice effort! The secret word was ${current.word}.`;
          } else {
            window.ArcadeSFX.flip();
            msg = `${6 - guesses.length} guesses left!`;
          }
          render();
          return;
        }
        if (/^[A-Z]$/.test(k) && draft.length < len) {
          window.ArcadeSFX.tap();
          draft += k;
          render();
        }
      }

      function onKeyDown(e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        const k = e.key.toUpperCase();
        if (k === 'BACKSPACE' || k === 'ENTER' || /^[A-Z]$/.test(k)) {
          e.preventDefault();
          pressKey(k);
        }
      }
      window.addEventListener('keydown', onKeyDown);

      function render() {
        const len = current.word.length;
        const keyStates = {};
        const rankOrder = { absent: 1, present: 2, correct: 3 };
        for (const g of guesses) {
          for (let i = 0; i < len; i++) {
            const ch = g.word[i];
            const st = g.evals[i];
            if (!keyStates[ch] || rankOrder[st] > rankOrder[keyStates[ch]]) {
              keyStates[ch] = st;
            }
          }
        }

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="wg-4" class="seg-btn ${tier === 'explorer' ? 'active' : ''}">4-Letter (Ages 7–8)</button>
              <button id="wg-5" class="seg-btn ${tier === 'challenger' ? 'active' : ''}">5-Letter (Ages 9–11)</button>
            </div>
            <button id="wg-clue" class="btn ${showClue ? 'btn-gold' : 'btn-cream'} btn-sm">💡 ${showClue ? 'Clue Shown' : 'Show Clue'}</button>
            <button id="wg-speak" class="btn btn-cream btn-sm">🔊 Read Hint</button>
            <button id="wg-new" class="btn btn-secondary btn-sm">New Word</button>
          </div>

          ${showClue ? `
            <div class="clue-card" style="margin:0 auto;">
              <div class="clue-cat">${current.icon ? current.icon + ' Picture Clue' : current.cat}</div>
              <div class="clue-text">${current.icon ? current.icon + ' ' : ''}${current.hint}</div>
            </div>
          ` : ''}

          <div style="text-align:center; font-weight:800; font-size:0.92rem; color:var(--ink-body);">${msg}</div>

          <div class="wordle-board">
            ${Array.from({ length: 6 }, (_, r) => {
              const g = guesses[r];
              const isDraftRow = !g && r === guesses.length && status === 'playing';
              return `
                <div class="wordle-row">
                  ${Array.from({ length: len }, (__, c) => {
                    const ch = g ? g.word[c] : (isDraftRow ? (draft[c] || '') : '');
                    const cls = g ? `st-${g.evals[c]}` : '';
                    return `<div class="wordle-cell ${cls}">${ch}</div>`;
                  }).join('')}
                </div>
              `;
            }).join('')}
          </div>

          ${status !== 'playing' ? `
            <div style="text-align:center;">
              <button id="wg-again" class="btn btn-gold btn-lg">Play Next Secret Word ▶</button>
            </div>
          ` : `
            <div style="display:flex; flex-direction:column; align-items:center; gap:6px;">
              ${ROWS_KB.map(row => `
                <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap;">
                  ${row.map(k => {
                    const st = keyStates[k];
                    const bg = st === 'correct' ? 'background:var(--success);color:#fff;'
                      : st === 'present' ? 'background:var(--gold);color:var(--gold-fg);'
                      : st === 'absent' ? 'background:hsl(200,14%,62%);color:#fff;opacity:0.65;' : '';
                    const wide = k.length > 1 ? 'width:auto; padding:0 12px; font-size:0.85rem;' : '';
                    return `<button class="key-tile wg-key" data-k="${k}" style="${bg}${wide}">${k}</button>`;
                  }).join('')}
                </div>
              `).join('')}
            </div>
          `}
        `;

        container.querySelector('#wg-4').onclick = () => { window.ArcadeSFX.tap(); tier = 'explorer'; newPuzzle(); };
        container.querySelector('#wg-5').onclick = () => { window.ArcadeSFX.tap(); tier = 'challenger'; newPuzzle(); };
        container.querySelector('#wg-clue').onclick = () => { window.ArcadeSFX.tap(); showClue = !showClue; render(); };
        container.querySelector('#wg-speak').onclick = () => {
          showClue = true;
          render();
          window.ArcadeSFX.speak(`${len} letter word hint: ${current.hint}`);
        };
        container.querySelector('#wg-new').onclick = () => { window.ArcadeSFX.tap(); newPuzzle(); };
        const ag = container.querySelector('#wg-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); newPuzzle(); };

        container.querySelectorAll('.wg-key').forEach(b => {
          b.onclick = () => pressKey(b.dataset.k);
        });
      }

      newPuzzle();
      return {
        destroy() {
          window.removeEventListener('keydown', onKeyDown);
          window.ArcadeSFX.stopSpeak();
        }
      };
    }
  };
})();

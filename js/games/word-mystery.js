/* ==========================================================================
   GAME 5: Snowglobe / Starlight Word Mystery (Reading Clue + Spelling Quest)
   ========================================================================== */
(function () {
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['word-mystery'] = {
    id: 'word-mystery',
    mount(container, store) {
      let tier = store.getActiveProfile().ageTier;
      let usedWords = new Set();
      let current = null;
      let guessed = new Set();
      let lives = 7;
      let usedHelper = false;
      let state = 'playing'; // 'playing' | 'won' | 'lost'

      function pickWord() {
        const season = store.getSeason();
        let pool = window.ArcadeContent.WORD_MYSTERIES.filter(
          x => x.season === season && x.tier === tier && !usedWords.has(x.word)
        );
        if (!pool.length) {
          usedWords.clear();
          pool = window.ArcadeContent.WORD_MYSTERIES.filter(x => x.season === season && x.tier === tier);
        }
        current = pool[Math.floor(Math.random() * pool.length)];
        usedWords.add(current.word);
        guessed = new Set();
        lives = 7;
        usedHelper = false;
        state = 'playing';
        render();
      }

      function guessLetter(ch) {
        if (state !== 'playing' || guessed.has(ch)) return;
        guessed.add(ch);
        if (current.word.includes(ch)) {
          const allDone = current.word.split('').every(c => guessed.has(c));
          if (allDone) {
            state = 'won';
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(65);
            const base = (tier === 'challenger' ? 95 : 80) + lives * 5 - (usedHelper ? 15 : 0);
            store.awardPoints(store.getActiveProfile().id, Math.max(40, base), { gameId: 'word-mystery', won: true });
          } else {
            window.ArcadeSFX.correct(2);
          }
        } else {
          lives--;
          if (lives <= 0) {
            lives = 0;
            state = 'lost';
            window.ArcadeSFX.wrong();
            store.awardPoints(store.getActiveProfile().id, 25, { gameId: 'word-mystery', won: false });
          } else {
            window.ArcadeSFX.wrong();
          }
        }
        render();
      }

      function revealOneLetter() {
        if (state !== 'playing') return;
        const hidden = current.word.split('').filter(c => !guessed.has(c));
        if (!hidden.length) return;
        usedHelper = true;
        const pick = hidden[Math.floor(Math.random() * hidden.length)];
        guessLetter(pick);
      }

      function onKeyDown(e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        const k = (e.key || '').toUpperCase();
        if (k.length === 1 && k >= 'A' && k <= 'Z') {
          guessLetter(k);
        }
      }
      window.addEventListener('keydown', onKeyDown);

      function render() {
        const season = store.getSeason();
        const lifeFull = season === 'christmas' ? '⛄' : '🚀';
        const lifeEmpty = '💨';

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="wm-exp" class="seg-btn ${tier === 'explorer' ? 'active' : ''}">Explorer (7–8)</button>
              <button id="wm-cha" class="seg-btn ${tier === 'challenger' ? 'active' : ''}">Challenger (9–11)</button>
            </div>
            <button id="wm-speak" class="btn btn-cream btn-sm">🔊 Read Clue</button>
            <button id="wm-reveal" class="btn btn-cream btn-sm" ${state !== 'playing' ? 'disabled' : ''}>✨ Reveal 1 Letter</button>
            <button id="wm-skip" class="btn btn-secondary btn-sm">New Word</button>
          </div>

          <div class="mystery-word-stage">
            <div class="clue-card">
              <div class="clue-cat">${current.cat} • ${current.word.length} Letters</div>
              <div class="clue-text">“${current.clue}”</div>
            </div>

            <div class="energy-meter-bar" aria-label="${lives} chances remaining">
              ${Array.from({ length: 7 }, (_, i) => `<span>${i < lives ? lifeFull : lifeEmpty}</span>`).join('')}
              <span class="hud-badge" style="font-size:0.85rem;">${lives} left</span>
            </div>

            <div class="word-slots">
              ${current.word.split('').map(ch => {
                const show = guessed.has(ch) || state === 'lost';
                return `<div class="letter-slot ${guessed.has(ch) ? 'revealed' : ''}">${show ? ch : ''}</div>`;
              }).join('')}
            </div>

            ${state !== 'playing' ? `
              <div style="text-align:center;">
                <div style="font-weight:900; font-size:1.25rem; margin-bottom:10px;">
                  ${state === 'won' ? `🎉 Spot on! The mystery word is ${current.word}!` : `Good try! The word was ${current.word}.`}
                </div>
                <button id="wm-next" class="btn btn-gold btn-lg">Next Mystery Word ▶</button>
              </div>
            ` : `
              <div class="keyboard-grid">
                ${LETTERS.map(ch => {
                  const used = guessed.has(ch);
                  const cls = !used ? '' : current.word.includes(ch) ? 'hit' : 'miss';
                  return `<button class="key-tile ${cls}" data-ch="${ch}" ${used ? 'disabled' : ''}>${ch}</button>`;
                }).join('')}
              </div>
            `}
          </div>
        `;

        container.querySelector('#wm-exp').onclick = () => { window.ArcadeSFX.tap(); tier = 'explorer'; pickWord(); };
        container.querySelector('#wm-cha').onclick = () => { window.ArcadeSFX.tap(); tier = 'challenger'; pickWord(); };
        container.querySelector('#wm-speak').onclick = () => {
          window.ArcadeSFX.speak(`${current.cat}. ${current.word.length} letters. ${current.clue}`);
        };
        container.querySelector('#wm-reveal').onclick = () => { window.ArcadeSFX.tap(); revealOneLetter(); };
        container.querySelector('#wm-skip').onclick = () => { window.ArcadeSFX.tap(); pickWord(); };
        const nxt = container.querySelector('#wm-next');
        if (nxt) nxt.onclick = () => { window.ArcadeSFX.tap(); pickWord(); };

        container.querySelectorAll('.key-tile').forEach(b => {
          b.onclick = () => guessLetter(b.dataset.ch);
        });
      }

      pickWord();
      return {
        destroy() {
          window.removeEventListener('keydown', onKeyDown);
          window.ArcadeSFX.stopSpeak();
        }
      };
    }
  };
})();

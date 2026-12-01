/* ==========================================================================
   GAME 6: Mystery Tales: Reading Detective (Comprehension, Vocab & Inference)
   ========================================================================== */
(function () {
  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['reading-detective'] = {
    id: 'reading-detective',
    mount(container, store) {
      const stories = window.ArcadeContent.DETECTIVE_STORIES;
      const initSeason = store.getSeason();
      const firstMatchIdx = stories.findIndex(
        s => s.season === initSeason && s.tier === store.getActiveProfile().ageTier
      );
      let storyIdx = firstMatchIdx >= 0 ? firstMatchIdx : 0;
      let largeText = false;
      let showClues = false;
      let answers = {}; // qIdx -> chosen option
      let caseCompleted = new Set();

      function loadCase(idx) {
        storyIdx = ((idx % stories.length) + stories.length) % stories.length;
        answers = {};
        showClues = false;
        render();
      }

      function formatParagraph(text) {
        if (showClues) {
          return text.replace(/\{([^}]+)\}/g, '<span class="clue-highlight">$1</span>');
        }
        return text.replace(/\{([^}]+)\}/g, '$1');
      }

      function pickAnswer(qIdx, optIdx) {
        const st = stories[storyIdx];
        if (answers[qIdx] !== undefined) return;
        answers[qIdx] = optIdx;
        const right = optIdx === st.questions[qIdx].answer;
        if (right) {
          window.ArcadeSFX.correct(qIdx + 1);
        } else {
          window.ArcadeSFX.wrong();
        }

        if (Object.keys(answers).length === st.questions.length) {
          let correctCount = 0;
          st.questions.forEach((q, i) => {
            if (answers[i] === q.answer) correctCount++;
          });
          if (!caseCompleted.has(st.id)) {
            caseCompleted.add(st.id);
            const pts = correctCount === 3 ? (st.tier === 'challenger' ? 140 : 120) : correctCount * 35 + 15;
            if (correctCount >= 2) {
              window.ArcadeSFX.win();
              window.ArcadeFX.celebrate(70);
            }
            store.awardPoints(store.getActiveProfile().id, pts, {
              gameId: 'reading-detective',
              won: correctCount >= 2
            });
          }
        }
        render();
      }

      function render() {
        const st = stories[storyIdx];
        const answeredAll = Object.keys(answers).length === st.questions.length;
        let scoreCount = 0;
        st.questions.forEach((q, i) => {
          if (answers[i] === q.answer) scoreCount++;
        });

        container.innerHTML = `
          <div class="mode-toolbar">
            <button id="rd-prev" class="btn btn-cream btn-sm">◀ Prev Case</button>
            <span class="hud-badge">${st.icon} Case ${storyIdx + 1} of ${stories.length} (${st.tier === 'explorer' ? 'Ages 7–8' : 'Ages 9–11'})</span>
            <button id="rd-next" class="btn btn-cream btn-sm">Next Case ▶</button>
            <button id="rd-font" class="btn ${largeText ? 'btn-gold' : 'btn-cream'} btn-sm">Aa Reader Size</button>
            <button id="rd-clues" class="btn ${showClues ? 'btn-gold' : 'btn-cream'} btn-sm">🔍 Highlight Clues</button>
            <button id="rd-speak" class="btn btn-primary btn-sm">🔊 Read to Me</button>
            <button id="rd-stop" class="btn btn-cream btn-sm">⏹</button>
          </div>

          <div class="detective-layout">
            <article class="story-sheet ${largeText ? 'large-text' : ''}">
              <h2>${st.icon} ${st.title}</h2>
              ${st.story.map(p => `<p style="margin:0 0 12px;">${formatParagraph(p)}</p>`).join('')}
            </article>

            <div class="questions-column">
              ${st.questions.map((qObj, qIdx) => {
                const chosen = answers[qIdx];
                return `
                  <div class="q-box">
                    <div style="font-weight:900; font-size:0.96rem;">🕵️ Clue #${qIdx + 1}: ${qObj.q}</div>
                    ${qObj.options.map((opt, oIdx) => {
                      let cls = '';
                      if (chosen !== undefined) {
                        if (oIdx === qObj.answer) cls = 'correct';
                        else if (oIdx === chosen) cls = 'wrong';
                      }
                      return `<button class="q-option ${cls}" data-q="${qIdx}" data-o="${oIdx}" ${chosen !== undefined ? 'disabled' : ''}>${opt}</button>`;
                    }).join('')}
                  </div>
                `;
              }).join('')}

              ${answeredAll ? `
                <div class="q-box" style="text-align:center; background:#ffffff;">
                  <div style="font-weight:900; font-size:1.15rem;">
                    ${scoreCount === 3 ? '🏆 Master Detective! 3/3 Clues Solved!' : `🔍 Case Closed: ${scoreCount}/3 Clues Right!`}
                  </div>
                  <button id="rd-next-case" class="btn btn-gold">Open Next Mystery Case ▶</button>
                </div>
              ` : ''}
            </div>
          </div>
        `;

        container.querySelector('#rd-prev').onclick = () => { window.ArcadeSFX.stopSpeak(); window.ArcadeSFX.tap(); loadCase(storyIdx - 1); };
        container.querySelector('#rd-next').onclick = () => { window.ArcadeSFX.stopSpeak(); window.ArcadeSFX.tap(); loadCase(storyIdx + 1); };
        container.querySelector('#rd-font').onclick = () => { window.ArcadeSFX.tap(); largeText = !largeText; render(); };
        container.querySelector('#rd-clues').onclick = () => { window.ArcadeSFX.tap(); showClues = !showClues; render(); };
        container.querySelector('#rd-speak').onclick = () => {
          const cleanStory = st.story.map(s => s.replace(/[{}]/g, '')).join(' ');
          window.ArcadeSFX.speak(`${st.title}. ${cleanStory}`);
        };
        container.querySelector('#rd-stop').onclick = () => window.ArcadeSFX.stopSpeak();

        container.querySelectorAll('.q-option').forEach(b => {
          b.onclick = () => pickAnswer(Number(b.dataset.q), Number(b.dataset.o));
        });

        const nc = container.querySelector('#rd-next-case');
        if (nc) nc.onclick = () => { window.ArcadeSFX.stopSpeak(); window.ArcadeSFX.tap(); loadCase(storyIdx + 1); };
      }

      render();
      return {
        destroy() {
          window.ArcadeSFX.stopSpeak();
        }
      };
    }
  };
})();

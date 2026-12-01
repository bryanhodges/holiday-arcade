/* ==========================================================================
   GAME 3: Sleigh / Rocket Math Blitz (1P 60s Combo Rush + 2P Sibling Tug-of-War!)
   ========================================================================== */
(function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function makeProblem(tier) {
    let text = '';
    let ans = 0;

    if (tier === 'explorer') {
      const kind = randInt(1, 4);
      if (kind === 1) {
        const a = randInt(5, 28);
        const b = randInt(4, 24);
        ans = a + b;
        text = `${a} + ${b} = ?`;
      } else if (kind === 2) {
        const b = randInt(4, 19);
        ans = randInt(5, 25);
        const a = ans + b;
        text = `${a} − ${b} = ?`;
      } else if (kind === 3) {
        const mults = [2, 3, 4, 5, 10];
        const a = mults[randInt(0, mults.length - 1)];
        const b = randInt(2, 9);
        ans = a * b;
        text = `${a} × ${b} = ?`;
      } else {
        const a = randInt(6, 16);
        ans = randInt(4, 15);
        const sum = a + ans;
        text = `${a} + ? = ${sum}`;
      }
    } else {
      const kind = randInt(1, 4);
      if (kind === 1) {
        const a = randInt(4, 12);
        const b = randInt(4, 12);
        ans = a * b;
        text = `${a} × ${b} = ?`;
      } else if (kind === 2) {
        const b = randInt(3, 12);
        ans = randInt(3, 12);
        const a = b * ans;
        text = `${a} ÷ ${b} = ?`;
      } else if (kind === 3) {
        const a = randInt(3, 9);
        const b = randInt(3, 8);
        const c = randInt(5, 19);
        ans = a * b + c;
        text = `(${a} × ${b}) + ${c}`;
      } else {
        const denoms = [2, 3, 4, 5];
        const d = denoms[randInt(0, denoms.length - 1)];
        ans = randInt(4, 14);
        const whole = d * ans;
        text = `1/${d} of ${whole} = ?`;
      }
    }

    const choices = new Set([ans]);
    const offsets = [-10, -4, -3, -2, -1, 1, 2, 3, 4, 6, 10];
    while (choices.size < 4) {
      const off = offsets[randInt(0, offsets.length - 1)];
      const cand = ans + off;
      if (cand >= 0 && cand !== ans) choices.add(cand);
    }
    const arr = Array.from(choices).sort(() => Math.random() - 0.5);
    return { text, ans, choices: arr };
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['math-blitz'] = {
    id: 'math-blitz',
    mount(container, store) {
      const p1Init = store.getActiveProfile();
      let mode = '1p'; // '1p' | '2p'
      let soloTier = p1Init.ageTier;

      // 1P state
      let running = false;
      let finished = false;
      let timeLeft = 60;
      let score = 0;
      let solved = 0;
      let combo = 0;
      let prob1 = makeProblem(soloTier);
      let timerId = null;

      // 2P Tug state (-6 = P1 Wins, +6 = P2 Wins)
      let ropePos = 0;
      let tugWinner = null;
      let p1Prob = null;
      let p2Prob = null;
      let p1LockUntil = 0;
      let p2LockUntil = 0;

      function clearTimers() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startSolo() {
        clearTimers();
        running = true;
        finished = false;
        timeLeft = 60;
        score = 0;
        solved = 0;
        combo = 0;
        prob1 = makeProblem(soloTier);
        timerId = setInterval(() => {
          timeLeft--;
          if (timeLeft <= 0) {
            timeLeft = 0;
            endSolo();
          } else {
            const el = container.querySelector('#blitz-timer');
            if (el) el.textContent = `${timeLeft}s`;
          }
        }, 1000);
        render();
      }

      function endSolo() {
        clearTimers();
        running = false;
        finished = true;
        const p1 = store.getActiveProfile();
        if (score > 0) {
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(70);
          const pts = Math.max(40, Math.min(260, Math.round(score * 0.55)));
          store.awardPoints(p1.id, pts, { gameId: 'math-blitz', won: solved >= 5 });
        }
        render();
      }

      function answerSolo(val) {
        if (!running) return;
        if (val === prob1.ans) {
          combo++;
          solved++;
          const mult = combo >= 8 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1;
          score += (soloTier === 'challenger' ? 28 : 22) * mult;
          if (combo % 5 === 0) timeLeft = Math.min(75, timeLeft + 3);
          window.ArcadeSFX.correct(combo);
          prob1 = makeProblem(soloTier);
        } else {
          combo = 0;
          window.ArcadeSFX.wrong();
          prob1 = makeProblem(soloTier);
        }
        render();
      }

      function startTug() {
        clearTimers();
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile() || p1;
        ropePos = 0;
        tugWinner = null;
        p1LockUntil = 0;
        p2LockUntil = 0;
        p1Prob = makeProblem(p1.ageTier);
        p2Prob = makeProblem(p2.ageTier);
        render();
      }

      function answerTug(side, val) {
        if (tugWinner) return;
        const now = Date.now();
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        if (!p2) return;

        if (side === 1) {
          if (now < p1LockUntil) return;
          if (val === p1Prob.ans) {
            ropePos -= 1;
            window.ArcadeSFX.correct(2);
            p1Prob = makeProblem(p1.ageTier);
          } else {
            window.ArcadeSFX.wrong();
            p1LockUntil = now + 1100;
            setTimeout(() => render(), 1120);
          }
        } else {
          if (now < p2LockUntil) return;
          if (val === p2Prob.ans) {
            ropePos += 1;
            window.ArcadeSFX.correct(2);
            p2Prob = makeProblem(p2.ageTier);
          } else {
            window.ArcadeSFX.wrong();
            p2LockUntil = now + 1100;
            setTimeout(() => render(), 1120);
          }
        }

        if (ropePos <= -6) {
          tugWinner = 1;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(80);
          store.recordDuelResult(p1.id, p2.id, p1.id, 'math-blitz', 150, 50);
        } else if (ropePos >= 6) {
          tugWinner = 2;
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(80);
          store.recordDuelResult(p1.id, p2.id, p2.id, 'math-blitz', 150, 50);
        }
        render();
      }

      function render() {
        const season = store.getSeason();
        const sledIcon = season === 'christmas' ? '🛷' : '🚀';
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();

        if (mode === '2p' && p2) {
          const pct = 50 + (ropePos / 6) * 44;
          const now = Date.now();
          const p1Frozen = now < p1LockUntil;
          const p2Frozen = now < p2LockUntil;

          container.innerHTML = `
            <div class="mode-toolbar">
              <div class="seg-group">
                <button id="mb-1p" class="seg-btn">1P 60s Blitz</button>
                <button id="mb-2p" class="seg-btn active">2P Tug-of-War</button>
              </div>
              <button id="mb-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>
              <button id="mb-tabletop" class="btn ${store.data.tabletopMode ? 'btn-gold' : 'btn-cream'} btn-sm">🔄 Tabletop 180°</button>
              <button id="mb-tug-reset" class="btn btn-secondary btn-sm">Restart Tug</button>
            </div>

            <div class="tug-track-wrap">
              <div style="display:flex; justify-content:space-between; font-weight:900; font-size:0.9rem;">
                <span>⬅️ ${p1.avatar} ${p1.name} (${p1.age ? 'Age ' + p1.age : (p1.ageTier === 'explorer' ? 'Ages 7–8' : 'Ages 9–11')})</span>
                <span>(${p2.age ? 'Age ' + p2.age : (p2.ageTier === 'explorer' ? 'Ages 7–8' : 'Ages 9–11')}) ${p2.name} ${p2.avatar} ➡️</span>
              </div>
              <div class="tug-bar">
                <div class="tug-center-mark"></div>
                <div class="tug-sled" style="left:${pct}%">${sledIcon}</div>
              </div>
              <div style="text-align:center; font-size:0.82rem; opacity:0.82;">
                Fair Sibling Match: Each player gets math problems matched to their own profile's age tier!
              </div>
            </div>

            ${tugWinner ? `
              <div style="text-align:center; padding:18px;">
                <h2 style="margin:0 0 12px; font-size:1.6rem;">🏆 ${tugWinner === 1 ? p1.name : p2.name} pulls the ${season === 'christmas' ? 'Sleigh' : 'Rocket'} across the finish line!</h2>
                <button id="mb-tug-again" class="btn btn-gold btn-lg">Rematch Tug-of-War!</button>
              </div>
            ` : `
              <div class="${store.data.tabletopMode ? 'tabletop-stack' : 'tug-duel-grid'}">
                ${store.data.tabletopMode ? `
                  <div class="tug-panel tabletop-flipped">
                    <div style="font-weight:900;">${p2.avatar} ${p2.name} ${p2Frozen ? '❄️ Frozen 1s!' : ''}</div>
                    <div class="tug-eq">${p2Prob.text}</div>
                    <div class="tug-choices">
                      ${p2Prob.choices.map(c => `<button class="btn btn-gold p2-ans" data-val="${c}" ${p2Frozen ? 'disabled' : ''}>${c}</button>`).join('')}
                    </div>
                  </div>
                  <div class="tug-panel">
                    <div style="font-weight:900;">${p1.avatar} ${p1.name} ${p1Frozen ? '❄️ Frozen 1s!' : ''}</div>
                    <div class="tug-eq">${p1Prob.text}</div>
                    <div class="tug-choices">
                      ${p1Prob.choices.map(c => `<button class="btn btn-primary p1-ans" data-val="${c}" ${p1Frozen ? 'disabled' : ''}>${c}</button>`).join('')}
                    </div>
                  </div>
                ` : `
                  <div class="tug-panel">
                    <div style="font-weight:900;">${p1.avatar} ${p1.name} ${p1Frozen ? '❄️ Frozen 1s!' : ''}</div>
                    <div class="tug-eq">${p1Prob.text}</div>
                    <div class="tug-choices">
                      ${p1Prob.choices.map(c => `<button class="btn btn-primary p1-ans" data-val="${c}" ${p1Frozen ? 'disabled' : ''}>${c}</button>`).join('')}
                    </div>
                  </div>
                  <div class="tug-panel">
                    <div style="font-weight:900;">${p2.avatar} ${p2.name} ${p2Frozen ? '❄️ Frozen 1s!' : ''}</div>
                    <div class="tug-eq">${p2Prob.text}</div>
                    <div class="tug-choices">
                      ${p2Prob.choices.map(c => `<button class="btn btn-gold p2-ans" data-val="${c}" ${p2Frozen ? 'disabled' : ''}>${c}</button>`).join('')}
                    </div>
                  </div>
                `}
              </div>
            `}
          `;

          container.querySelector('#mb-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; render(); };
          container.querySelector('#mb-tug-reset').onclick = () => { window.ArcadeSFX.tap(); startTug(); };
          container.querySelector('#mb-pick-p2').onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => startTug());
          container.querySelector('#mb-tabletop').onclick = () => { window.ArcadeSFX.tap(); store.toggleTabletop(); render(); };
          const ag = container.querySelector('#mb-tug-again');
          if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); startTug(); };

          container.querySelectorAll('.p1-ans').forEach(b => { b.onclick = () => answerTug(1, Number(b.dataset.val)); });
          container.querySelectorAll('.p2-ans').forEach(b => { b.onclick = () => answerTug(2, Number(b.dataset.val)); });
          return;
        }

        // Solo 60s Blitz UI
        const mult = combo >= 8 ? 4 : combo >= 5 ? 3 : combo >= 3 ? 2 : 1;
        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="mb-1p" class="seg-btn active">1P 60s Blitz</button>
              <button id="mb-2p" class="seg-btn" ${!p2 ? 'disabled' : ''}>2P Tug-of-War</button>
            </div>
            <div class="seg-group">
              <button id="mb-exp" class="seg-btn ${soloTier === 'explorer' ? 'active' : ''}">Explorer (7–8)</button>
              <button id="mb-cha" class="seg-btn ${soloTier === 'challenger' ? 'active' : ''}">Challenger (9–11)</button>
            </div>
          </div>

          <div class="hud-strip">
            <div class="hud-stat">⏱️ Time: <span id="blitz-timer" class="hud-badge">${timeLeft}s</span></div>
            <div class="hud-stat">🔥 Combo: <span class="hud-badge">${combo} (x${mult})</span></div>
            <div class="hud-stat">⭐ Score: <span class="hud-badge">${score}</span></div>
          </div>

          <div class="blitz-solo-box">
            ${!running && !finished ? `
              <div style="text-align:center; max-width:460px;">
                <div style="font-size:3rem; margin-bottom:6px;">${sledIcon}</div>
                <h2 style="margin:0 0 8px;">Ready for ${season === 'christmas' ? 'Sleigh Fuel' : 'Rocket Fuel'} Math Blitz?</h2>
                <p style="margin:0 0 16px; color:var(--ink-body);">Solve as many equations as you can in 60 seconds! Every 5-answer streak adds +3 bonus seconds!</p>
                <button id="mb-start" class="btn btn-primary btn-lg">Start 60s Blitz!</button>
              </div>
            ` : finished ? `
              <div style="text-align:center;">
                <div style="font-size:3rem;">🎉</div>
                <h2 style="margin:6px 0;">Time's Up! You solved ${solved} problems!</h2>
                <p style="font-weight:800; font-size:1.15rem;">Final Blitz Score: ${score}</p>
                <button id="mb-again" class="btn btn-gold btn-lg">Play Another Run!</button>
              </div>
            ` : `
              <div class="equation-banner">${prob1.text}</div>
              <div class="choice-grid-4">
                ${prob1.choices.map(c => `
                  <button class="btn btn-primary choice-btn solo-ans" data-val="${c}">${c}</button>
                `).join('')}
              </div>
            `}
          </div>
        `;

        const b2p = container.querySelector('#mb-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; startTug(); };
        container.querySelector('#mb-exp').onclick = () => { window.ArcadeSFX.tap(); soloTier = 'explorer'; clearTimers(); running = false; finished = false; render(); };
        container.querySelector('#mb-cha').onclick = () => { window.ArcadeSFX.tap(); soloTier = 'challenger'; clearTimers(); running = false; finished = false; render(); };

        const st = container.querySelector('#mb-start');
        if (st) st.onclick = () => { window.ArcadeSFX.tap(); startSolo(); };
        const ag = container.querySelector('#mb-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); startSolo(); };

        container.querySelectorAll('.solo-ans').forEach(b => {
          b.onclick = () => answerSolo(Number(b.dataset.val));
        });
      }

      render();
      return {
        destroy() {
          clearTimers();
        }
      };
    }
  };
})();

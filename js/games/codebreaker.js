/* ==========================================================================
   GAME 19: Ornament Codebreaker (Mastermind Deductive Logic — 3 Difficulty Tiers!)
   ========================================================================== */
(function () {
  const PALETTES = {
    christmas: ['🔴', '🟢', '🟡', '🔵', '⚪', '🟠', '🎁'],
    newyear: ['🌟', '💎', '🔥', '🍀', '🪩', '🚀', '👑']
  };

  function evaluateSecret(guess, secret) {
    let exact = 0;
    const remG = [];
    const remS = [];
    for (let i = 0; i < secret.length; i++) {
      if (guess[i] === secret[i]) exact++;
      else {
        remG.push(guess[i]);
        remS.push(secret[i]);
      }
    }
    let misplaced = 0;
    for (const g of remG) {
      const idx = remS.indexOf(g);
      if (idx >= 0) {
        misplaced++;
        remS.splice(idx, 1);
      }
    }
    return { exact, misplaced };
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['codebreaker'] = {
    id: 'codebreaker',
    mount(container, store) {
      let tier = store.getActiveProfile().ageTier === 'challenger' ? 'challenger' : 'explorer'; // explorer | challenger | master
      const maxTurns = 8;
      let secret = [];
      let history = [];
      let draft = [];
      let activeSlot = 0;
      let state = 'playing'; // playing | won | lost
      let msg = '';

      function getConfig() {
        if (tier === 'explorer') return { slots: 4, colors: 5, allowDup: false, pts: 105 };
        if (tier === 'challenger') return { slots: 4, colors: 6, allowDup: true, pts: 150 };
        return { slots: 5, colors: 7, allowDup: true, pts: 210 };
      }

      function startPuzzle() {
        const cfg = getConfig();
        const pool = [...Array(cfg.colors).keys()];
        secret = [];
        if (!cfg.allowDup) {
          pool.sort(() => Math.random() - 0.5);
          secret = pool.slice(0, cfg.slots);
        } else {
          for (let i = 0; i < cfg.slots; i++) {
            secret.push(Math.floor(Math.random() * cfg.colors));
          }
        }
        history = [];
        draft = Array(cfg.slots).fill(null);
        activeSlot = 0;
        state = 'playing';
        msg = cfg.allowDup
          ? `Crack the ${cfg.slots}-peg code! (Duplicates ARE allowed • 🎯 = Right Spot, 🔄 = Wrong Spot)`
          : `Crack the ${cfg.slots}-peg code! (No duplicate colors • 🎯 = Right Spot, 🔄 = Wrong Spot)`;
        render();
      }

      function pickColor(colorIdx) {
        if (state !== 'playing') return;
        window.ArcadeSFX.tap();
        draft[activeSlot] = colorIdx;
        const cfg = getConfig();
        const nextEmpty = draft.findIndex((v, i) => i > activeSlot && v === null);
        if (nextEmpty >= 0) activeSlot = nextEmpty;
        else if (activeSlot < cfg.slots - 1) activeSlot++;
        render();
      }

      function submitGuess() {
        if (state !== 'playing' || draft.some(x => x === null)) {
          window.ArcadeSFX.wrong();
          msg = 'Fill every slot in the row before testing your code!';
          render();
          return;
        }
        const cfg = getConfig();
        const fb = evaluateSecret(draft, secret);
        history.push({ guess: [...draft], fb });

        if (fb.exact === cfg.slots) {
          state = 'won';
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(85);
          const speedBonus = (maxTurns - history.length) * 12;
          store.awardPoints(store.getActiveProfile().id, cfg.pts + speedBonus, { gameId: 'codebreaker', won: true });
          msg = `🏆 CODE CRACKED in ${history.length} ${history.length === 1 ? 'try' : 'tries'}! Mastermind!`;
        } else if (history.length >= maxTurns) {
          state = 'lost';
          window.ArcadeSFX.wrong();
          store.awardPoints(store.getActiveProfile().id, 35, { gameId: 'codebreaker', won: false });
          msg = 'Out of attempts! Check out the secret vault code below!';
        } else {
          window.ArcadeSFX.correct(fb.exact + 1);
          draft = Array(cfg.slots).fill(null);
          activeSlot = 0;
          msg = `🎯 ${fb.exact} Exact Spot • 🔄 ${fb.misplaced} Right Symbol, Wrong Spot`;
        }
        render();
      }

      function giveHint() {
        if (state !== 'playing') return;
        window.ArcadeSFX.tap();
        draft[0] = secret[0];
        activeSlot = 1;
        msg = '💡 Vault Hint: Slot #1 has been locked to the exact secret symbol!';
        render();
      }

      function render() {
        const cfg = getConfig();
        const icons = PALETTES[store.getSeason()];

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button data-t="explorer" class="seg-btn cb-tier ${tier === 'explorer' ? 'active' : ''}">Junior (4, No Dupes)</button>
              <button data-t="challenger" class="seg-btn cb-tier ${tier === 'challenger' ? 'active' : ''}">Classic (4, Dupes)</button>
              <button data-t="master" class="seg-btn cb-tier ${tier === 'master' ? 'active' : ''}">Mastermind (5 Pegs!)</button>
            </div>
            <button id="cbk-hint" class="btn btn-cream btn-sm" ${state !== 'playing' ? 'disabled' : ''}>💡 Hint</button>
            <button id="cbk-new" class="btn btn-secondary btn-sm">New Vault</button>
          </div>

          <div class="hud-strip" style="justify-content:center; text-align:center;">
            <div class="hud-stat">${msg}</div>
          </div>

          <div class="cb-decoder">
            ${history.map((row, idx) => `
              <div class="cb-row">
                <span style="font-weight:900; width:22px; opacity:0.55;">#${idx + 1}</span>
                ${row.guess.map(cIdx => `<div class="cb-peg" style="border-style:solid;">${icons[cIdx]}</div>`).join('')}
                <div class="cb-pegs-feedback">
                  <span>🎯 ${row.fb.exact}</span>
                  <span style="margin-left:8px;">🔄 ${row.fb.misplaced}</span>
                </div>
              </div>
            `).join('')}

            ${state === 'playing' ? `
              <div class="cb-row active-row">
                <span style="font-weight:900; width:22px;">#${history.length + 1}</span>
                ${draft.map((cIdx, sIdx) => `
                  <button class="cb-peg" data-slot="${sIdx}" style="${activeSlot === sIdx ? 'outline:3px solid var(--gold); border-style:solid;' : ''}">
                    ${cIdx !== null ? icons[cIdx] : ''}
                  </button>
                `).join('')}
                <button id="cbk-check" class="btn btn-primary btn-sm">Test Code ✓</button>
              </div>
            ` : `
              <div class="cb-row" style="background:var(--gold); color:var(--gold-fg);">
                <span style="font-weight:900;">Secret:</span>
                ${secret.map(cIdx => `<div class="cb-peg" style="background:#fff; border-style:solid;">${icons[cIdx]}</div>`).join('')}
                <button id="cbk-again" class="btn btn-primary btn-sm">Crack Next Vault ▶</button>
              </div>
            `}

            ${state === 'playing' ? `
              <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:8px;">
                ${Array.from({ length: cfg.colors }, (_, cIdx) => `
                  <button class="btn btn-cream cb-pick" data-c="${cIdx}" style="font-size:1.5rem; width:56px; height:56px; padding:0;">${icons[cIdx]}</button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;

        container.querySelectorAll('.cb-tier').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); tier = b.dataset.t; startPuzzle(); };
        });
        container.querySelector('#cbk-hint').onclick = giveHint;
        container.querySelector('#cbk-new').onclick = () => { window.ArcadeSFX.tap(); startPuzzle(); };
        container.querySelectorAll('[data-slot]').forEach(b => {
          b.onclick = () => { window.ArcadeSFX.tap(); activeSlot = Number(b.dataset.slot); render(); };
        });
        container.querySelectorAll('.cb-pick').forEach(b => {
          b.onclick = () => pickColor(Number(b.dataset.c));
        });
        const chk = container.querySelector('#cbk-check');
        if (chk) chk.onclick = submitGuess;
        const ag = container.querySelector('#cbk-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); startPuzzle(); };
      }

      startPuzzle();
      return { destroy() {} };
    }
  };
})();

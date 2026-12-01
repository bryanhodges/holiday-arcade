/* ==========================================================================
   GAME 15: Sibling Co-Op Boss Raid (Nolan + Abby Team Up Together!)
   ========================================================================== */
(function () {
  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function makeQuest(tier) {
    if (tier === 'explorer') {
      const type = rand(1, 3);
      let q = '', ans = 0;
      if (type === 1) { const a = rand(6, 22), b = rand(4, 18); ans = a + b; q = `${a} + ${b}`; }
      else if (type === 2) { const b = rand(3, 14); ans = rand(4, 18); q = `${ans + b} − ${b}`; }
      else { const a = [2, 3, 4, 5, 10][rand(0, 4)], b = rand(2, 9); ans = a * b; q = `${a} × ${b}`; }
      const set = new Set([ans]);
      while (set.size < 4) {
        const c = ans + [-5, -3, -2, -1, 1, 2, 3, 5][rand(0, 7)];
        if (c >= 0) set.add(c);
      }
      return { q, ans, opts: Array.from(set).sort(() => Math.random() - 0.5) };
    } else {
      const type = rand(1, 3);
      let q = '', ans = 0;
      if (type === 1) { const a = rand(5, 12), b = rand(4, 12); ans = a * b; q = `${a} × ${b}`; }
      else if (type === 2) { const b = rand(3, 12); ans = rand(4, 12); q = `${b * ans} ÷ ${b}`; }
      else { const a = rand(3, 8), b = rand(3, 7), c = rand(4, 15); ans = a * b + c; q = `(${a} × ${b}) + ${c}`; }
      const set = new Set([ans]);
      while (set.size < 4) {
        const c = ans + [-8, -4, -2, -1, 1, 2, 4, 8][rand(0, 7)];
        if (c >= 0) set.add(c);
      }
      return { q, ans, opts: Array.from(set).sort(() => Math.random() - 0.5) };
    }
  }

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['coop-boss'] = {
    id: 'coop-boss',
    mount(container, store) {
      let withHelperBot = !store.getSecondProfile();
      let active = false;
      let state = 'ready'; // 'ready' | 'fighting' | 'won' | 'lost'
      let bossHp = 100;
      let timeLeft = 75;
      let lastP1Hit = 0;
      let lastP2Hit = 0;
      let comboCount = 0;
      let battleLog = 'Team up! Answer quests on both stations to blast the Boss!';
      let q1 = null;
      let q2 = null;
      let timerId = null;

      function stopAll() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startRaid() {
        stopAll();
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile() || p1;
        bossHp = 100;
        timeLeft = 75;
        comboCount = 0;
        lastP1Hit = 0;
        lastP2Hit = 0;
        q1 = makeQuest(p1.ageTier);
        q2 = makeQuest(p2.ageTier);
        state = 'fighting';
        active = true;
        battleLog = 'Hit within 3.5 seconds of your teammate for a ⚡ HIGH-FIVE DOUBLE BLAST!';

        timerId = setInterval(() => {
          timeLeft--;
          // If playing solo with Helper Elf, Elf chips in every ~6 seconds!
          if (withHelperBot && timeLeft % 6 === 0 && bossHp > 0) {
            bossHp = Math.max(0, bossHp - 6);
            battleLog = '🧝 Partner Elf fires a helping snowball (-6 HP)!';
            if (bossHp <= 0) {
              winRaid();
              return;
            }
            render();
          }
          if (timeLeft <= 0) {
            timeLeft = 0;
            loseRaid();
          } else {
            const tEl = container.querySelector('#boss-timer');
            if (tEl) tEl.textContent = `${timeLeft}s`;
          }
        }, 1000);
        render();
      }

      function winRaid() {
        stopAll();
        active = false;
        state = 'won';
        window.ArcadeSFX.win();
        window.ArcadeFX.celebrate(95);
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        if (!withHelperBot && p2) {
          store.recordCoopVictory(p1.id, p2.id, 155);
        } else {
          store.awardPoints(p1.id, 145, { gameId: 'coop-boss', won: true });
        }
        render();
      }

      function loseRaid() {
        stopAll();
        active = false;
        state = 'lost';
        window.ArcadeSFX.wrong();
        const p1 = store.getActiveProfile();
        store.awardPoints(p1.id, 45, { gameId: 'coop-boss', won: false });
        render();
      }

      function submitHit(playerNum, val) {
        if (!active || state !== 'fighting') return;
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile() || p1;
        const now = Date.now();

        if (playerNum === 1) {
          if (val === q1.ans) {
            lastP1Hit = now;
            const synergy = now - lastP2Hit <= 3500;
            const dmg = synergy ? 14 : 8;
            if (synergy) comboCount++;
            bossHp = Math.max(0, bossHp - dmg);
            window.ArcadeSFX.correct(synergy ? 5 : 2);
            battleLog = synergy
              ? `⚡ SIBLING HIGH-FIVE COMBO! ${p1.name} + ${p2.name} deal -${dmg} MEGA DAMAGE!`
              : `💥 ${p1.name} blasts the Boss for -${dmg} HP!`;
            q1 = makeQuest(p1.ageTier);
          } else {
            window.ArcadeSFX.wrong();
            q1 = makeQuest(p1.ageTier);
          }
        } else {
          if (val === q2.ans) {
            lastP2Hit = now;
            const synergy = now - lastP1Hit <= 3500;
            const dmg = synergy ? 14 : 8;
            if (synergy) comboCount++;
            bossHp = Math.max(0, bossHp - dmg);
            window.ArcadeSFX.correct(synergy ? 5 : 2);
            battleLog = synergy
              ? `⚡ SIBLING HIGH-FIVE COMBO! ${p1.name} + ${p2.name} deal -${dmg} MEGA DAMAGE!`
              : `💥 ${p2.name} blasts the Boss for -${dmg} HP!`;
            q2 = makeQuest(p2.ageTier);
          } else {
            window.ArcadeSFX.wrong();
            q2 = makeQuest(p2.ageTier);
          }
        }

        if (bossHp <= 0) {
          winRaid();
          return;
        }
        render();
      }

      function render() {
        const season = store.getSeason();
        const bossName = season === 'christmas' ? '👹 Frosthorn the Blizzard Grump' : '👾 Chronos the Midnight Glitch';
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="cb-2p" class="seg-btn ${!withHelperBot ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>🤝 2P Sibling Team</button>
              <button id="cb-1p" class="seg-btn ${withHelperBot ? 'active' : ''}">🧝 1P + Partner Elf</button>
            </div>
            ${!withHelperBot && p2 ? `
              <button id="cb-pick-p2" class="btn btn-cream btn-sm">Teammate: ${p2.name}</button>
              <button id="cb-tt" class="btn ${store.data.tabletopMode ? 'btn-gold' : 'btn-cream'} btn-sm">🔄 Tabletop 180°</button>
            ` : ''}
          </div>

          <div class="boss-arena-banner">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span style="font-size:1.15rem; font-weight:900;">${bossName}</span>
              <span>⏱️ <strong id="boss-timer">${timeLeft}s</strong> • ❤️ Boss HP: <strong>${bossHp}%</strong></span>
            </div>
            <div class="boss-hp-outer">
              <div class="boss-hp-inner" style="width:${bossHp}%"></div>
            </div>
            <div style="font-size:0.86rem; text-align:center; opacity:0.92;">${battleLog}</div>
          </div>

          ${state === 'ready' ? `
            <div style="text-align:center; padding:18px;">
              <h2 style="margin:0 0 8px;">Team Up! No Rivals—Just High-Fives!</h2>
              <p style="max-width:520px; margin:0 auto 16px; color:var(--ink-body);">
                ${!withHelperBot && p2
                  ? `${p1.avatar} ${p1.name} and ${p2.avatar} ${p2.name} combine their answers to defeat ${bossName} before time runs out—and BOTH earn full victory points & coins!`
                  : `Team up with Partner Elf to defeat ${bossName} before the 75-second timer runs out!`}
              </p>
              <button id="cb-start" class="btn btn-gold btn-lg">🚀 Launch Co-Op Boss Raid!</button>
            </div>
          ` : state === 'won' ? `
            <div style="text-align:center; padding:18px;">
              <div style="font-size:3rem;">🏆🤝🏆</div>
              <h2 style="margin:6px 0;">VICTORY! Boss Defeated with ${timeLeft}s Left!</h2>
              <p style="font-weight:800;">High-Five Synergy Combos Triggered: ${comboCount}</p>
              <button id="cb-again" class="btn btn-gold btn-lg">Raid Again!</button>
            </div>
          ` : state === 'lost' ? `
            <div style="text-align:center; padding:18px;">
              <h2 style="margin:6px 0;">So Close! Boss had only ${bossHp}% HP left!</h2>
              <button id="cb-again" class="btn btn-primary btn-lg">Try Raid Again!</button>
            </div>
          ` : `
            <div class="${!withHelperBot && store.data.tabletopMode ? 'tabletop-stack' : 'tug-duel-grid'}">
              ${!withHelperBot && p2 && store.data.tabletopMode ? `
                <div class="tug-panel tabletop-flipped">
                  <div style="font-weight:900;">${p2.avatar} ${p2.name}’s Cannon</div>
                  <div class="tug-eq">${q2.q} = ?</div>
                  <div class="tug-choices">
                    ${q2.opts.map(o => `<button class="btn btn-gold cb-p2" data-v="${o}">${o}</button>`).join('')}
                  </div>
                </div>
                <div class="tug-panel">
                  <div style="font-weight:900;">${p1.avatar} ${p1.name}’s Cannon</div>
                  <div class="tug-eq">${q1.q} = ?</div>
                  <div class="tug-choices">
                    ${q1.opts.map(o => `<button class="btn btn-primary cb-p1" data-v="${o}">${o}</button>`).join('')}
                  </div>
                </div>
              ` : `
                <div class="tug-panel">
                  <div style="font-weight:900;">${p1.avatar} ${p1.name}’s Cannon</div>
                  <div class="tug-eq">${q1.q} = ?</div>
                  <div class="tug-choices">
                    ${q1.opts.map(o => `<button class="btn btn-primary cb-p1" data-v="${o}">${o}</button>`).join('')}
                  </div>
                </div>
                ${!withHelperBot && p2 ? `
                  <div class="tug-panel">
                    <div style="font-weight:900;">${p2.avatar} ${p2.name}’s Cannon</div>
                    <div class="tug-eq">${q2.q} = ?</div>
                    <div class="tug-choices">
                      ${q2.opts.map(o => `<button class="btn btn-gold cb-p2" data-v="${o}">${o}</button>`).join('')}
                    </div>
                  </div>
                ` : `
                  <div class="tug-panel" style="justify-content:center; text-align:center;">
                    <div style="font-size:2.6rem;">🧝❄️</div>
                    <div style="font-weight:900;">Partner Elf Auto-Turret</div>
                    <div style="font-size:0.85rem; color:var(--ink-body);">Blasts the Boss every 6 seconds while you fire away!</div>
                  </div>
                `}
              `}
            </div>
          `}
        `;

        const b2p = container.querySelector('#cb-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); stopAll(); withHelperBot = false; state = 'ready'; render(); };
        container.querySelector('#cb-1p').onclick = () => { window.ArcadeSFX.tap(); stopAll(); withHelperBot = true; state = 'ready'; render(); };
        const pickP2 = container.querySelector('#cb-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => { stopAll(); state = 'ready'; render(); });
        const tt = container.querySelector('#cb-tt');
        if (tt) tt.onclick = () => { window.ArcadeSFX.tap(); store.toggleTabletop(); render(); };

        const st = container.querySelector('#cb-start');
        if (st) st.onclick = () => { window.ArcadeSFX.tap(); startRaid(); };
        const ag = container.querySelector('#cb-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); startRaid(); };

        container.querySelectorAll('.cb-p1').forEach(b => { b.onclick = () => submitHit(1, Number(b.dataset.v)); });
        container.querySelectorAll('.cb-p2').forEach(b => { b.onclick = () => submitHit(2, Number(b.dataset.v)); });
      }

      render();
      return {
        destroy() {
          stopAll();
        }
      };
    }
  };
})();

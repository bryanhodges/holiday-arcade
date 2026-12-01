/* ==========================================================================
   Meta-Progression Suite:
   1. Interactive December Advent Calendar (25 Doors) -> Jan 1 Starlight Vault (12 Doors)
   2. Personal Shakeable Snowglobe Studio & Peppermint Coin Shop
   3. Real-Life Family Golden Reward Coupons & Parent-PIN Vault
   ========================================================================== */
(function () {
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function closeModal() {
    window.ArcadeSFX.stopSpeak();
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  /* ========================================================================
     1. ADVENT CALENDAR & NEW YEAR STARLIGHT VAULT
     ======================================================================== */
  function maxUnlockedDayForDate(season, unlockAll) {
    if (unlockAll) return season === 'christmas' ? 25 : 12;
    const now = new Date();
    const m = now.getMonth();
    const d = now.getDate();
    if (season === 'christmas') {
      if (m === 11) return Math.min(25, d);
      // On Nov 30 (or previewing Christmas outside Dec), unlock Door #1 as a sneak-peek!
      return 1;
    } else {
      if (m === 0) return Math.min(12, d);
      return 12;
    }
  }

  function openAdventModal(store, onUpdate) {
    const root = document.getElementById('modal-root');
    let activeQuest = null;
    let questFeedback = '';

    function paint() {
      const season = store.getSeason();
      const p1 = store.getActiveProfile();
      const doors = window.ArcadeContent.ADVENT_DOORS[season];
      const openedArr = (p1.adventOpened && p1.adventOpened[season]) || [];
      const maxDay = maxUnlockedDayForDate(season, store.data.adventUnlockAll);

      root.innerHTML = `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card" style="width:min(100%, 700px);" role="dialog" aria-modal="true" aria-label="Holiday Calendar Vault">
            <div class="modal-header">
              <h2>${season === 'christmas' ? '📅 December Advent Calendar' : '🎆 New Year Starlight Vault'}</h2>
              <button id="m-close" class="btn btn-cream btn-sm">✕ Close</button>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:var(--surface-cream-2); padding:10px 14px; border-radius:14px;">
              <div style="font-weight:900; font-size:0.9rem;">
                ${p1.avatar} ${esc(p1.name)}’s Doors: <span class="pill-pts">${openedArr.length} / ${doors.length}</span>
              </div>
              <button id="adv-toggle-all" class="btn ${store.data.adventUnlockAll ? 'btn-gold' : 'btn-cream'} btn-sm">
                ${store.data.adventUnlockAll ? '🔓 All Doors Unlocked' : '🗓️ Real Date Mode (Tap to Unlock All)'}
              </button>
            </div>

            ${activeQuest ? `
              <div style="background:#ffffff; padding:18px; border-radius:18px; box-shadow:0 4px 0 var(--surface-cream-shadow); display:flex; flex-direction:column; gap:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span class="tag-badge">Door #${activeQuest.day} Mini-Quest • Sticker ${activeQuest.sticker}</span>
                  <button id="adv-speak" class="btn btn-cream btn-sm">🔊 Read</button>
                </div>
                <div style="font-weight:900; font-size:1.1rem;">${esc(activeQuest.q)}</div>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${activeQuest.opts.map((opt, idx) => `
                    <button class="q-option adv-opt" data-idx="${idx}">${esc(opt)}</button>
                  `).join('')}
                </div>
                ${questFeedback ? `<div style="font-weight:800; color:var(--primary);">${esc(questFeedback)}</div>` : ''}
                <button id="adv-back" class="btn btn-cream btn-sm" style="align-self:flex-start;">◀ Back to Doors</button>
              </div>
            ` : `
              <div class="advent-grid">
                ${doors.map(d => {
                  const isOpened = openedArr.includes(d.day);
                  const isReady = !isOpened && d.day <= maxDay;
                  const cls = isOpened ? 'opened' : isReady ? 'ready' : 'locked';
                  return `
                    <button class="advent-door ${cls}" data-day="${d.day}" ${!isOpened && !isReady ? 'disabled' : ''}>
                      <span class="d-num">${d.day}</span>
                      <span class="d-sub">${isOpened ? d.sticker : isReady ? '🎁' : '🔒'}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div style="background:var(--surface-cream-2); padding:10px 14px; border-radius:14px;">
                <div style="font-size:0.8rem; font-weight:900; margin-bottom:4px;">✨ ${esc(p1.name)}’s Sticker Collection (${(p1.stickers || []).length})</div>
                <div style="font-size:1.45rem; letter-spacing:4px;">
                  ${(p1.stickers || []).length ? p1.stickers.join(' ') : '<span style="font-size:0.84rem; opacity:0.65;">Open daily doors to collect rare holiday stickers!</span>'}
                </div>
              </div>
            `}
          </div>
        </div>
      `;

      root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
      root.querySelector('#m-close').onclick = closeModal;
      root.querySelector('#adv-toggle-all').onclick = () => {
        window.ArcadeSFX.tap();
        store.toggleAdventUnlockAll();
        paint();
      };

      const spk = root.querySelector('#adv-speak');
      if (spk && activeQuest) {
        spk.onclick = () => window.ArcadeSFX.speak(`Door ${activeQuest.day}. ${activeQuest.q}. Options: ${activeQuest.opts.join(', ')}`);
      }
      const bk = root.querySelector('#adv-back');
      if (bk) bk.onclick = () => { window.ArcadeSFX.stopSpeak(); activeQuest = null; questFeedback = ''; paint(); };

      root.querySelectorAll('.advent-door').forEach(btn => {
        btn.onclick = () => {
          const dayNum = Number(btn.dataset.day);
          const doorObj = doors.find(x => x.day === dayNum);
          if (!doorObj) return;
          if (openedArr.includes(dayNum)) {
            window.ArcadeSFX.doorOpen();
            window.ArcadeUI.toast(`Door #${dayNum} Sticker: ${doorObj.sticker} (Already claimed by ${p1.name}!)`);
            return;
          }
          window.ArcadeSFX.doorOpen();
          activeQuest = doorObj;
          questFeedback = '';
          paint();
        };
      });

      root.querySelectorAll('.adv-opt').forEach(btn => {
        btn.onclick = () => {
          const chosen = Number(btn.dataset.idx);
          if (chosen === activeQuest.ans) {
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(75);
            store.completeAdventDoor(p1.id, season, activeQuest.day, activeQuest.sticker);
            activeQuest = null;
            questFeedback = '';
            if (onUpdate) onUpdate();
            paint();
          } else {
            window.ArcadeSFX.wrong();
            questFeedback = 'Not quite—try another choice!';
            paint();
          }
        };
      });
    }

    paint();
  }

  /* ========================================================================
     2. PERSONAL SNOWGLOBE STUDIO & PEPPERMINT COIN SHOP
     ======================================================================== */
  function openSnowglobeShopModal(store, onUpdate) {
    const root = document.getElementById('modal-root');
    let catFilter = 'all';
    let shaking = false;

    function paint() {
      const p1 = store.getActiveProfile();
      const items = window.ArcadeContent.SHOP_ITEMS;
      const eq = p1.equipped || {};
      const skyObj = items.find(i => i.id === eq.sky) || items[0];
      const centerObj = items.find(i => i.id === eq.center) || items[0];
      const petObj = items.find(i => i.id === eq.pet) || items[5];
      const filtered = items.filter(i => catFilter === 'all' || i.cat === catFilter);

      root.innerHTML = `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card" style="width:min(100%, 720px);" role="dialog" aria-modal="true" aria-label="Snowglobe & Workshop Shop">
            <div class="modal-header">
              <h2>🔮 ${p1.avatar} ${esc(p1.name)}’s Snowglobe & Shop</h2>
              <button id="m-close" class="btn btn-cream btn-sm">✕ Done</button>
            </div>

            <div class="snowglobe-stage">
              <div id="globe-dome" class="snowglobe-dome ${skyObj.cls || 'sky-snow'} ${shaking ? 'shaking' : ''}" title="Tap to shake your Snowglobe!">
                <div style="position:absolute; top:18px; font-size:1.15rem; opacity:0.9; letter-spacing:5px;">
                  ${shaking ? '❄️✨❄️✨❄️' : '✨ ❄️ ✨'}
                </div>
                ${(p1.stickers || []).slice(-3).length ? `
                  <div style="position:absolute; top:46px; font-size:1.05rem; letter-spacing:6px;">
                    ${(p1.stickers || []).slice(-3).join('')}
                  </div>
                ` : ''}
                <div class="snowglobe-scene-icons">
                  <span style="font-size:3.2rem; filter:drop-shadow(0 4px 6px rgba(0,0,0,0.35));">${centerObj.icon}</span>
                  <span style="font-size:2.2rem; filter:drop-shadow(0 3px 5px rgba(0,0,0,0.35));">${petObj.icon}</span>
                </div>
                <div class="snowglobe-floor"></div>
              </div>
              <div class="snowglobe-pedestal">${esc(p1.name)}’s Winter Globe</div>
              <div style="display:flex; gap:10px; align-items:center;">
                <button id="btn-shake-globe" class="btn btn-cream btn-sm">❄️ Shake Globe!</button>
                <span class="pill-pts" style="font-size:0.92rem; padding:5px 12px;">🪙 ${p1.coins || 0} Coins</span>
              </div>
            </div>

            <div class="filter-bar" style="padding-bottom:2px;">
              ${['all', 'Centerpiece', 'Pet Friend', 'Sky Magic', 'Game Flair', 'Fanfare'].map(c => `
                <button class="seg-btn shop-cat ${catFilter === c ? 'active' : ''}" data-cat="${c}" style="background:${catFilter === c ? 'var(--gold)' : 'var(--surface-cream-2)'};">${c === 'all' ? '🛍️ All Items' : c}</button>
              `).join('')}
            </div>

            <div class="shop-grid">
              ${filtered.map(item => {
                const owned = (p1.ownedItems || []).includes(item.id);
                const isEq = eq[item.slot] === item.id;
                const canAfford = (p1.coins || 0) >= item.cost;
                return `
                  <div class="shop-item-card">
                    <div>
                      <div style="font-size:2rem;">${item.icon}</div>
                      <div style="font-weight:900; font-size:0.86rem; margin-top:4px;">${esc(item.name)}</div>
                      <div style="font-size:0.73rem; color:var(--ink-muted);">${esc(item.cat)}</div>
                    </div>
                    ${isEq ? `
                      <button class="btn btn-gold btn-sm" disabled>✓ Equipped</button>
                    ` : owned ? `
                      <button class="btn btn-secondary btn-sm shop-act" data-id="${item.id}">Equip</button>
                    ` : `
                      <button class="btn btn-primary btn-sm shop-act" data-id="${item.id}" ${!canAfford ? 'disabled' : ''}>🪙 ${item.cost} Buy</button>
                    `}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
      root.querySelector('#m-close').onclick = closeModal;

      const triggerShake = () => {
        window.ArcadeSFX.doorOpen();
        window.ArcadeFX.celebrate(40);
        shaking = true;
        paint();
        setTimeout(() => { shaking = false; paint(); }, 580);
      };
      root.querySelector('#globe-dome').onclick = triggerShake;
      root.querySelector('#btn-shake-globe').onclick = triggerShake;

      root.querySelectorAll('.shop-cat').forEach(b => {
        b.onclick = () => { window.ArcadeSFX.tap(); catFilter = b.dataset.cat; paint(); };
      });

      root.querySelectorAll('.shop-act').forEach(b => {
        b.onclick = () => {
          const item = items.find(x => x.id === b.dataset.id);
          if (!item) return;
          const res = store.buyOrEquipItem(p1.id, item);
          if (res.ok) {
            if (res.bought) {
              window.ArcadeSFX.coin();
              window.ArcadeFX.celebrate(55);
            } else {
              window.ArcadeSFX.tap();
            }
            if (item.slot === 'fanfare') window.ArcadeSFX.win(item.val);
            if (onUpdate) onUpdate();
            paint();
          }
        };
      });
    }

    paint();
  }

  /* ========================================================================
     3. REAL-LIFE FAMILY REWARD COUPONS & PARENT-PIN VAULT
     ======================================================================== */
  function openCouponsModal(store, onUpdate) {
    const root = document.getElementById('modal-root');
    let parentUnlocked = false;
    let askingPin = false;
    let pinError = '';

    function paint() {
      const p1 = store.getActiveProfile();
      const coupons = store.data.rewardCoupons || [];

      root.innerHTML = `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card" style="width:min(100%, 680px);" role="dialog" aria-modal="true" aria-label="Family Reward Coupons">
            <div class="modal-header">
              <h2>🎟️ Golden Family Reward Tickets</h2>
              <div style="display:flex; gap:6px;">
                <button id="cp-parent-btn" class="btn ${parentUnlocked ? 'btn-gold' : 'btn-cream'} btn-sm">
                  ${parentUnlocked ? '🔓 Parent Mode ON' : '🔒 Parent PIN'}
                </button>
                <button id="m-close" class="btn btn-cream btn-sm">✕ Close</button>
              </div>
            </div>

            <div style="font-size:0.9rem; font-weight:800; color:var(--ink-body);">
              Showing milestones for <strong>${p1.avatar} ${esc(p1.name)}</strong> (Current Total: <strong>⭐ ${p1.points} pts</strong> — claiming tickets NEVER spends your points!)
            </div>

            ${askingPin && !parentUnlocked ? `
              <div style="background:var(--surface-cream-2); padding:14px; border-radius:16px; display:flex; flex-direction:column; gap:8px;">
                <div style="font-weight:900;">🔒 Enter Parent PIN <small style="opacity:0.65;">(Default: 1225)</small></div>
                <div style="display:flex; gap:8px;">
                  <input id="pin-inp" class="input-field" type="password" inputmode="numeric" maxlength="8" placeholder="PIN..." style="max-width:160px;" />
                  <button id="pin-submit" class="btn btn-primary btn-sm">Unlock</button>
                  <button id="pin-cancel" class="btn btn-cream btn-sm">Cancel</button>
                </div>
                ${pinError ? `<div style="color:var(--danger); font-weight:800; font-size:0.84rem;">${esc(pinError)}</div>` : ''}
              </div>
            ` : ''}

            <div style="display:flex; flex-direction:column; gap:10px;">
              ${coupons.map(cp => {
                const claimed = (p1.claimedCoupons || []).includes(cp.id);
                const redeemed = (p1.redeemedCoupons || []).includes(cp.id);
                const ready = p1.points >= cp.costPts;
                const pct = Math.min(100, Math.round((p1.points / cp.costPts) * 100));
                return `
                  <div class="coupon-ticket ${claimed ? 'claimed' : ''}">
                    <div style="flex:1; min-width:210px;">
                      <div style="font-weight:900; font-size:1.02rem;">${cp.icon} ${esc(cp.title)}</div>
                      <div style="font-size:0.8rem; font-weight:800; color:var(--ink-muted); margin-top:2px;">
                        Milestone: ⭐ ${cp.costPts} pts (${pct}%)
                      </div>
                    </div>
                    <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                      ${redeemed ? `
                        <span class="hud-badge">✅ Redeemed!</span>
                      ` : claimed ? `
                        <span class="hud-badge">🎫 Ready! Show Mom/Dad!</span>
                      ` : ready ? `
                        <button class="btn btn-gold btn-sm claim-cp" data-id="${cp.id}">🎉 Claim Ticket!</button>
                      ` : `
                        <span class="tag-badge">${cp.costPts - p1.points} pts to go</span>
                      `}

                      ${parentUnlocked ? `
                        <button class="btn btn-cream btn-sm parent-redeem" data-id="${cp.id}">${redeemed ? 'Undo Redeem' : 'Stamp Redeemed'}</button>
                        <button class="btn btn-cream btn-sm parent-del-cp" data-id="${cp.id}" title="Delete Coupon">🗑️</button>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${parentUnlocked ? `
              <div style="background:var(--surface-cream-2); padding:16px; border-radius:18px; display:flex; flex-direction:column; gap:12px;">
                <div style="font-weight:900;">🛠️ Parent Workshop Controls</div>

                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <input id="new-cp-icon" class="input-field" style="width:68px;" value="🍦" maxlength="4" />
                  <input id="new-cp-title" class="input-field" style="flex:1; min-width:170px;" placeholder="New reward (e.g., Ice Cream Trip)..." />
                  <input id="new-cp-pts" class="input-field" style="width:110px;" type="number" value="1500" step="100" />
                  <button id="add-cp-btn" class="btn btn-primary btn-sm">+ Add Ticket</button>
                </div>

                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; padding-top:6px; border-top:1px solid rgba(0,0,0,0.08);">
                  <span style="font-weight:800; font-size:0.86rem;">Kindness / Chore Bonus:</span>
                  ${store.getProfiles().map(pr => `
                    <button class="btn btn-gold btn-sm bonus-kid" data-id="${pr.id}">+100 Pts & +60 🪙 to ${esc(pr.name)}</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      root.querySelector('#modal-bg').onclick = (e) => { if (e.target.id === 'modal-bg') closeModal(); };
      root.querySelector('#m-close').onclick = closeModal;

      root.querySelector('#cp-parent-btn').onclick = () => {
        window.ArcadeSFX.tap();
        if (parentUnlocked) {
          parentUnlocked = false;
          askingPin = false;
        } else {
          askingPin = !askingPin;
          pinError = '';
        }
        paint();
      };

      const pinSub = root.querySelector('#pin-submit');
      if (pinSub) {
        pinSub.onclick = () => {
          const val = (root.querySelector('#pin-inp').value || '').trim();
          if (val === store.data.parentPin) {
            window.ArcadeSFX.correct(2);
            parentUnlocked = true;
            askingPin = false;
            pinError = '';
          } else {
            window.ArcadeSFX.wrong();
            pinError = 'Incorrect PIN! (Default is 1225)';
          }
          paint();
        };
      }
      const pinCan = root.querySelector('#pin-cancel');
      if (pinCan) pinCan.onclick = () => { askingPin = false; paint(); };

      root.querySelectorAll('.claim-cp').forEach(b => {
        b.onclick = () => {
          if (store.claimCoupon(p1.id, b.dataset.id)) {
            window.ArcadeSFX.win();
            window.ArcadeFX.celebrate(80);
            if (onUpdate) onUpdate();
            paint();
          }
        };
      });

      root.querySelectorAll('.parent-redeem').forEach(b => {
        b.onclick = () => {
          window.ArcadeSFX.coin();
          store.toggleRedeemCoupon(p1.id, b.dataset.id);
          paint();
        };
      });

      root.querySelectorAll('.parent-del-cp').forEach(b => {
        b.onclick = () => {
          store.deleteRewardCoupon(b.dataset.id);
          paint();
        };
      });

      const addCpBtn = root.querySelector('#add-cp-btn');
      if (addCpBtn) {
        addCpBtn.onclick = () => {
          const ic = root.querySelector('#new-cp-icon').value || '🎟️';
          const ti = root.querySelector('#new-cp-title').value || 'Special Family Treat';
          const pt = Number(root.querySelector('#new-cp-pts').value) || 1000;
          store.addRewardCoupon(ic, ti, pt);
          window.ArcadeSFX.coin();
          paint();
        };
      }

      root.querySelectorAll('.bonus-kid').forEach(b => {
        b.onclick = () => {
          store.grantParentBonus(b.dataset.id, 100, 60);
          window.ArcadeSFX.win();
          window.ArcadeFX.celebrate(50);
          if (onUpdate) onUpdate();
          paint();
        };
      });
    }

    paint();
  }

  window.ArcadeFeatures = {
    openAdventModal,
    openSnowglobeShopModal,
    openCouponsModal
  };
})();

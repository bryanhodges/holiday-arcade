/* ==========================================================================
   GAME 12: Multi-Touch Penguin / Starlight Air Hockey (1P Bot & 2P Real-Time iPad!)
   ========================================================================== */
(function () {
  const W = 680;
  const H = 420;
  const GOAL_HALF = 76;
  const PADDLE_R = 28;
  const PUCK_R = 17;
  const WIN_GOALS = 7;

  window.ArcadeGames = window.ArcadeGames || {};
  window.ArcadeGames['air-hockey'] = {
    id: 'air-hockey',
    mount(container, store) {
      let mode = store.getSecondProfile() ? '2p' : '1p';
      let botSpeed = 4.2;
      let s1 = 0;
      let s2 = 0;
      let winner = null;
      let rafId = null;

      const p1Pad = { x: 95, y: H / 2, vx: 0, vy: 0 };
      const p2Pad = { x: W - 95, y: H / 2, vx: 0, vy: 0 };
      const puck = { x: W / 2, y: H / 2, vx: 4.8, vy: 2.6 };

      function resetPuck(dir = 1) {
        puck.x = W / 2;
        puck.y = H / 2;
        puck.vx = dir * (4.4 + Math.random() * 1.2);
        puck.vy = (Math.random() - 0.5) * 5.2;
      }

      function restartMatch() {
        s1 = 0;
        s2 = 0;
        winner = null;
        p1Pad.x = 95; p1Pad.y = H / 2;
        p2Pad.x = W - 95; p2Pad.y = H / 2;
        resetPuck(Math.random() < 0.5 ? 1 : -1);
        render();
      }

      function collidePaddle(pad) {
        const dx = puck.x - pad.x;
        const dy = puck.y - pad.y;
        const dist = Math.hypot(dx, dy);
        const minDist = PADDLE_R + PUCK_R;
        if (dist < minDist && dist > 0.01) {
          const nx = dx / dist;
          const ny = dy / dist;
          puck.x = pad.x + nx * (minDist + 1);
          puck.y = pad.y + ny * (minDist + 1);
          const speed = Math.min(11.5, Math.max(6.2, Math.hypot(puck.vx, puck.vy) * 1.06 + Math.hypot(pad.vx, pad.vy) * 0.35));
          puck.vx = nx * speed;
          puck.vy = ny * speed;
          window.ArcadeSFX.tap();
        }
      }

      function stepPhysics() {
        if (winner) return;

        // 1P Bot AI on right side
        if (mode === '1p') {
          const targetY = puck.vx > 0 ? puck.y : H / 2;
          const targetX = puck.x > W * 0.55 ? Math.min(W - 55, puck.x + 20) : W - 95;
          const dy = targetY - p2Pad.y;
          const dx = targetX - p2Pad.x;
          p2Pad.vy = Math.sign(dy) * Math.min(Math.abs(dy) * 0.18, botSpeed);
          p2Pad.vx = Math.sign(dx) * Math.min(Math.abs(dx) * 0.14, botSpeed);
          p2Pad.y = Math.max(PADDLE_R, Math.min(H - PADDLE_R, p2Pad.y + p2Pad.vy));
          p2Pad.x = Math.max(W / 2 + PADDLE_R, Math.min(W - PADDLE_R, p2Pad.x + p2Pad.vx));
        }

        puck.x += puck.vx;
        puck.y += puck.vy;
        puck.vx *= 0.997;
        puck.vy *= 0.997;

        // Top / bottom walls
        if (puck.y - PUCK_R < 0) { puck.y = PUCK_R; puck.vy = Math.abs(puck.vy); }
        if (puck.y + PUCK_R > H) { puck.y = H - PUCK_R; puck.vy = -Math.abs(puck.vy); }

        const inGoalMouth = Math.abs(puck.y - H / 2) < GOAL_HALF;

        // Left wall / Goal
        if (puck.x - PUCK_R <= 0) {
          if (inGoalMouth) {
            s2++;
            window.ArcadeSFX.goal();
            checkWinner() || resetPuck(-1);
            updateScoreDom();
            return;
          } else {
            puck.x = PUCK_R;
            puck.vx = Math.abs(puck.vx);
          }
        }

        // Right wall / Goal
        if (puck.x + PUCK_R >= W) {
          if (inGoalMouth) {
            s1++;
            window.ArcadeSFX.goal();
            checkWinner() || resetPuck(1);
            updateScoreDom();
            return;
          } else {
            puck.x = W - PUCK_R;
            puck.vx = -Math.abs(puck.vx);
          }
        }

        collidePaddle(p1Pad);
        collidePaddle(p2Pad);
      }

      function checkWinner() {
        if (s1 < WIN_GOALS && s2 < WIN_GOALS) return false;
        winner = s1 >= WIN_GOALS ? 1 : 2;
        window.ArcadeSFX.win();
        window.ArcadeFX.celebrate(85);
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        if (mode === '2p' && p2) {
          store.recordDuelResult(p1.id, p2.id, winner === 1 ? p1.id : p2.id, 'air-hockey', 145, 50);
        } else {
          store.awardPoints(p1.id, winner === 1 ? 140 : 40, { gameId: 'air-hockey', won: winner === 1 });
        }
        render();
        return true;
      }

      function updateScoreDom() {
        const el = container.querySelector('#ah-score');
        if (el) el.textContent = `${s1} — ${s2}`;
      }

      function drawRink(ctx) {
        const season = store.getSeason();
        ctx.fillStyle = season === 'christmas' ? '#eaf6ff' : '#0f1c38';
        ctx.fillRect(0, 0, W, H);

        // Center line & circle
        ctx.strokeStyle = season === 'christmas' ? 'rgba(210, 45, 65, 0.35)' : 'rgba(255, 212, 59, 0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 58, 0, Math.PI * 2);
        ctx.stroke();

        // Goal slots
        ctx.fillStyle = '#e53935';
        ctx.fillRect(0, H / 2 - GOAL_HALF, 8, GOAL_HALF * 2);
        ctx.fillStyle = '#00acc1';
        ctx.fillRect(W - 8, H / 2 - GOAL_HALF, 8, GOAL_HALF * 2);

        // Paddles
        const drawPad = (pad, fill, ring) => {
          ctx.beginPath();
          ctx.fillStyle = fill;
          ctx.arc(pad.x, pad.y, PADDLE_R, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 5;
          ctx.strokeStyle = ring;
          ctx.stroke();
        };
        drawPad(p1Pad, '#e53935', '#ffffff');
        drawPad(p2Pad, '#fbc02d', '#ffffff');

        // Puck
        ctx.beginPath();
        ctx.fillStyle = season === 'christmas' ? '#1b4332' : '#18dcff';
        ctx.arc(puck.x, puck.y, PUCK_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }

      function bindCanvasControls(canvas) {
        const movePadFromClient = (clientX, clientY) => {
          const rect = canvas.getBoundingClientRect();
          const x = ((clientX - rect.left) / rect.width) * W;
          const y = ((clientY - rect.top) / rect.height) * H;
          if (x < W / 2) {
            p1Pad.vx = x - p1Pad.x;
            p1Pad.vy = y - p1Pad.y;
            p1Pad.x = Math.max(PADDLE_R, Math.min(W / 2 - PADDLE_R, x));
            p1Pad.y = Math.max(PADDLE_R, Math.min(H - PADDLE_R, y));
          } else if (mode === '2p') {
            p2Pad.vx = x - p2Pad.x;
            p2Pad.vy = y - p2Pad.y;
            p2Pad.x = Math.max(W / 2 + PADDLE_R, Math.min(W - PADDLE_R, x));
            p2Pad.y = Math.max(PADDLE_R, Math.min(H - PADDLE_R, y));
          }
        };

        canvas.addEventListener('touchmove', (e) => {
          e.preventDefault();
          for (let i = 0; i < e.touches.length; i++) {
            movePadFromClient(e.touches[i].clientX, e.touches[i].clientY);
          }
        }, { passive: false });

        canvas.addEventListener('touchstart', (e) => {
          e.preventDefault();
          for (let i = 0; i < e.touches.length; i++) {
            movePadFromClient(e.touches[i].clientX, e.touches[i].clientY);
          }
        }, { passive: false });

        let dragging = false;
        canvas.addEventListener('mousedown', (e) => { dragging = true; movePadFromClient(e.clientX, e.clientY); });
        window.addEventListener('mouseup', () => { dragging = false; });
        canvas.addEventListener('mousemove', (e) => { if (dragging) movePadFromClient(e.clientX, e.clientY); });
      }

      function render() {
        if (rafId) cancelAnimationFrame(rafId);
        const p1 = store.getActiveProfile();
        const p2 = store.getSecondProfile();
        const p2Label = mode === '2p' && p2 ? `${p2.avatar} ${p2.name}` : '🤖 Skater Bot';

        container.innerHTML = `
          <div class="mode-toolbar">
            <div class="seg-group">
              <button id="ah-1p" class="seg-btn ${mode === '1p' ? 'active' : ''}">1P vs Bot</button>
              <button id="ah-2p" class="seg-btn ${mode === '2p' ? 'active' : ''}" ${!p2 ? 'disabled' : ''}>2P Multi-Touch</button>
            </div>
            ${mode === '2p' && p2 ? `<button id="ah-pick-p2" class="btn btn-cream btn-sm">Switch P2 (${p2.name})</button>` : ''}
            <button id="ah-reset" class="btn btn-secondary btn-sm">Reset Rink</button>
          </div>

          <div class="hud-strip" style="justify-content:space-around;">
            <div class="hud-stat">🔴 ${p1.avatar} ${p1.name} (Left Side)</div>
            <div class="hud-badge" id="ah-score" style="font-size:1.25rem;">${s1} — ${s2}</div>
            <div class="hud-stat">🟡 ${p2Label} (Right Side)</div>
          </div>

          <div class="hockey-wrap">
            ${winner ? `
              <div style="text-align:center; padding:10px;">
                <h2 style="margin:0 0 8px;">🏆 ${winner === 1 ? p1.name : (mode === '2p' && p2 ? p2.name : 'Skater Bot')} Wins ${s1}–${s2}!</h2>
                <button id="ah-again" class="btn btn-gold btn-lg">Play Rematch!</button>
              </div>
            ` : `
              <div style="font-size:0.84rem; font-weight:700; color:var(--ink-muted);">
                First to ${WIN_GOALS} goals wins! Both players can slide their paddles at the same time on iPad!
              </div>
            `}
            <canvas id="hockey-canvas" class="hockey-canvas" width="${W}" height="${H}"></canvas>
          </div>
        `;

        container.querySelector('#ah-1p').onclick = () => { window.ArcadeSFX.tap(); mode = '1p'; restartMatch(); };
        const b2p = container.querySelector('#ah-2p');
        if (b2p && p2) b2p.onclick = () => { window.ArcadeSFX.tap(); mode = '2p'; restartMatch(); };
        const pickP2 = container.querySelector('#ah-pick-p2');
        if (pickP2) pickP2.onclick = () => window.ArcadeUI.openProfilesModal('pick-p2', () => restartMatch());
        container.querySelector('#ah-reset').onclick = () => { window.ArcadeSFX.tap(); restartMatch(); };
        const ag = container.querySelector('#ah-again');
        if (ag) ag.onclick = () => { window.ArcadeSFX.tap(); restartMatch(); };

        const canvas = container.querySelector('#hockey-canvas');
        const ctx = canvas.getContext('2d');
        bindCanvasControls(canvas);

        const loop = () => {
          stepPhysics();
          drawRink(ctx);
          if (!winner) rafId = requestAnimationFrame(loop);
        };
        drawRink(ctx);
        if (!winner) rafId = requestAnimationFrame(loop);
      }

      render();
      return {
        destroy() {
          if (rafId) cancelAnimationFrame(rafId);
        }
      };
    }
  };
})();

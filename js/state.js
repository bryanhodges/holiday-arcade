/* ==========================================================================
   Arcade State, Seasonal Date Engine, Profiles, Coins, Shop, Advent & Coupons
   ========================================================================== */
(function () {
  const STORAGE_KEY = 'holiday_wonder_arcade_v2';

  const AVATARS = [
    { icon: '🦌', bg: '#e65100', label: 'Reindeer' },
    { icon: '🐧', bg: '#0277bd', label: 'Penguin' },
    { icon: '⛄', bg: '#00838f', label: 'Snowman' },
    { icon: '🦊', bg: '#d84315', label: 'Arctic Fox' },
    { icon: '🐻‍❄️', bg: '#1565c0', label: 'Polar Bear' },
    { icon: '🍪', bg: '#8d6e63', label: 'Gingerbread' },
    { icon: '🦉', bg: '#455a64', label: 'Snowy Owl' },
    { icon: '🚀', bg: '#c62828', label: 'Star Rocket' },
    { icon: '🌟', bg: '#f9a825', label: 'Gold Star' },
    { icon: '🐶', bg: '#2e7d32', label: 'Husky Pup' },
    { icon: '🦄', bg: '#00897b', label: 'Winter Unicorn' },
    { icon: '👑', bg: '#ef6c00', label: 'Crown Champ' }
  ];

  const BADGE_DEFS = [
    { id: 'first_play', icon: '🎉', name: 'First Spark', desc: 'Finish your very first game!' },
    { id: 'pts_300', icon: '⭐', name: 'Rising Star', desc: 'Earn 300+ total points.' },
    { id: 'pts_1000', icon: '🏆', name: '1,000 Point Club', desc: 'Reach 1,000 total points!' },
    { id: 'pts_2500', icon: '👑', name: 'Arcade Royalty', desc: 'Reach 2,500 total points!' },
    { id: 'streak_3', icon: '🔥', name: 'Hot Cocoa Streak', desc: 'Win or complete 3 games in a row.' },
    { id: 'streak_6', icon: '⚡', name: 'Unstoppable', desc: 'Reach a 6-game streak!' },
    { id: 'c4_champ', icon: '🔴', name: 'Four-in-a-Row Pro', desc: 'Win a game of Festive Four.' },
    { id: 'war_hero', icon: '🃏', name: 'Card Commander', desc: 'Win a game of Holiday War.' },
    { id: 'math_whiz', icon: '🧮', name: 'Number Ninja', desc: 'Score 140+ in a Math game.' },
    { id: 'word_wizard', icon: '📚', name: 'Word & Story Detective', desc: 'Win a Reading, Wordle, or Word game.' },
    { id: 'ice_master', icon: '🧊', name: 'Ice Rink Architect', desc: 'Clear 3+ Penguin/Skater Ice Mazes.' },
    { id: 'coop_hero', icon: '🤝', name: 'Sibling Raid Heroes', desc: 'Defeat the Boss in Co-Op Raid!' },
    { id: 'fleet_admiral', icon: '🚢', name: 'Snowball Admiral', desc: 'Win a match of Snowball/Starlight Fleet.' },
    { id: 'advent_explorer', icon: '📅', name: 'Calendar Quester', desc: 'Complete 3+ Advent or New Year Doors.' },
    { id: 'globe_stylist', icon: '🔮', name: 'Snowglobe Designer', desc: 'Unlock a new item in the Workshop Shop!' },
    { id: 'brain_master', icon: '🧩', name: 'Mastermind Brainiac', desc: 'Play 3+ different Brain Teaser Wing puzzles!' },
    { id: 'sudoku_pro', icon: '🔦', name: 'Optics & Sudoku Ace', desc: 'Solve a Holiday Sudoku or Laser Mirror Maze!' },
    { id: 'all_rounder', icon: '🌈', name: 'Grand Explorer', desc: 'Play at least 8 different games!' }
  ];

  const RANKS = {
    christmas: [
      { min: 0, title: 'Snowball Rookie', icon: '❄️' },
      { min: 250, title: 'Tinsel Tinkerer', icon: '🔔' },
      { min: 650, title: 'Sleigh Navigator', icon: '🛷' },
      { min: 1300, title: 'Reindeer Captain', icon: '🦌' },
      { min: 2200, title: 'North Pole Master', icon: '🎄' },
      { min: 3500, title: 'Holiday Legend', icon: '🌟' }
    ],
    newyear: [
      { min: 0, title: 'Sparkler Rookie', icon: '✨' },
      { min: 250, title: 'Confetti Sprinter', icon: '🎊' },
      { min: 650, title: 'Rocket Navigator', icon: '🚀' },
      { min: 1300, title: 'Starlight Captain', icon: '🌠' },
      { min: 2200, title: 'Countdown Master', icon: '🎆' },
      { min: 3500, title: 'New Year Legend', icon: '👑' }
    ]
  };

  const DEFAULT_COUPONS = [
    { id: 'cp_cocoa', icon: '☕', title: 'Extra Marshmallows in Hot Cocoa', costPts: 400 },
    { id: 'cp_game', icon: '🎲', title: 'Pick the Next Family Game', costPts: 850 },
    { id: 'cp_movie', icon: '🎬', title: 'Choose Friday Night Family Movie', costPts: 1400 },
    { id: 'cp_bedtime', icon: '🌙', title: 'Stay Up 20 Minutes Past Bedtime', costPts: 2100 },
    { id: 'cp_breakfast', icon: '🥞', title: 'Pick Special Weekend Breakfast', costPts: 3000 }
  ];

  class SafeStore {
    constructor() {
      this.mem = {};
    }
    get(key) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return this.mem[key] || null;
      }
    }
    set(key, val) {
      this.mem[key] = val;
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    }
  }

  const store = new SafeStore();

  function detectSeasonByDate(d = new Date()) {
    const month = d.getMonth();
    if (month === 10 || month === 11) return 'christmas';
    return 'newyear';
  }

  function normalizeProfile(p) {
    const defaults = {
      coins: 120,
      adventOpened: { christmas: [], newyear: [] },
      stickers: [],
      ownedItems: ['c_cabin', 'p_penguin', 's_snow', 't_classic', 'f_classic'],
      equipped: {
        center: 'c_cabin',
        pet: 'p_penguin',
        sky: 's_snow',
        token: 't_classic',
        fanfare: 'f_classic'
      },
      claimedCoupons: [],
      redeemedCoupons: [],
      iceCleared: 0,
      gamesPlayed: [],
      bestScores: {},
      badges: []
    };
    const merged = Object.assign({}, defaults, p);
    merged.adventOpened = Object.assign({ christmas: [], newyear: [] }, p.adventOpened || {});
    merged.equipped = Object.assign({}, defaults.equipped, p.equipped || {});
    if (!Array.isArray(merged.ownedItems)) merged.ownedItems = [...defaults.ownedItems];
    if (!Array.isArray(merged.stickers)) merged.stickers = [];
    if (!Array.isArray(merged.claimedCoupons)) merged.claimedCoupons = [];
    if (!Array.isArray(merged.redeemedCoupons)) merged.redeemedCoupons = [];
    return merged;
  }

  function createProfileObj(name, avatarIdx, ageTier, age = null) {
    const av = AVATARS[avatarIdx % AVATARS.length];
    return normalizeProfile({
      id: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name: name.trim().slice(0, 16) || 'Player',
      age: age,
      avatar: av.icon,
      color: av.bg,
      ageTier: ageTier === 'challenger' ? 'challenger' : 'explorer',
      points: 0,
      coins: 120,
      wins: 0,
      played: 0,
      streak: 0,
      bestStreak: 0
    });
  }

  function getDefaultState() {
    const p1 = createProfileObj('Nolan', 1, 'explorer', 7);
    const p2 = createProfileObj('Abby', 10, 'challenger', 11);
    return {
      seasonMode: 'auto',
      muted: false,
      tabletopMode: false,
      adventUnlockAll: false,
      parentPin: '1225',
      activeProfileId: p1.id,
      secondProfileId: p2.id,
      profiles: [p1, p2],
      rivalries: {},
      rewardCoupons: DEFAULT_COUPONS.map(c => Object.assign({}, c))
    };
  }

  class ArcadeState {
    constructor() {
      const saved = store.get(STORAGE_KEY);
      if (saved && Array.isArray(saved.profiles) && saved.profiles.length > 0) {
        this.data = Object.assign(getDefaultState(), saved);
        this.data.profiles = this.data.profiles.map(normalizeProfile);
        if (!Array.isArray(this.data.rewardCoupons) || !this.data.rewardCoupons.length) {
          this.data.rewardCoupons = DEFAULT_COUPONS.map(c => Object.assign({}, c));
        }
      } else {
        this.data = getDefaultState();
      }
      this.listeners = [];
      this.lastResolvedSeason = this.getSeason();

      setInterval(() => {
        const current = this.getSeason();
        if (current !== this.lastResolvedSeason) {
          this.lastResolvedSeason = current;
          if (window.ArcadeSFX) window.ArcadeSFX.seasonFlip();
          if (window.ArcadeFX) window.ArcadeFX.celebrate(90);
          this.notify({ seasonFlippedLive: current });
        }
      }, 20000);
    }

    save() {
      store.set(STORAGE_KEY, this.data);
      this.notify();
    }

    subscribe(fn) {
      this.listeners.push(fn);
    }

    notify(meta = {}) {
      for (const fn of this.listeners) {
        try { fn(this.data, meta); } catch (_) {}
      }
    }

    getSeason() {
      if (this.data.seasonMode === 'christmas') return 'christmas';
      if (this.data.seasonMode === 'newyear') return 'newyear';
      return detectSeasonByDate(new Date());
    }

    setSeasonMode(mode) {
      const prev = this.getSeason();
      this.data.seasonMode = mode;
      const next = this.getSeason();
      this.lastResolvedSeason = next;
      if (prev !== next) {
        if (window.ArcadeSFX) window.ArcadeSFX.seasonFlip();
        if (window.ArcadeFX) window.ArcadeFX.celebrate(65);
      }
      this.save();
    }

    toggleTabletop() {
      this.data.tabletopMode = !this.data.tabletopMode;
      this.save();
      return this.data.tabletopMode;
    }

    toggleAdventUnlockAll() {
      this.data.adventUnlockAll = !this.data.adventUnlockAll;
      this.save();
      return this.data.adventUnlockAll;
    }

    getSeasonCountdownText() {
      const now = new Date();
      const season = this.getSeason();
      const month = now.getMonth();
      const day = now.getDate();
      if (season === 'christmas') {
        if (month === 11 && day === 25) return 'Merry Christmas Day!';
        if (month === 11 && day > 25) {
          const daysLeft = 32 - day;
          return `New Year Theme Flip in ${daysLeft} day${daysLeft === 1 ? '' : 's'}!`;
        }
        const xmas = new Date(now.getFullYear(), 11, 25);
        if (now < xmas) {
          const diff = Math.ceil((xmas - now) / 86400000);
          return `${diff} day${diff === 1 ? '' : 's'} till Christmas • Flips Jan 1`;
        }
        return 'Cozy Christmas Edition • Flips Jan 1';
      } else {
        const yr = month >= 10 ? now.getFullYear() + 1 : now.getFullYear();
        return `Happy ${yr} Starlight Edition!`;
      }
    }

    toggleMute() {
      this.data.muted = !this.data.muted;
      if (window.ArcadeSFX) {
        window.ArcadeSFX.setMuted(this.data.muted);
        if (this.data.muted) window.ArcadeSFX.stopSpeak();
      }
      this.save();
      return this.data.muted;
    }

    getProfiles() {
      return this.data.profiles;
    }

    getActiveProfile() {
      return this.data.profiles.find(p => p.id === this.data.activeProfileId) || this.data.profiles[0];
    }

    getSecondProfile() {
      const p1 = this.getActiveProfile();
      let p2 = this.data.profiles.find(p => p.id === this.data.secondProfileId && p.id !== p1.id);
      if (!p2) {
        p2 = this.data.profiles.find(p => p.id !== p1.id) || null;
      }
      return p2;
    }

    setActiveProfile(id) {
      if (this.data.profiles.some(p => p.id === id)) {
        if (this.data.secondProfileId === id) {
          this.data.secondProfileId = this.data.activeProfileId;
        }
        this.data.activeProfileId = id;
        this.save();
      }
    }

    setSecondProfile(id) {
      if (this.data.profiles.some(p => p.id === id) && id !== this.data.activeProfileId) {
        this.data.secondProfileId = id;
        this.save();
      }
    }

    addProfile(name, avatarIdx, ageTier, age = null) {
      const p = createProfileObj(name, avatarIdx, ageTier, age);
      this.data.profiles.push(p);
      this.data.activeProfileId = p.id;
      this.save();
      return p;
    }

    updateProfile(id, updates) {
      const p = this.data.profiles.find(item => item.id === id);
      if (!p) return;
      if (updates.name) p.name = updates.name.trim().slice(0, 16) || p.name;
      if (updates.avatar) p.avatar = updates.avatar;
      if (updates.color) p.color = updates.color;
      if (updates.ageTier) p.ageTier = updates.ageTier;
      if (updates.age !== undefined) p.age = updates.age;
      this.save();
    }

    deleteProfile(id) {
      if (this.data.profiles.length <= 1) return false;
      this.data.profiles = this.data.profiles.filter(p => p.id !== id);
      if (this.data.activeProfileId === id) {
        this.data.activeProfileId = this.data.profiles[0].id;
      }
      if (this.data.secondProfileId === id) {
        const alt = this.data.profiles.find(p => p.id !== this.data.activeProfileId);
        this.data.secondProfileId = alt ? alt.id : null;
      }
      this.save();
      return true;
    }

    resetAllScores() {
      for (const p of this.data.profiles) {
        p.points = 0;
        p.coins = 120;
        p.wins = 0;
        p.played = 0;
        p.streak = 0;
        p.bestStreak = 0;
        p.iceCleared = 0;
        p.gamesPlayed = [];
        p.bestScores = {};
        p.badges = [];
        p.claimedCoupons = [];
        p.redeemedCoupons = [];
      }
      this.data.rivalries = {};
      this.save();
    }

    getRank(points) {
      const list = RANKS[this.getSeason()];
      let current = list[0];
      let next = null;
      for (let i = 0; i < list.length; i++) {
        if (points >= list[i].min) {
          current = list[i];
          next = list[i + 1] || null;
        }
      }
      return { current, next };
    }

    awardPoints(profileId, basePoints, opts = {}) {
      const p = this.data.profiles.find(x => x.id === profileId);
      if (!p) return { added: 0, coinsAdded: 0, newBadges: [] };

      const { gameId = null, won = true, isIceClear = false } = opts;
      p.played += 1;
      if (gameId && !p.gamesPlayed.includes(gameId)) {
        p.gamesPlayed.push(gameId);
      }

      let streakBonus = 0;
      if (won) {
        p.wins += 1;
        p.streak += 1;
        if (p.streak > p.bestStreak) p.bestStreak = p.streak;
        if (p.streak >= 2) {
          streakBonus = Math.min(50, (p.streak - 1) * 12);
        }
      } else {
        p.streak = 0;
      }

      if (isIceClear) {
        p.iceCleared = (p.iceCleared || 0) + 1;
      }

      const added = Math.max(10, Math.round(basePoints + streakBonus));
      const coinsAdded = Math.max(8, Math.round(added * 0.45));
      p.points += added;
      p.coins = (p.coins || 0) + coinsAdded;

      if (gameId) {
        const prevBest = p.bestScores[gameId] || 0;
        if (added > prevBest) p.bestScores[gameId] = added;
      }

      const newBadges = this.evaluateBadges(p, gameId, won, added);
      this.save();

      if (window.ArcadeUI && window.ArcadeUI.toast) {
        const streakTxt = streakBonus > 0 ? ` (+${streakBonus}🔥)` : '';
        window.ArcadeUI.toast(`${p.avatar} ${p.name}: +${added} pts${streakTxt} • +${coinsAdded} 🪙`);
        for (const b of newBadges) {
          window.ArcadeUI.toast(`🏅 Unlocked Trophy: ${b.icon} ${b.name}!`);
        }
      }
      return { added, coinsAdded, streakBonus, newBadges };
    }

    recordDuelResult(p1Id, p2Id, winnerId, gameId, winnerPts = 135, runnerUpPts = 45) {
      const key = [p1Id, p2Id].sort().join('__');
      if (!this.data.rivalries[key]) {
        this.data.rivalries[key] = { [p1Id]: 0, [p2Id]: 0, ties: 0 };
      }
      if (!winnerId) {
        this.data.rivalries[key].ties = (this.data.rivalries[key].ties || 0) + 1;
        this.awardPoints(p1Id, 80, { gameId, won: true });
        this.awardPoints(p2Id, 80, { gameId, won: true });
      } else {
        this.data.rivalries[key][winnerId] = (this.data.rivalries[key][winnerId] || 0) + 1;
        const loserId = winnerId === p1Id ? p2Id : p1Id;
        this.awardPoints(winnerId, winnerPts, { gameId, won: true });
        this.awardPoints(loserId, runnerUpPts, { gameId, won: false });
      }
      this.save();
    }

    recordCoopVictory(p1Id, p2Id, ptsEach = 145) {
      this.awardPoints(p1Id, ptsEach, { gameId: 'coop-boss', won: true });
      if (p2Id && p2Id !== p1Id) {
        this.awardPoints(p2Id, ptsEach, { gameId: 'coop-boss', won: true });
      }
    }

    getRivalryRecord(p1Id, p2Id) {
      if (!p1Id || !p2Id) return { p1Wins: 0, p2Wins: 0, ties: 0 };
      const key = [p1Id, p2Id].sort().join('__');
      const rec = this.data.rivalries[key] || {};
      return {
        p1Wins: rec[p1Id] || 0,
        p2Wins: rec[p2Id] || 0,
        ties: rec.ties || 0
      };
    }

    // Advent & New Year Vault Door completion
    completeAdventDoor(profileId, season, dayNum, stickerIcon) {
      const p = this.data.profiles.find(x => x.id === profileId);
      if (!p) return false;
      if (!p.adventOpened[season]) p.adventOpened[season] = [];
      if (p.adventOpened[season].includes(dayNum)) return false;

      p.adventOpened[season].push(dayNum);
      if (stickerIcon && !p.stickers.includes(stickerIcon)) {
        p.stickers.push(stickerIcon);
      }
      p.points += 60;
      p.coins = (p.coins || 0) + 45;
      const newBadges = this.evaluateBadges(p, 'advent', true, 60);
      this.save();
      if (window.ArcadeUI && window.ArcadeUI.toast) {
        window.ArcadeUI.toast(`${p.avatar} ${p.name} opened Door #${dayNum}! +60 pts • +45 🪙 • Sticker ${stickerIcon}`);
        for (const b of newBadges) {
          window.ArcadeUI.toast(`🏅 Unlocked Trophy: ${b.icon} ${b.name}!`);
        }
      }
      return true;
    }

    // Workshop Shop & Snowglobe Equip
    buyOrEquipItem(profileId, item) {
      const p = this.data.profiles.find(x => x.id === profileId);
      if (!p) return { ok: false, reason: 'No profile' };
      if (!p.ownedItems.includes(item.id)) {
        if ((p.coins || 0) < item.cost) {
          return { ok: false, reason: 'Need more coins!' };
        }
        p.coins -= item.cost;
        p.ownedItems.push(item.id);
        p.equipped[item.slot] = item.id;
        const newBadges = this.evaluateBadges(p, 'shop', false, 0);
        this.save();
        if (window.ArcadeUI && window.ArcadeUI.toast) {
          window.ArcadeUI.toast(`🛍️ Unlocked & Equipped ${item.icon} ${item.name}!`);
          for (const b of newBadges) {
            window.ArcadeUI.toast(`🏅 Unlocked Trophy: ${b.icon} ${b.name}!`);
          }
        }
        return { ok: true, bought: true };
      } else {
        p.equipped[item.slot] = item.id;
        this.save();
        return { ok: true, bought: false };
      }
    }

    // Real-Life Family Reward Coupons + Parent PIN Controls
    claimCoupon(profileId, couponId) {
      const p = this.data.profiles.find(x => x.id === profileId);
      const cp = this.data.rewardCoupons.find(c => c.id === couponId);
      if (!p || !cp) return false;
      if (p.points < cp.costPts) return false;
      if (!p.claimedCoupons.includes(couponId)) {
        p.claimedCoupons.push(couponId);
        this.save();
        return true;
      }
      return false;
    }

    toggleRedeemCoupon(profileId, couponId) {
      const p = this.data.profiles.find(x => x.id === profileId);
      if (!p) return;
      if (p.redeemedCoupons.includes(couponId)) {
        p.redeemedCoupons = p.redeemedCoupons.filter(x => x !== couponId);
      } else {
        if (!p.claimedCoupons.includes(couponId)) p.claimedCoupons.push(couponId);
        p.redeemedCoupons.push(couponId);
      }
      this.save();
    }

    addRewardCoupon(icon, title, costPts) {
      this.data.rewardCoupons.push({
        id: 'cp_' + Date.now().toString(36),
        icon: icon || '🎟️',
        title: title.trim().slice(0, 48) || 'Special Family Reward',
        costPts: Math.max(50, Number(costPts) || 500)
      });
      this.save();
    }

    deleteRewardCoupon(couponId) {
      this.data.rewardCoupons = this.data.rewardCoupons.filter(c => c.id !== couponId);
      this.save();
    }

    grantParentBonus(profileId, bonusPts, bonusCoins) {
      const p = this.data.profiles.find(x => x.id === profileId);
      if (!p) return;
      p.points += Math.max(0, Number(bonusPts) || 0);
      p.coins = (p.coins || 0) + Math.max(0, Number(bonusCoins) || 0);
      this.evaluateBadges(p, 'bonus', false, 0);
      this.save();
    }

    setParentPin(newPin) {
      const clean = String(newPin || '').trim();
      if (clean.length >= 3 && clean.length <= 8) {
        this.data.parentPin = clean;
        this.save();
        return true;
      }
      return false;
    }

    evaluateBadges(p, gameId, won, earnedPts) {
      const unlocked = [];
      const grant = (id) => {
        if (!p.badges.includes(id)) {
          p.badges.push(id);
          const def = BADGE_DEFS.find(b => b.id === id);
          if (def) unlocked.push(def);
        }
      };

      if (p.played >= 1) grant('first_play');
      if (p.points >= 300) grant('pts_300');
      if (p.points >= 1000) grant('pts_1000');
      if (p.points >= 2500) grant('pts_2500');
      if (p.bestStreak >= 3) grant('streak_3');
      if (p.bestStreak >= 6) grant('streak_6');
      if (won && gameId === 'connect4') grant('c4_champ');
      if (won && gameId === 'war') grant('war_hero');
      if ((gameId === 'math-blitz' || gameId === 'number-alchemy') && earnedPts >= 140) grant('math_whiz');
      if (won && (gameId === 'word-mystery' || gameId === 'reading-detective' || gameId === 'word-hunt' || gameId === 'word-guess')) grant('word_wizard');
      if ((p.iceCleared || 0) >= 3) grant('ice_master');
      if (won && gameId === 'coop-boss') grant('coop_hero');
      if (won && gameId === 'battleship') grant('fleet_admiral');
      const totalDoors = ((p.adventOpened && p.adventOpened.christmas ? p.adventOpened.christmas.length : 0) +
                          (p.adventOpened && p.adventOpened.newyear ? p.adventOpened.newyear.length : 0));
      if (totalDoors >= 3) grant('advent_explorer');
      if ((p.ownedItems || []).length > 5) grant('globe_stylist');
      const brainIds = ['sleigh-jam', 'logic-grid', 'nonograms', 'codebreaker', 'sudoku', 'reversi', 'lights-out', 'tower-hanoi', 'laser-maze'];
      const brainPlayed = (p.gamesPlayed || []).filter(g => brainIds.includes(g)).length;
      if (brainPlayed >= 3) grant('brain_master');
      if (won && (gameId === 'sudoku' || gameId === 'laser-maze')) grant('sudoku_pro');
      if (p.gamesPlayed.length >= 8) grant('all_rounder');

      return unlocked;
    }
  }

  window.ArcadeCatalog = { AVATARS, BADGE_DEFS, RANKS, DEFAULT_COUPONS };
  window.ArcadeStore = new ArcadeState();
})();

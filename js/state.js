/* ==========================================================================
   Arcade State, Seasonal Date Engine, Profiles, Ranks & Trophy System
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
    { id: 'math_whiz', icon: '🧮', name: 'Number Ninja', desc: 'Score 150+ in a Math game.' },
    { id: 'word_wizard', icon: '📚', name: 'Word & Story Detective', desc: 'Win a Reading or Word game.' },
    { id: 'ice_master', icon: '🧊', name: 'Ice Rink Architect', desc: 'Clear 3+ Penguin/Skater Ice Mazes.' },
    { id: 'all_rounder', icon: '🌈', name: 'Grand Explorer', desc: 'Play at least 5 different games!' }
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
    const month = d.getMonth(); // 0 = Jan ... 10 = Nov, 11 = Dec
    // Nov & Dec = Christmas theme; flips on Jan 1 (month 0+) to New Year's theme!
    if (month === 10 || month === 11) {
      return 'christmas';
    }
    return 'newyear';
  }

  function createProfileObj(name, avatarIdx, ageTier, age = null) {
    const av = AVATARS[avatarIdx % AVATARS.length];
    return {
      id: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name: name.trim().slice(0, 16) || 'Player',
      age: age,
      avatar: av.icon,
      color: av.bg,
      ageTier: ageTier === 'challenger' ? 'challenger' : 'explorer', // explorer: 7-8, challenger: 9-11
      points: 0,
      wins: 0,
      played: 0,
      streak: 0,
      bestStreak: 0,
      iceCleared: 0,
      gamesPlayed: [],
      bestScores: {},
      badges: []
    };
  }

  function getDefaultState() {
    const p1 = createProfileObj('Nolan', 1, 'explorer', 7);
    const p2 = createProfileObj('Abby', 10, 'challenger', 11);
    return {
      seasonMode: 'auto', // 'auto' | 'christmas' | 'newyear'
      muted: false,
      activeProfileId: p1.id,
      secondProfileId: p2.id,
      profiles: [p1, p2],
      rivalries: {} // key: sorted "id1__id2" -> { [id1]: wins, [id2]: wins, ties: 0 }
    };
  }

  class ArcadeState {
    constructor() {
      const saved = store.get(STORAGE_KEY);
      this.data = saved && Array.isArray(saved.profiles) && saved.profiles.length > 0
        ? Object.assign(getDefaultState(), saved)
        : getDefaultState();
      this.listeners = [];
      this.lastResolvedSeason = this.getSeason();

      // Watch for live midnight Jan 1 rollover!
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
      if (window.ArcadeSFX) window.ArcadeSFX.setMuted(this.data.muted);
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

    addProfile(name, avatarIdx, ageTier) {
      const p = createProfileObj(name, avatarIdx, ageTier);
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
        p.wins = 0;
        p.played = 0;
        p.streak = 0;
        p.bestStreak = 0;
        p.iceCleared = 0;
        p.gamesPlayed = [];
        p.bestScores = {};
        p.badges = [];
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
      if (!p) return { added: 0, newBadges: [] };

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
      p.points += added;

      if (gameId) {
        const prevBest = p.bestScores[gameId] || 0;
        if (added > prevBest) p.bestScores[gameId] = added;
      }

      const newBadges = this.evaluateBadges(p, gameId, won, added);
      this.save();

      if (window.ArcadeUI && window.ArcadeUI.toast) {
        const streakTxt = streakBonus > 0 ? ` (+${streakBonus} Streak!)` : '';
        window.ArcadeUI.toast(`${p.avatar} ${p.name}: +${added} pts${streakTxt}`);
        for (const b of newBadges) {
          window.ArcadeUI.toast(`🏅 Unlocked Trophy: ${b.icon} ${b.name}!`);
        }
      }
      return { added, streakBonus, newBadges };
    }

    recordDuelResult(p1Id, p2Id, winnerId, gameId, winnerPts = 130, runnerUpPts = 40) {
      const key = [p1Id, p2Id].sort().join('__');
      if (!this.data.rivalries[key]) {
        this.data.rivalries[key] = { [p1Id]: 0, [p2Id]: 0, ties: 0 };
      }
      if (!winnerId) {
        this.data.rivalries[key].ties = (this.data.rivalries[key].ties || 0) + 1;
        this.awardPoints(p1Id, 75, { gameId, won: true });
        this.awardPoints(p2Id, 75, { gameId, won: true });
      } else {
        this.data.rivalries[key][winnerId] = (this.data.rivalries[key][winnerId] || 0) + 1;
        const loserId = winnerId === p1Id ? p2Id : p1Id;
        this.awardPoints(winnerId, winnerPts, { gameId, won: true });
        this.awardPoints(loserId, runnerUpPts, { gameId, won: false });
      }
      this.save();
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
      if (won && (gameId === 'word-mystery' || gameId === 'reading-detective' || gameId === 'word-hunt')) grant('word_wizard');
      if ((p.iceCleared || 0) >= 3) grant('ice_master');
      if (p.gamesPlayed.length >= 5) grant('all_rounder');

      return unlocked;
    }
  }

  window.ArcadeCatalog = { AVATARS, BADGE_DEFS, RANKS };
  window.ArcadeStore = new ArcadeState();
})();

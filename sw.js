const CACHE_NAME = 'holiday-wonder-arcade-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles/index.css',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon.png',
  './js/audio-fx.js',
  './js/state.js',
  './js/content.js',
  './js/features.js',
  './js/games/connect4.js',
  './js/games/war.js',
  './js/games/math-blitz.js',
  './js/games/number-alchemy.js',
  './js/games/word-mystery.js',
  './js/games/reading-detective.js',
  './js/games/word-hunt.js',
  './js/games/memory-match.js',
  './js/games/ice-slide.js',
  './js/games/word-guess.js',
  './js/games/battleship.js',
  './js/games/air-hockey.js',
  './js/games/dots-boxes.js',
  './js/games/checkers.js',
  './js/games/coop-boss.js',
  './js/games/sleigh-jam.js',
  './js/games/logic-grid.js',
  './js/games/nonograms.js',
  './js/games/codebreaker.js',
  './js/games/sudoku.js',
  './js/games/reversi.js',
  './js/games/lights-out.js',
  './js/games/tower-hanoi.js',
  './js/games/laser-maze.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});

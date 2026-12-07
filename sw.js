// Offline support. Every page registers this worker. It saves the games as
// they're fetched, so they still open with no connection (e.g. a home-screen
// icon on a plane).
//
// Network first: online visitors always get the latest push, same as before.
// The saved copy is only used when the network fails. So nothing needs a
// version bump here when a game changes -- only add NEW pages/files to PRECACHE
// so they're saved on the first visit, before they've ever been opened.

var CACHE = 'playandlearn-v1';

var PRECACHE = [
  './',
  'about/',
  'privacy/',
  'blocks/',
  'connectthepipes/',
  'copythepattern/',
  'labyrinth/',
  'math/',
  'memory/',
  'numberpuzzle/',
  'oddoneout/',
  'othello/',
  'sudoku/',
  'tictactoe/',
  'unblock/',
  'sound.js',
  'sounds/positive.wav',
  'sounds/negative.wav',
  'sounds/complete.wav',
  'sounds/tryagain.wav',
  'fonts/ABCAreal-Regular.woff2',
  'fonts/SplineSansMono.woff2',
  'numberpuzzle/assets/badge-frame-1.svg',
  'numberpuzzle/assets/badge-frame-2.svg',
  'numberpuzzle/assets/badge-frame-3.svg',
  'numberpuzzle/assets/digit-0.svg',
  'numberpuzzle/assets/digit-1.svg',
  'numberpuzzle/assets/digit-2.svg',
  'numberpuzzle/assets/digit-3.svg',
  'numberpuzzle/assets/digit-4.svg',
  'numberpuzzle/assets/digit-5.svg',
  'numberpuzzle/assets/digit-6.svg',
  'numberpuzzle/assets/digit-7.svg',
  'numberpuzzle/assets/digit-8.svg',
  'numberpuzzle/assets/digit-9.svg',
  'manifest.json',
  'favicon.svg',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', function(e){
  // One at a time and errors ignored, so a single missing file can't stop
  // the rest from being saved.
  e.waitUntil(caches.open(CACHE).then(function(cache){
    return Promise.all(PRECACHE.map(function(url){
      return cache.add(url).catch(function(){});
    }));
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){
      return caches.delete(k);
    }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  var url = new URL(req.url);
  // Only our own files; GoatCounter etc. go straight to the network.
  // Range requests (og-video.mp4) can't be served from a saved full copy.
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;

  e.respondWith(fetch(req).then(function(res){
    if (res.ok && res.type === 'basic') {
      var copy = res.clone();
      caches.open(CACHE).then(function(cache){ cache.put(req, copy); });
    }
    return res;
  }).catch(function(){
    // ignoreSearch: pages ask for sound.js?v=... and the wavs with ?v=...,
    // so a new version string still finds the saved copy.
    return caches.match(req, { ignoreSearch: true }).then(function(hit){
      return hit || Response.error();
    });
  }));
});

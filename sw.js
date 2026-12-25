/* ICON GYM preview — offline shell (network-first for pages) */
var CACHE = 'icon-gym-v2';
var CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'hero.jpg',
  'logo.png',
  'icon-192.png',
  'g-gym.jpg',
  'g-lift.jpg',
  'g-nation.jpg',
  'g-christmas.jpg',
  'g-partner.jpg',
  'g-event.jpg'
];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE).catch(function(){}); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  if(url.origin !== location.origin) return;

  /* pages: always try the network first so edits show up immediately */
  if(req.mode === 'navigate'){
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put('index.html', copy); }).catch(function(){});
        return res;
      }).catch(function(){ return caches.match('index.html').then(function(hit){ return hit || caches.match('./'); }); })
    );
    return;
  }

  /* assets: cache first */
  e.respondWith(
    caches.match(req).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
        return res;
      }).catch(function(){ return caches.match('index.html'); });
    })
  );
});

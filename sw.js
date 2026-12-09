
const C='kcm-v43';
const F=[
  './',
  './index.html',
  './catalogue.js',
  './app.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(C).then(cache=>cache.addAll(F))
  );
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>
      Promise.all(
        keys.filter(key=>key!==C).map(key=>caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'){
    e.respondWith(
      caches.match(e.request).then(
        response=>response||fetch(e.request)
      )
    );
  }
});

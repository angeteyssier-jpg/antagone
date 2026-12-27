// Antagone : le « service worker » qui permet d'installer le jeu comme une appli
// et d'y jouer sans connexion. Il va toujours chercher la dernière version en ligne ;
// s'il n'y a pas de réseau, il sert la dernière version gardée en mémoire.
const CACHE = 'antagone-v1';
const FILES = ['./antagone.html', './manifest.json', './antagone-192.png', './antagone-512.png', './antagone-maskable-512.png', './antagone-180.png'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
    self.skipWaiting();
});

// On n'efface que les anciennes mémoires d'Antagone, jamais celles des autres applis du même site
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('antagone-') && k !== CACHE).map(k => caches.delete(k)))));
    self.clients.claim();
});

self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    e.respondWith(
        fetch(req)
            .then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); } return r; })
            .catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? c.match('./antagone.html') : Response.error()))))
    );
});

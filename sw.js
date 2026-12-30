const V = 'fwd-soccer-assistant-v31';

const SHELL = ['./', './index.html', './core.js', './stagioni.js', './jspdf.umd.min.js', './calendario.js', './rosa.js', './home.js', './esercizi.js',
'./lavagna.js', './formazioni.js', './carico.js', './test.js', './guida.js', './impostazioni.js', './manifest.json', './icon-192.png', './icon-512.png',
'./apple-touch-icon.png'];


self.addEventListener('install', e => {

  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));

});


self.addEventListener('activate', e => {

  e.waitUntil(

    caches.keys()

      .then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n))))

      .then(() => self.clients.claim())

  );

});


self.addEventListener('fetch', e => {

  const r = e.request;

  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;

  const u = new URL(r.url);

  const dati = u.pathname.endsWith('indice.json') || u.pathname.includes('/stagioni/') || u.pathname.endsWith('.js');

  if (dati || r.mode === 'navigate') {

    // rete prima, cache come ripiego: i dati e la pagina si aggiornano online e restano offline

    e.respondWith(

      fetch(r).then(res => {

        const copy = res.clone();

        caches.open(V).then(c => c.put(r, copy));

        return res;

      }).catch(() => caches.match(r).then(m => m || caches.match('./index.html')))

    );

  } else {

    e.respondWith(caches.match(r).then(m => m || fetch(r)));

  }

});

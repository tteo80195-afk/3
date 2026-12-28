/* Paramų radaras be interneto. Failų sąrašą ir versiją įrašo vite.config.ts surinkimo metu. */
const PAV = 'paramu-radaras-__VERSIJA__';
const FAILAI = __FAILAI__;
// Naujos versijos neperjungiame vidury darbo: ji įsigalioja uždarius visus langus, todėl senas puslapis visada randa savo failus.
self.addEventListener('install', (e) => e.waitUntil(caches.open(PAV).then((c) => c.addAll(FAILAI.map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('paramu-radaras-') && x !== PAV).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const is = (q) => caches.open(PAV).then((c) => c.match(q, { ignoreSearch: true }));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Pirma – tinklas, kad žmogus matytų naujausius terminus; po 4 s ar be ryšio – išsaugota kopija.
    e.respondWith((async () => {
      const sena = await is('./index.html'); const tinklas = fetch(e.request);
      if (!sena || !['./', './index.html'].some((x) => new URL(x, location.href).pathname === u.pathname)) return tinklas;
      tinklas.catch(() => undefined);
      return Promise.race([tinklas.then((r) => (r.ok ? r : sena), () => sena), new Promise((t) => { setTimeout(() => t(sena), 4000); })]);
    })());
    return;
  }
  e.respondWith(is(e.request).then((r) => r || fetch(e.request)));
});

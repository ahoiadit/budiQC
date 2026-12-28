// QC Studio – service worker untuk GitHub Pages. Dibuat oleh bundle.mjs, jangan diedit langsung.
// Hanya berkas aplikasi sendiri yang disimpan; panggilan ke OpenRouter/Anthropic/Crossref/OpenAlex tidak disentuh.
// Semua situs di satu akun github.io berbagi penyimpanan, jadi nama cache memuat alamat foldernya
// dan yang dihapus hanya cache lama milik folder ini.
const PREFIX = 'qc-studio:' + new URL('./', self.location).pathname + ':';
const CACHE = PREFIX + '1.2.0-1ba67930';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Utamakan versi terbaru dari GitHub; pakai salinan tersimpan bila sedang offline.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const cp = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, cp))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || c.match('index.html')))));
});

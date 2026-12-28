// Membundel folder aplikasi QC Studio menjadi berkas siap unggah untuk GitHub Pages.
// Pakai (Node 18+, tanpa npm install):
//   node bundle.mjs <folder QC-Studio> <folder repo>
// Yang ditulis: index.html (pustaka, font, gambar, dan worker PDF tertanam), sw.js,
// manifest.webmanifest, icon-192.png, icon-512.png, LISENSI-PUSTAKA.txt, .nojekyll
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('Pakai: node bundle.mjs <folder QC-Studio> <folder repo>'); process.exit(1); }
const read = p => readFileSync(join(src, p), 'utf8');
const stop = m => { console.error('Gagal: ' + m); process.exit(1); };

// Ganti tepat satu kemunculan; berhenti kalau sumbernya sudah berubah, supaya tidak menghasilkan bundel cacat.
function swap(text, from, to) {
  const n = text.split(from).length - 1;
  if (n !== 1) stop(`"${from}" ditemukan ${n} kali, seharusnya 1. Sesuaikan bundle.mjs dengan versi ini.`);
  return text.replace(from, () => to);
}
// Kode JS yang aman ditaruh di dalam <script>.
function js(p) {
  const s = read(p).replace(/\n?\/\/# sourceMappingURL=\S*\s*$/, '');
  if (/<\/script|<!--|\0/i.test(s)) stop(`${p} memuat teks yang tidak aman ditanam di HTML.`);
  return s.trim();
}

let html = read('index.html');
const version = (html.match(/APP_VERSION='([\d.]+)'/) || [])[1] || stop('APP_VERSION tidak ditemukan.');

// Font
const css = read('vendor/inter/inter.css').replace(/url\(([^)]+\.woff2)\)/g, (_, f) =>
  `url(data:font/woff2;base64,${readFileSync(join(src, 'vendor/inter', f)).toString('base64')})`);
html = swap(html, '<link rel="stylesheet" href="vendor/inter/inter.css">', `<style>\n${css.trim()}\n</style>`);

// Pustaka
for (const f of ['jszip', 'pdf', 'exceljs', 'pdf-lib'])
  html = swap(html, `<script src="vendor/${f}.min.js"></script>`, `<script>/* ${f} */\n${js(`vendor/${f}.min.js`)}\n</script>`);

// Worker PDF: disimpan sebagai teks, dijalankan lewat alamat blob
html = swap(html, '<style>\n  ', `<script type="text/plain" id="pdfWorkerSrc">${js('vendor/pdf.worker.min.js')}</script>\n<style>\n  `);
html = swap(html, "workerSrc='vendor/pdf.worker.min.js'",
  "workerSrc=URL.createObjectURL(new Blob([document.getElementById('pdfWorkerSrc').textContent],{type:'text/javascript'}))");

// Gambar tema (planet, awan, logo)
html = html.replace(/'(assets\/ui\/[\w-]+\.webp)'/g, (_, f) => `'data:image/webp;base64,${readFileSync(join(src, f)).toString('base64')}'`);

// Ikon ada di folder yang sama dengan index.html
html = html.replaceAll('href="assets/icon-192.png"', 'href="icon-192.png"');
if (/(?:src|href)="(?:vendor|assets)\/|'assets\//.test(html)) stop('masih ada rujukan ke folder vendor/ atau assets/.');

const manifest = read('manifest.webmanifest').replaceAll('"assets/', '"');
const build = createHash('sha256').update(html).update(manifest).digest('hex').slice(0, 8);

const sw = `// QC Studio – service worker untuk GitHub Pages. Dibuat oleh bundle.mjs, jangan diedit langsung.
// Hanya berkas aplikasi sendiri yang disimpan; panggilan ke OpenRouter/Anthropic/Crossref/OpenAlex tidak disentuh.
// Semua situs di satu akun github.io berbagi penyimpanan, jadi nama cache memuat alamat foldernya
// dan yang dihapus hanya cache lama milik folder ini.
const PREFIX = 'qc-studio:' + new URL('./', self.location).pathname + ':';
const CACHE = PREFIX + '${version}-${build}';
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
`;

const licenses = readdirSync(join(src, 'vendor/licenses')).sort().map(f =>
  `${'='.repeat(72)}\n${f.replace(/^_/, '').replace(/-LICENSE\.txt$/, '')}\n${'='.repeat(72)}\n\n${read('vendor/licenses/' + f).trim()}\n`).join('\n');

mkdirSync(out, { recursive: true });
const put = (f, s) => writeFileSync(join(out, f), s);
put('index.html', html); put('sw.js', sw); put('manifest.webmanifest', manifest);
put('LISENSI-PUSTAKA.txt', licenses); put('.nojekyll', '');
for (const i of ['icon-192.png', 'icon-512.png']) copyFileSync(join(src, 'assets', i), join(out, i));
console.log(`QC Studio ${version} (build ${build}) -> ${out}, index.html ${(html.length / 1048576).toFixed(1)} MB`);

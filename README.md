# QC Studio

Quality control dokumen DOCX dan PDF: Sanity Check (angka, argumen, sitasi) dan Cek Bahasa. Hasilnya berupa Excel temuan dan dokumen beranotasi. Aplikasi berjalan sepenuhnya di browser, tanpa server.

## Deploy ke GitHub Pages

1. Buat repo baru di GitHub, misalnya `qc-studio`. Di paket GitHub Free, repo harus **Public** agar GitHub Pages bisa dipakai.
2. Pilih **Add file > Upload files**, lalu tarik semua file di folder ini (isinya, bukan foldernya atau ZIP-nya). Klik **Commit changes**.
3. Buka **Settings > Pages**. Pada **Build and deployment**, pilih Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu beberapa menit (paling lama sekitar 10 menit), lalu buka `https://NAMA-AKUN.github.io/qc-studio/`.

File `.nojekyll` tersembunyi di sebagian komputer. Kalau tidak ikut terunggah, aplikasi tetap jalan.

Lewat git:

```bash
git init -b main
git add .
git commit -m "QC Studio"
git remote add origin https://github.com/NAMA-AKUN/qc-studio.git
git push -u origin main
```

## Sebelum membagikan alamatnya

- **Situsnya publik.** Siapa pun yang tahu alamatnya bisa membuka aplikasi dan membaca kodenya, termasuk instruksi AI dan aturan Mode Sisir di dalamnya.
- **Tidak ada API key di dalam file ini.** Setiap pengguna memasukkan key miliknya sendiri di aplikasi. Jangan pernah menaruh key di repo.
- **Dokumen tidak dikirim ke GitHub.** Yang keluar dari browser sama dengan versi lokal: teks dokumen dan sumber ke OpenRouter/Anthropic saat cek AI, DOI ke Crossref/DataCite, serta DOI/judul rujukan ke OpenAlex.
- **Penyimpanan browser dipakai bersama satu akun.** Semua situs di `NAMA-AKUN.github.io` bisa memakai API key ("Ingat key") dan membaca riwayat yang tersimpan. Pakai akun atau organisasi yang semua situsnya Anda percaya, atau pasang domain sendiri untuk repo ini di **Settings > Pages > Custom domain**.
- **Data versi lokal tidak ikut pindah.** API key dan riwayat di `localhost:8765` tetap di sana. Key perlu dimasukkan sekali lagi di alamat baru.

## API key terkunci setelah dipasang

Setelah key disimpan, aplikasi hanya menampilkan empat karakter terakhirnya. Key tidak bisa dilihat atau disalin lagi dari aplikasi, hanya bisa diganti atau dihapus. Bila "Ingat key" dicentang, key disimpan terenkripsi di browser itu. Key dari versi 1.2.0 dan sebelumnya dipindahkan otomatis.

Batasnya: browser tetap harus mengirim key ke OpenRouter/Anthropic, jadi orang yang paham alat developer (F12) di browser yang sama masih bisa menemukannya. Supaya aman:

- pakai satu key per orang, jangan satu key untuk semua;
- pasang batas kredit pada setiap key di OpenRouter;
- kalau satu key kantor mau dipakai bersama tanpa bisa dilihat siapa pun, key harus ditaruh di server perantara, bukan di GitHub Pages.

## Memperbarui

Unggah file versi baru dengan nama yang sama. Pengguna mendapat versi terbaru saat membuka atau memuat ulang halaman, termasuk yang sudah memakai "Pasang aplikasi".

Untuk membuat bundel dari folder QC-Studio versi berikutnya (butuh Node.js 18+):

```bash
node bundle.mjs path/ke/QC-Studio .
```

## Memakai tanpa internet atau tanpa GitHub

- Setelah dibuka sekali, aplikasi tetap terbuka saat offline. Cek AI dan cek DOI tetap butuh internet.
- `index.html` juga bisa dibuka langsung dengan double-click di Chrome. Pustaka dan font sudah ada di dalamnya.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Seluruh aplikasi, termasuk pustaka, font, dan pembaca PDF |
| `sw.js` | Mode offline |
| `manifest.webmanifest`, `icon-*.png` | Tombol "Pasang aplikasi" dan ikon |
| `bundle.mjs` | Pembuat bundel, hanya dipakai saat memperbarui |
| `LISENSI-PUSTAKA.txt` | Lisensi pustaka pihak ketiga |
| `.nojekyll` | Memberi tahu GitHub untuk menyajikan file apa adanya |

# App Speed Rules & Performance Checklist (FAST Standard)

Dokumen ini adalah panduan **aturan performa & kecepatan aplikasi** yang berdiri terpisah dari komponen visual UI Kit (`DESIGN_SYSTEM.md`), agar bisa diterapkan secara otomatis di project **Antigravity Windows** Anda (termasuk saat menggunakan akun berbeda).

> Prinsip utama: **Aplikasi lambat diam-diam kehilangan pengguna.** Aplikasi yang dibangun cepat (vibe-coded) sering dirilis tanpa pengecekan waktu muat. Temukan apa yang memperlambat aplikasi Anda, perbaiki satu langkah demi satu langkah, lalu uji di **HP nyata dan jaringan lambat (Slow 4G)**.

---

## 0. Cara Pakai di Antigravity Windows (Akun Berbeda)

Simpan dua file aturan ini berdampingan di dalam project Antigravity Windows Anda:
- `.agent/rules/design-system.md` *(salinan dari `DESIGN_SYSTEM.md` — untuk aturan UI/UX visual)*
- `.agent/rules/app-speed-rules.md` *(salinan dari file ini — untuk aturan kecepatan, bundle, jaringan, dan uji perangkat)*

Karena berada di folder `.agent/rules/`, Antigravity akan otomatis mematuhi kedua standar tersebut di setiap prompt dan fitur baru tanpa harus menempel ulang instruksi panjang.

### Master Prompt Audit Kecepatan (Sekali Jalan)
Salin dan kirim prompt ini di Antigravity Windows untuk mengaudit aplikasi yang sudah ada:

> *"Baca file `APP_SPEED_RULES.md` (atau `.agent/rules/app-speed-rules.md`) dan jalankan audit App Speed Checklist (FAST) secara bertahap pada aplikasi ini: temukan bottleneck LCP (<2.5s), INP (<200ms), CLS (<0.1), dan ukuran bundle awal; pisahkan route/vendor chunk (<200KB gzip); optimalkan gambar & font; hilangkan request waterfall dengan Promise.all + Cache-First SWR; aktifkan kompresi server gzip/brotli & cache header tepat; cegah re-render berlebih & daftar >100 baris tanpa paginasi/virtualisasi; gunakan Optimistic UI + shimmer skeleton; lalu laporkan hasil sebelum vs sesudah tiap langkah dan verifikasi kesiapan uji 375px pada Slow 4G + 4× CPU slowdown."*

---

## 1. Anggaran Performa Wajib (Performance Budgets)

Setiap halaman dan fitur baru wajib memenuhi target minimum berikut pada profil **Mobile (375px, Slow 4G, 4× CPU throttling)**:

| Metrik | Target Maksimum | Arti Praktis |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | `< 2.5 detik` | Konten utama tampil cepat tanpa menatap layar kosong |
| **INP** (Interaction to Next Paint) | `< 200 ms` | Klik tombol, filter, dan ketikan input merespons seketika |
| **CLS** (Cumulative Layout Shift) | `< 0.1` | Tidak ada konten melompat saat gambar/font/data masuk |
| **Initial JS Bundle** | `< 200 KB (gzip)` | Halaman pertama tidak mengunduh kode halaman lain yang belum dibuka |
| **Visual Action Feedback** | `< 100 ms` (ideal `0 ms`) | Aksi sering (toggle, simpan, cari) langsung merespons tanpa spinner pemblokir |
| **DOM Active Rows** | `≤ 100 baris` | Tabel/daftar panjang wajib dipaginasi atau divirtualisasi |

---

## 2. Sepuluh Aturan & Prompt Perbaikan (FAST Checklist)

### Step 01 · Ukur Baseline Core Web Vitals Sebelum Mengubah Kode
- **Aturan**: Jangan menebak bottleneck. Ukur dulu LCP, INP, CLS, ukuran bundle hasil build (`reportCompressedSize: true`), dan waterfall request di tab Network.
- **Fix Prompt**:
  > *"Audit performa aplikasi ini dari kode build dan entry point: identifikasi 5 penyebab terbesar yang memperlambat LCP (>2.5s), INP (>200ms), dan CLS (>0.1) pada perangkat mobile. Urutkan dari dampak terbesar ke terkecil, lalu perbaiki satu per satu secara terukur."*

### Step 02 · Code Splitting per Halaman & Vendor Chunking Terpisah
- **Aturan**:
  - Setiap halaman, modal kompleks, atau modul chart/editor berat wajib dimuat dengan `React.lazy()` + `<Suspense>` berisi skeleton (bukan spinner kosong).
  - Pisahkan chunk vendor stabil (`react`, `motion`, `lucide-react`) di konfigurasi bundler (`vite.config.ts` → `build.rollupOptions.output.manualChunks`) agar perubahan kode fitur tidak membatalkan cache vendor di browser pengguna.
  - Tangani error chunk usang setelah deploy dengan `lazyWithRetry` dan listener `vite:preloadError`.
- **Fix Prompt**:
  > *"Pisahkan halaman dan panel berat menggunakan React.lazy() + Suspense dengan fallback skeleton, dan konfigurasi bundler (Vite manualChunks / Next.js dynamic import) untuk memisahkan vendor stabil (react, animation, icons) agar ukuran initial JS di bawah 200KB gzip dan cache browser tahan lama."*

### Step 03 · Optimasi Gambar, Lazy-Load & Dimensi Eksplisit (Anti-CLS)
- **Aturan**:
  - Setiap `<img>` wajib memiliki `width`/`height` atau `aspect-ratio` eksplisit agar CLS = 0.
  - Gunakan `loading="lazy"` dan `decoding="async"` untuk semua gambar di bawah lipatan layar (*below the fold*).
  - Gunakan `fetchpriority="high"` hanya untuk satu gambar hero LCP di atas layar.
  - Sajikan format modern (**WebP / AVIF**) dengan resolusi sesuai kontainer (jangan kirim foto 4000px untuk kartu 320px).
- **Fix Prompt**:
  > *"Audit semua tag <img> dan media: pastikan setiap gambar memiliki width/height atau aspect-ratio eksplisit (CLS = 0), gunakan loading=\"lazy\" dan decoding=\"async\" untuk gambar di bawah fold, set fetchpriority=\"high\" hanya pada gambar hero LCP, serta rekomendasikan format WebP/AVIF sesuai ukuran tampilan."*

### Step 04 · Font Loading Cepat (Preconnect, Swap & Pangkas Bobot)
- **Aturan**:
  - Gunakan `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` untuk Google Fonts.
  - Wajib `display=swap` agar teks langsung terlihat dengan fallback sistem sebelum webfont selesai.
  - Maksimal **2 font family** dan hanya muat bobot yang benar-benar dipakai.
- **Fix Prompt**:
  > *"Optimalkan pemuatan font di HTML/CSS: tambahkan rel=\"preconnect\" ke host font, pastikan font-display: swap aktif agar teks langsung terbaca, pangkas bobot font yang tidak digunakan (maksimal 2 font family), dan gunakan font-variant-numeric: tabular-nums pada angka metrik."*

### Step 05 · Pangkas Package Berat & Kunci Animasi ke GPU Compositor
- **Aturan**:
  - Hapus dependency tidak terpakai dari `package.json`; hindari impor seluruh library jika hanya butuh 1 fungsi.
  - Animasikan **hanya** `transform` dan `opacity`. Dilarang menganimasikan `top`, `left`, `width`, `height`, atau `margin` karena memicu *layout thrashing* di CPU ponsel.
  - Aksi harian berfrekuensi tinggi (`100×/hari`, seperti pencarian instan & ganti tab) wajib `0ms` instan.
- **Fix Prompt**:
  > *"Periksa package.json dan seluruh import: hapus dependency tidak terpakai, ganti import penuh menjadi import modular yang tree-shakeable, dan audit semua animasi CSS/JS agar hanya menganimasikan transform dan opacity (hindari top/left/width/height/margin)."*

### Step 06 · Hilangkan Request Waterfall & Terapkan Cache-First SWR
- **Aturan**:
  - Jangan memanggil API secara berurutan (`await a(); await b();`) jika keduanya independen — selalu gunakan `Promise.all()`.
  - Terapkan pola **Cache-First / Stale-While-Revalidate (SWR)**: tampilkan data terakhir dari memori/`localStorage` seketika (`0ms`), lalu refresh diam-diam di latar belakang.
  - Preload chunk halaman saat hover/focus navigasi.
- **Fix Prompt**:
  > *"Cari semua request API berurutan (waterfall) di komponen dan halaman: gabungkan fetch independen menggunakan Promise.all(), terapkan strategi Cache-First / Stale-While-Revalidate (tampilkan data terakhir dari cache seketika, lalu refresh diam-diam di latar), dan preload data halaman saat hover/focus."*

### Step 07 · Kompresi Server (Gzip/Brotli) & Cache Header Produksi
- **Aturan**:
  - Aktifkan kompresi `gzip` / `brotli` pada respons API JSON (`>= 1KB`) dan aset teks dengan header `Vary: Accept-Encoding`.
  - Aset ber-hash (`/assets/*`) wajib menggunakan `Cache-Control: public, max-age=31536000, immutable` dan mengembalikan `404` (bukan `index.html`) jika file tidak ditemukan.
  - Entry `index.html` wajib `Cache-Control: no-store, no-cache, must-revalidate` agar browser selalu mengambil manifest chunk terbaru setelah deploy.
- **Fix Prompt**:
  > *"Tambahkan kompresi gzip/brotli pada server API & aset teks (untuk payload ≥ 1KB) beserta header Vary: Accept-Encoding. Pastikan aset ber-hash di /assets memakai Cache-Control: public, max-age=31536000, immutable, dan index.html memakai Cache-Control: no-store agar pengguna tidak pernah terkena error stale chunk."*

### Step 08 · Cegah Re-Render Berlebih & Virtualisasi Daftar Panjang
- **Aturan**:
  - Bungkus filter/sort/agregasi berat dengan `useMemo`.
  - Isolasi state yang sering berubah (input ketikan, timer, hover) ke komponen kecil agar tidak memicu re-render satu halaman penuh.
  - Daftar atau tabel dengan lebih dari **100 baris** wajib dipaginasi atau divirtualisasi.
- **Fix Prompt**:
  > *"Audit komponen dengan daftar besar, tabel, atau filter live: bungkus komputasi berat dengan useMemo, stabilkan callback dengan useCallback bila perlu, pisahkan state yang sering berubah agar tidak me-render ulang seluruh halaman, dan terapkan paginasi atau virtualisasi untuk daftar > 100 baris."*

### Step 09 · Optimistic UI & Shimmer Skeleton (Zero Blocking Spinner)
- **Aturan**:
  - Untuk aksi cepat (toggle, centang, like, simpan item), perbarui state UI seketika (`0ms`), sinkronkan ke server di latar, dan lakukan rollback otomatis + toast jika gagal.
  - Ganti layar kosong atau spinner tengah layar dengan **shimmer skeleton** yang ukurannya identik dengan konten akhir.
  - Dukung antrean mutasi offline (*offline queue*) untuk aksi penting yang bisa disinkronkan saat koneksi kembali.
- **Fix Prompt**:
  > *"Ubah aksi pengguna berfrekuensi tinggi (toggle, simpan, tandai selesai, bookmark) menjadi Optimistic UI: perbarui tampilan seketika (0ms), sinkronkan ke server di latar, dan lakukan rollback + toast error hanya jika gagal. Ganti spinner layar penuh dengan shimmer skeleton berbentuk konten asli."*

### Step 10 · Uji di HP Nyata & Jaringan Slow 4G + 4× CPU Throttling
- **Aturan**: Jangan pernah menyatakan aplikasi "cepat" hanya dari localhost laptop + Wi-Fi kantor. Sebelum rilis, wajib lakukan verifikasi:
  1. Buka pada perangkat **ponsel nyata** (atau viewport `375px` dengan Chrome DevTools **Network: Slow 4G**, **CPU: 4× slowdown**, **Disable cache**).
  2. Cek waktu tampilan pertama (`LCP < 2.5s`) dan respons ketukan (`INP < 200ms`).
  3. Cek tidak ada horizontal overflow (`scrollWidth <= innerWidth`) dan semua target sentuh minimal `44×44px` / `48×48dp`.
  4. Uji kondisi **Offline / koneksi putus-nyambung**: pastikan aplikasi tetap tampil ramah dan tidak crash.
- **Fix Prompt**:
  > *"Susun checklist verifikasi pra-rilis khusus perangkat mobile nyata (375px) dengan Chrome DevTools Network = Slow 4G, CPU = 4× slowdown, dan Disable Cache: periksa waktu first paint, respons sentuhan tombol (≥ 44px), tidak ada horizontal overflow, dan setiap error jaringan tetap menampilkan fallback yang ramah."*

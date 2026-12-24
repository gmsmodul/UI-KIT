# Global UI Design System Specification (UI KIT Standard)

Dokumen ini adalah panduan aturan UI/UX global yang dapat langsung disalin ke project **Antigravity Windows** (baik sebagai `DESIGN_SYSTEM.md` di root project maupun `.agent/rules/design-system.md` agar otomatis dipatuhi di setiap prompt, termasuk di akun berbeda).

---

## 0. Cara Pakai di Antigravity Windows (Akun Berbeda)

### Langkah 1 — Salin File Inti UI Kit ke Project Anda
Salin file-file berikut dari project UI Kit ini ke project target Anda (boleh diletakkan di `src/` langsung atau di folder referensi `ui-kit-ref/`):

**Dependencies (`package.json`):**
```bash
npm install motion lucide-react
```
*(Pastikan Tailwind CSS v4 dan `@tailwindcss/vite` sudah terpasang.)*

**Font & Theme Boot Script (`index.html`):**
- Muat Google Fonts **Figtree** & **Manrope** (`400;500;600;700;800`).
- Salin `<script>` inisialisasi `dark` class (`localStorage` key `uikit_theme_v1`) dan `data-font` (`uikit_font_v1`) di `<head>` agar tidak terjadi *flash* tema saat halaman dimuat.

**Stylesheet & Token Global:**
- `src/index.css` — Tailwind v4 `@custom-variant dark`, token Rose (`--color-primary-*`), token spacing (`--space-in-group`, `--space-card`, `--space-between-groups`, `--space-thumb-btn`, `--space-btn-gap`), concentric border radius (`.card-concentric`, `.card-concentric-inner`, `.card-concentric-sm/md/lg`), 3-layer shadow (`.shadow-layered`, `.shadow-layered-hover`, `.shadow-layered-float`, `.shadow-layered-top`), `.icon-hit-target`, `.touch-target-44`, `.touch-target-48`, `.btn-thumb-row`, `.btn-thumb-48`, `.ui-instant`, `.ui-press-squash`, `.kpi-value`, `.safe-area-pb`, `.ui-stagger`, dan scrollbar kapsul.

**Konstanta & Utilitas Inti:**
- `src/constants/buttonStyles.ts` — Kelas tombol standar (`ACTION_BTN_PRIMARY`, `ACTION_BTN_SECONDARY`, `ACTION_BTN_SOFT_PRIMARY`, `ACTION_BTN_DARK`, `ACTION_BTN_DANGER_SOFT`).
- `src/constants/shellThemes.ts` — Gradasi halus sidebar per kategori (Light & Dark mask).
- `src/constants/theme.ts` — Palet pastel semantik (`periwinkle`, `peach`, `coral`, `mint`).
- `src/utils/motionRules.ts` — Budget Doherty `<400ms` (`DOHERTY_THRESHOLD_MS`, `MOTION_TIMING`, `MOTION_EASE`), aturan frekuensi (`shouldAnimateForFrequency`), katalog 19 aturan animasi (`NINETEEN_ANIMATION_RULES`), dan helper stagger `40ms` cap `300ms` (`getCappedStaggerStepMs`, `getCappedStaggerDelaySec`, `UNIFIED_LIST_EXIT`).
- `src/utils/uiMotionSound.ts` — Audio micro-interaction ringan (`pop`, `land`, `tick`, `success`).

**Komponen UI Siap Pakai (`src/components/ui/`):**
- `IconHitButton.tsx` — Tombol ikon kecil (`16px–20px`) dengan hitbox `>= 24px` (web) dan `44pt/48dp` (touch).
- `RollingNumber.tsx` — Odometer/digit bergulir berbasis spring + `tabular-nums`.
- `PageTransition.tsx` — Transisi antar halaman directional + `prefers-reduced-motion`.
- `CustomSelect.tsx` — Dropdown kustom dengan pencarian, tombol clear ber-hitbox lebar, dan chevron rapi (`pr-4`).
- `ToggleSwitch.tsx` — Switch berbasis spring physics.
- `ToastContainer.tsx` — Notifikasi toast dengan animasi exit lebih cepat dari enter.
- `UiLoader.tsx` & `UiSkeleton.tsx` — 20 varian loader & shimmer skeleton.
- `ValidatedField.tsx`, `SplitFilterButton.tsx`, `ElasticPullToRefresh.tsx`, `ProfileCard.tsx`.

**Layout Shell Referensi (`src/components/layout/`):**
- `Sidebar.tsx`, `Header.tsx`, `MobileBottomNav.tsx`.

### Langkah 2 — Pasang sebagai Workspace Rule di Antigravity
Simpan file ini di salah satu lokasi berikut dalam project Antigravity Windows Anda:
- `.agent/rules/design-system.md` *(direkomendasikan agar otomatis terbaca di setiap sesi)*, atau
- `DESIGN_SYSTEM.md` di root folder project.

> **Bonus Performa (App Speed Checklist · FAST):** Salin juga file pendamping **`APP_SPEED_RULES.md`** ke **`.agent/rules/app-speed-rules.md`** agar aturan kecepatan (LCP `<2.5s`, INP `<200ms`, CLS `<0.1`, code splitting/vendor chunking, kompresi gzip, anti-waterfall, Optimistic UI, dan uji HP nyata Slow 4G) ikut diterapkan otomatis berdampingan dengan standar UI Kit ini.

### Langkah 3 — Prompt Aktivasi di Antigravity Windows
Salin dan kirim perintah ini di chat Antigravity:

> *"Baca file `DESIGN_SYSTEM.md` (atau `.agent/rules/design-system.md`) dan `APP_SPEED_RULES.md` (atau `.agent/rules/app-speed-rules.md`) beserta file referensi UI Kit yang sudah saya salin. Jadikan seluruh aturan warna, Light/Dark mode, tipografi Figtree/Manrope, 5 aturan spacing (`8/16/24px`), concentric border radius card (`max(R_luar - border - padding, R_luar / 2)`), 3-layer shadow (`~6%` hitam), 6 jenis pop-up (Modal, Bottom sheet, Toast, Popover, Drawer, Full-screen takeover), struktur form, icon hit target (`24px`/`44pt`/`48dp`), 19 aturan animasi UI (Doherty `<400ms`, `100–500ms`, frekuensi `100×/hari = 0ms`, 9 prinsip Disney, 8 pola inti, stagger `40ms` cap `300ms` & exit serempak), responsivitas 375px, serta 10 aturan kecepatan aplikasi (FAST checklist) sebagai **standar global** di aplikasi ini. Migrasikan layout, halaman, modal, tabel, dan komponen yang sudah ada agar 100% konsisten dan cepat, lalu terapkan standar ini di setiap fitur baru."*

---

## 1. App Shell & Dual-Theme Architecture (Light & Dark Mode)

### Tailwind v4 Dark Mode (Wajib)
Selalu deklarasikan custom variant tepat di bawah `@import "tailwindcss";`:
```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```
- **Larangan:** Jangan pernah menggunakan hack CSS `!important` untuk membalik warna dark/light. Setiap surface, border, dan teks wajib memiliki pasangan kelas Light & Dark yang lengkap.

### Struktur Shell Konsentris
- **Outer Frame:** `bg-[#E8E9F0] dark:bg-[#0B0D10] p-2 sm:p-4`
- **Container Shell:** `bg-white dark:bg-[#16191F] rounded-[22px] sm:rounded-[26px] md:rounded-[28px] border border-white/80 dark:border-white/[0.08]` dengan *whisper-soft sidebar tint* yang larut ke putih/slate.
- **Main Content Surface:** `bg-white dark:bg-[#121418] m-2 rounded-[14px] sm:rounded-[16px] md:rounded-[18px] border border-[#E4E7EE] dark:border-white/[0.10]`
- **Elevated Card / Popover (Dark Mode):**
  - Surface level 1 (canvas): `#121418`
  - Surface level 2 (card): `#15181E` / `#16191F`
  - Surface level 3 (hover / input / nested control): `#1B1E24` / `#1E222B`
  - Surface level 4 (popover / dropdown): `#252A34/95` + subtle top hairline highlight `inset 0 1px 0 rgba(255,255,255,0.07)`
- **Hindari `#000000` murni** untuk latar belakang utama agar mata tidak lelah dan hierarki elevasi tetap terbaca.

---

## 2. Color & Contrast System (60 · 30 · 10)

### Brand Accent (Rose)
```css
--color-primary-50:  #fef1f5;
--color-primary-100: #fde0e9;
--color-primary-200: #fbc2d4;
--color-primary-300: #f895b5;
--color-primary-400: #f45d8e;
--color-primary-500: #ee2e65; /* Primary CTA */
--color-primary-600: #ee2e65;
--color-primary-700: #c11448;
--color-primary-800: #9d113c; /* High-contrast text on light rose tint */
--color-primary-900: #831236;
--color-primary-950: #4e051c;
```

### Teks & Kontras (Minimal WCAG AA `4.5 : 1`)
- **Primary Text:** `text-[#1C1D21] dark:text-[#F3F4F6]`
- **Secondary / Body Text:** `text-[#5A5D67] dark:text-gray-300` (atau `text-gray-600 dark:text-gray-400`)
- **Form Label:** `text-[#374151] dark:text-gray-200` (`13px–14px`, `font-medium`, Sentence Case)
- **Muted / Optional Text:** `text-[#9CA3AF]` *(hanya untuk hint opsional/non-kritis)*
- **Aturan Semantik:** Jangan pernah menyampaikan status (sukses, peringatan, error) hanya lewat warna—selalu pasangkan dengan label teks atau ikon.

---

## 3. Typography & Metadata Discipline

- **Font Families:** `--font-sans: "Figtree", "Manrope", ui-sans-serif, system-ui, sans-serif;`
- **Body Readability:** `line-height: 1.5` (`leading-relaxed`) untuk seluruh teks isi/paragraf.
- **Tabular Numerals:** Wajib gunakan `tabular-nums` (atau `font-mono tabular-nums`) pada semua angka KPI, tabel, counter, waktu, dan badge hitung agar tidak bergeser saat nilainya berubah.
- **Sentence Case Labels:** Gunakan *Sentence Case* untuk label form dan judul bagian (contoh: `Tautan ke halaman` + `(Opsional)` tipis abu-abu, BUKAN `TAUTAN KE HALAMAN (OPSIONAL)`).
- **Zero-Pill Metadata:** Jangan membungkus metadata statis (tanggal, kategori, durasi baca, nama divisi) dalam kapsul/pill chip. Tampilkan sebagai teks bersih dengan pemisah `·` atau `/`.

---

## 4. 5 Aturan Spacing Wajib (`8 · 16 · 24`)

Setiap layar, halaman, kartu, dan komponen wajib mengikuti 5 aturan berikut:

| No | Aturan | Token / Kelas Tailwind | Penerapan |
| :- | :--- | :--- | :--- |
| **01** | **Satu skala (`8, 16, 24`)** | `gap-2` (`8px`), `gap-4` (`16px`), `gap-6` (`24px`) | Hentikan angka acak (`5px`, `7px`, `14px`, `20px`, `28px`) pada layout utama. |
| **02** | **Kelompokin (`8` / `24`)** | `space-y-2` / `gap-2` di dalam grup · `space-y-6` / `gap-6` antar grup | Elemen yang saling berhubungan rapat `8px`; grup berbeda dipisah `24px`. |
| **03** | **Satu margin** | `px-4 sm:px-6` | Header, konten halaman, sidebar header, dan tab/body kartu semuanya dimulai dari garis vertikal kiri-kanan yang sama (`16px` mobile / `24px` desktop). |
| **04** | **Padding rata 4 sisi** | `p-4` (`16px`) atau `p-4 sm:p-6` (`16px`/`24px`) | Jarak di dalam card seragam pada atas, kanan, bawah, dan kiri. |
| **05** | **Ruang jempol (`48` / `8`)** | `h-12` / `.btn-thumb-48` (`48px`) + `gap-2` / `.btn-thumb-row` (`8px`) | Tombol aksi nyaman untuk jempol (`48px` di mobile/form utama), dan semua pasangan tombol memiliki jarak minimal `8px`. |

---

## 5. Form Layout, Buttons & 5 Core UI/UX Rules

### Struktur Form & Modal
1. **3 Kelompok Logis** (dipisah `gap-6` atau garis divider tipis):
   - **Informasi Utama:** Grid proporsi **75% : 25%** (`grid-cols-12` → `col-span-9` & `col-span-3`) untuk field utama & nomor/kode ringkas, diikuti textarea konten utama tepat di bawahnya.
   - **Pengaturan Tambahan / Opsional:** Kelompokkan **50% : 50%** di dalam subtle container (`bg-[#F9FAFB] dark:bg-[#181B21] p-4 rounded-xl border`). Jika pemicu utama belum dipilih, **nonaktifkan (`disabled`) atau sembunyikan** field turunannya.
   - **Tampilan / Gaya:** Sertakan **color dot** di kiri label warna aksen (mis. titik `#ee2e65` sebelum `Rose (Brand)`).
2. **Spasi Form:** Jarak antar baris minimal `20px–24px` (`gap-5` / `gap-6`), jarak label ke input dekat di `6px–8px` (`mb-1.5` / `mb-2`).
3. **Sudut & Focus Ring:** Input menggunakan `rounded-lg` (`8px`), border tegas (`border-[#D1D5DB] dark:border-white/[0.14]`), dan focus ring Rose (`focus:border-[#ee2e65] focus:ring-2 focus:ring-[#ee2e65]/20`).
4. **Detail Mikro:**
   - Ikon panah dropdown (`<select>` / `CustomSelect`) diberi padding kanan minimal `12px–16px` (`pr-4` / `right-3.5`).
   - Textarea kaya teks menyediakan mini toolbar ringkas (`B`, `I`, `U`, `List`) di bagian atas kotak.

### Hierarki Tombol & One Main Button
- Setiap grup aksi (header, modal footer, form, kartu) hanya boleh memiliki **maksimal 1 tombol primary** (`bg-[#ee2e65] text-white`). Tombol lain menggunakan varian secondary/ghost.
- Semua tombol wajib satu baris (`whitespace-nowrap shrink-0`).

---

## 6. Icon Hit Targets (Ikon Kecil, Area Klik/Sentuh Lebar)

- Ikon visual tetap ringkas dan tajam pada **`16px–20px`**, tetapi area interaktifnya **tidak boleh menuntut jari yang presisi**:
  - **Web (fine pointer / mouse):** minimal **`24 × 24 CSS px`**.
  - **Ponsel (coarse pointer / touch):** minimal **`44pt` (iOS)** atau **`48dp` (Android)**.
- Implementasi standar: gunakan komponen `IconHitButton` atau kelas CSS `.icon-hit-target` / `.icon-hit-target-48` yang memakai pseudo-element `::after` transparan terpusat tanpa merusak ukuran visual layout.

---

## 7. Motion, Stagger & Interaction Standards

Bungkus root aplikasi dengan `<MotionConfig reducedMotion="user">` dari `motion/react`.

### 8 Pola Animasi Inti
1. **Shared Element (`layoutId`):** Item yang diklik tumbuh mulus menjadi layar/modal berikutnya.
2. **Spring Physics (Wajib untuk Semua Toggle):** Gunakan spring (`type: 'spring', stiffness: 460–480, damping: 28, mass: 0.72`) untuk **seluruh toggle/switch** (`<ToggleSwitch />` — dilarang memakai switch CSS `translate-x` polos), drag, popover, dan bottom sheet.
3. **Morph:** Satu bentuk berubah halus menjadi status berikutnya (mis. tombol Submit → Loading → Sukses).
4. **Capped Stagger List & Unified Exit:**
   - Setiap baris masuk beruntun dengan jeda **`40ms` per baris**.
   - **Batas total penyebaran (`cap`) maksimal `300ms`** seberapa pun panjang daftarnya: `step = Math.min(40, 300 / (count - 1))` (gunakan `getCappedStaggerDelaySec(index, count)` dari `src/utils/motionRules.ts`).
   - **Saat daftar ditutup, semua baris keluar serempak bersama-sama (`delay: 0`, durasi cepat `110ms–130ms`)**—jangan pernah melakukan reverse-stagger lambat saat menutup menu/popover.
5. **Layout Animation (`layout` / FLIP):** Geser elemen ke posisi baru dengan mulus alih-alih melompat.
6. **Rolling Numbers:** Gunakan `<RollingNumber />` agar digit angka bergulir secara vertikal seperti odometer.
7. **Exit Animation Lebih Cepat:** Animasi keluar (`110ms–150ms`) selalu lebih cepat daripada animasi masuk (`180ms–260ms`).
8. **Reduced Motion:** Ketika `prefers-reduced-motion: reduce` aktif, ganti seluruh pergeseran besar/scale/spring dengan *cross-fade* opacity ringan (`120ms–150ms`).

### Drag & Drop Standard
- Gunakan pola **#4 Make Room** (item di sekitarnya bergeser memberi ruang secara halus saat di-drag) dan **#5 Tilt Lift** (kartu yang diangkat sedikit miring + elevasi shadow halus saat dipegang).

### Budget Performa & 19 Aturan Animasi UI
- **Doherty Threshold (`< 400ms`, IBM 1982):** Balas setiap interaksi di bawah `400ms` (atau tampilkan feedback optimis instan) agar pengguna tetap dalam kondisi *flow*.
- **Timing Window (`100–500ms`, NN/g):** Micro-feedback `130–180ms`, transisi standar `200–280ms`, drawer/sheet `280–340ms`. Hindari durasi lamban `> 500ms`.
- **Aturan Frekuensi (`100×/hari = 0ms`, Emil Kowalski):** Aksi berfrekuensi tinggi (ketik filter pencarian, shortcut keyboard, lompat command palette) tidak boleh dianimasikan—gunakan `.ui-instant` / `shouldAnimateForFrequency(usesPerDay)` agar langsung merespons `0ms`.
- **9 Prinsip Disney untuk UI (1981):** *Squash & Stretch* (`.ui-press-squash`), *Anticipation*, *Staging* (scrim fokus), *Follow Through & Overlap*, *Slow In & Slow Out* (non-linear), *Arcs*, *Secondary Action*, *Timing & Weight*, dan *Subtle Exaggeration* (micro-overshoot spring 2–4%).
- **Compositor-Only (60fps GPU):** Hanya animasikan `transform`, `opacity`, dan `filter`—hindari animasi `width`, `height`, `top`, `left`, atau `margin` saat hover/scroll.

---

## 8. Responsivitas Mobile (`375px`) & Safe Area

- **Anti Auto-Zoom iOS:** Input, textarea, dan select wajib `font-size: 16px` pada viewport `< 640px`.
- **Angka KPI Anti-Overflow:** Gunakan `.kpi-container` + `.kpi-value` (`clamp(...)`, `white-space: nowrap`, `tabular-nums`) agar angka besar tidak pernah terpotong atau turun dua baris di layar sempit.
- **Safe Area Bawah:** Tambahkan `.safe-area-pb` (`padding-bottom: env(safe-area-inset-bottom, 0px)`) pada bottom bar dan container scroll mobile.
- **Sticky Height Cap:** Total tinggi elemen fixed/sticky di mobile tidak boleh melebihi 15% tinggi viewport.

---

## 9. 3-Layer Stacked Shadows (Elevasi Natural ~6% Hitam)

- **Larangan:** Jangan menggunakan satu bayangan berat/blur lebar tunggal (terlihat menempel atau kotor).
- **Standar Wajib:** Tumpuk **3 lapisan bayangan tipis** masing-masing sekitar **`6%` hitam (`rgba(0, 0, 0, 0.06)`)**:
  1. **Tight (kontak tepi):** `0 1px 2px rgba(0, 0, 0, 0.06)`
  2. **Medium (elevasi utama):** `0 4px 10px rgba(0, 0, 0, 0.06)`
  3. **Wide soft (ambient lembut):** `0 12px 28px rgba(0, 0, 0, 0.06)`
- **Utilitas CSS (`src/index.css`):** `.shadow-layered` (kartu), `.shadow-layered-hover` (elevasi hover), `.shadow-layered-float` (popover, dropdown, toast, modal, app shell), dan `.shadow-layered-top` (arah ke atas). Token default Tailwind (`--shadow-sm` hingga `--shadow-2xl`) juga di-override secara global di `@theme` dan `.dark` menjadi 3 lapisan netral ~6% (dipasangkan top hairline highlight `inset 0 1px 0 rgba(255,255,255,0.05–0.08)` di Dark Mode), dan bayangan berwarna/glow dilarang di seluruh UI.
- **Anti-Clipping:** Container scroll atau kartu pembungkus (`UiDocSection`, canvas showcase) wajib menyediakan ruang bernapas (`padding` bawah/samping memadai tanpa `overflow-hidden` di kartu pembungkus luar) agar lapisan bayangan ke-3 yang lebar tidak terpotong di tepi layar.

---

## 10. 6 Types of Pop-ups & When to Use Each One

> **Prinsip wajib:** *Wrong pop-up = annoyed customers.* Jangan pernah memakai Modal blocking untuk sekadar pesan "tersimpan", atau memakai Toast untuk keputusan permanen. Pilih pola overlay yang tepat sesuai tingkat interupsi:

| # | Jenis Pop-up | Kapan Digunakan | Contoh Nyata & Aturan Teknis |
| :--- | :--- | :--- | :--- |
| **01** | **Modal** | **Decisions that can't be undone** (keputusan permanen / destruktif) | Hapus akun, hapus batch permanen, batalkan transaksi. Fokus di tengah layar dengan scrim gelap, 1 tombol aksi tegas + Batal, `.shadow-layered-float`, tutup via `Esc`. |
| **02** | **Bottom sheet** | **Quick choices on mobile** (pilihan cepat di zona jempol) | Urutkan daftar, bagikan tautan, 2–5 aksi singkat di ponsel. Muncul dari bawah dengan grab handle, baris pilihan tinggi minimal `48px`, dan `.safe-area-pb`. |
| **03** | **Toast** | **Says "done" without stopping anyone** (konfirmasi non-blocking) | "Perubahan tersimpan", "Tautan disalin", "Item diarsipkan". Auto-dismiss di sudut layar tanpa memblokir klik, animasi exit lebih cepat dari enter. |
| **04** | **Popover** | **Extra detail, right where you tap** (detail kontekstual di titik ketuk) | Info pemilik item, pratinjau cepat, pemilih tanggal/warna menempel tepat pada tombol pemicu. Tutup otomatis saat klik di luar (*click outside*). |
| **05** | **Drawer** | **Filters, carts and menus** (panel samping tinggi penuh) | Filter multi-kriteria, keranjang belanja, riwayat aktivitas, atau navigasi samping. Jangan dipakai hanya untuk 1 pertanyaan Ya/Tidak. |
| **06** | **Full-screen takeover** | **Checkout and onboarding** (alur fokus penuh bebas distraksi) | Checkout pembayaran, onboarding bertahap, atau wizard setup akun. Hilangkan sidebar/navigasi utama, tampilkan indikator progres langkah + tombol Keluar yang jelas. |

---

## 11. Concentric Border Radius (Card & Tombol di Dalamnya)

Jangan pernah menyamakan `border-radius` card dengan tombol atau panel bersarang di dalamnya karena membuat jarak antar-sudut tidak seimbang. Gunakan 3 aturan **Concentric Border Radius**:

1. **Samakan titik pusat lengkungan:** `R_dalam = R_luar − padding` (contoh: card `12px` dengan padding `4px` → `8px`).
2. **Hitung ketebalan border:** Jika card memakai border `1px`, kurangi lagi: `R_dalam = R_luar − border − padding` (contoh: `12 − 1 − 4 = 7px`).
3. **Cek batas pengecualian (`≥ ½ R_luar`):** Jika padding card sangat lebar (`16px–24px`), **jangan biarkan radius tombol turun di bawah setengah radius card**. Kembalikan ke batas minimum `R_luar / 2` (atau radius asli tombol `8px–12px`):
   - Rumus CSS global (`src/index.css`): `border-radius: max(calc(var(--r-outer) - var(--r-border) - var(--r-pad)), calc(var(--r-outer) / 2))`
   - Gunakan utilitas `.card-concentric` (dengan preset `.card-concentric-sm`, `.card-concentric-md`, `.card-concentric-lg`) pada container card dan `.card-concentric-inner` pada tombol/kotak di dalamnya.

---

## 12. Anti-AI-Slop Redline Rules (`heydamir/unslop`)

Agar tampilan tetap terasa dirancang serius (bukan hasil *vibe-code* generik):
- **Tanpa Colored Glow & Gradasi Ungu AI:** Logo mark, tombol aktif, dan kartu tidak boleh memakai bayangan glow berwarna (`rgba(accent, 0.45)`), gradasi ungu/violet, atau *glass card* bercahaya.
- **Label Sentence Case (Bukan All-Caps Lebar):** Label kategori sidebar, subheader, dan judul bagian menggunakan *Sentence case* biasa (`Design System`, `Account`, `Saran pencarian`) tanpa `uppercase tracking-wider`.
- **Ikon Literal (Tanpa ✨ Sparkles Sembarangan):** Gunakan ikon fungsional (`Compass`, `Copy`, `Layers`, `Gauge`) — hindari ikon `Sparkles` untuk elemen non-AI serta hindari emoji di navigasi/badge.
- **Radius Berdasarkan Ukuran & Transisi Spesifik:** Tombol standar menggunakan `rounded-lg` (`ACTION_BTN_BASE`) agar serasi konsentris dengan card (tidak serba `rounded-full`). Hindari `transition-all` dan `hover:scale` pada kartu — gunakan `transition-colors`, `.shadow-layered-hover`, dan `.ui-press-squash` saat ditekan.





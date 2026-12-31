# NEON GALAXY — New Year 2027 Celebration

Website perayaan Tahun Baru 2027 bertema **NEON GALAXY — A NEW BEGINNING 2027** dengan estetika konser futuristik, festival kembang api, dan cyberpunk. Dibangun murni menggunakan **HTML5, CSS3, Vanilla JavaScript, HTML Canvas, dan Web Audio API** sehingga ringan dan **100% dapat berjalan secara offline** tanpa dependensi eksternal.

## Struktur Project

```text
new-year-2027/
├── index.html   # Struktur halaman, intro overlay, hero, countdown, wish modal, & footer
├── style.css    # Desain Neon Galaxy, glassmorphism, 3 tema warna, responsif & reduced-motion
├── script.js    # Canvas fireworks/nebula/confetti engine, Web Audio synth, & seluruh interaksi
└── README.md    # Dokumentasi project
```

## Fitur Utama

1. **Cinematic Intro Animation**
   - Layar galaksi gelap dengan bintang-bintang bermunculan.
   - Teks `"SOMETHING AMAZING IS COMING..."` dengan efek glitch & neon flicker.
   - Angka `"2027"` 3D neon glow dengan refleksi dan tombol `"ENTER THE CELEBRATION"` yang memicu transisi ledakan partikel, flash neon, fanfare audio, dan kembang api.

2. **Hero Section & Live Countdown (WIB)**
   - Judul besar **HAPPY NEW YEAR 2027** dengan animasi gradient berjalan, levitasi, partikel mengorbit, dan refleksi cahaya.
   - Countdown langsung menuju **1 Januari 2027 pukul 00:00 WIB (`UTC+7`)** dalam format hari, jam, menit, detik. Jika waktu sudah terlewati, otomatis berubah menjadi **"WELCOME TO 2027!"** tanpa angka negatif.

3. **HTML Canvas Fireworks & Cosmic Particle Engine**
   - 5 pola ledakan kembang api (*chrysanthemum, ring, double-burst, spiral, golden willow*) dengan efek ekor cahaya dan shockwave.
   - Bintang berkelap-kelip parallax, nebula bergerak, meteor/shooting stars, serta confetti jatuh.
   - Klik atau tap di mana saja di langit untuk meledakkan kembang api tepat di lokasi tersebut.

4. **Interactive Experience**
   - **LET'S CELEBRATE!**: Memicu salvo kembang api masif, badai confetti, banner `"HAPPY NEW YEAR 2027!"`, neon flash, dan efek suara perayaan.
   - **MAKE A WISH**: Modal futuristik `"What's Your Wish for 2027?"` untuk menulis harapan/resolusi dan menampilkannya sebagai kartu neon (tersimpan otomatis di `localStorage`).
   - **GET YOUR 2027 MESSAGE**: Menampilkan 12 pesan motivasi Tahun Baru 2027 secara acak tanpa pengulangan berturut-turut.
   - **Music Control & New Year Soundtrack (Web Audio API)**: Aransemen konser 100% offline dengan stereo hall reverb, warm synth pad, bass, arpeggio, dan 2 pilihan lagu momen Tahun Baru — **Auld Lang Syne (2027 Neon Anthem)** & **Midnight Euphoria (2027 Festival Synth)** lengkap dengan tombol *Play/Mute*, *Next Track*, dan *Now Playing toast* (hanya mulai setelah interaksi pengguna).
   - **Theme Switcher**: Beralih instan antara tema **Cyber Blue**, **Purple Galaxy**, dan **Golden Celebration**.

5. **2027 — A Year Full of Possibilities & Cosmic Footer**
   - 6 kartu interaktif dengan efek 3D tilt, spotlight kursor, border neon, dan floating animation.
   - Footer dengan partikel bintang animasi tersendiri.
   - Custom neon cursor (desktop), scroll-triggered reveal, dukungan responsif mobile/tablet/desktop, serta `prefers-reduced-motion`.

## Cara Menjalankan

- **Offline langsung:** Buka file `index.html` langsung di browser modern (Chrome, Edge, Firefox, Safari).
- **Via local server (opsional):**
  ```bash
  python -m http.server 8080
  ```
  Lalu buka `http://localhost:8080` di browser.

# Reverse Engineering Video: Trik Mil → Km dengan Fibonacci

Breakdown video TikTok menjadi 4 step prompt untuk dipakai di model video berikutnya.

## Ringkasan video

| Aspek | Detail |
|---|---|
| Format | Vertikal 9:16 (576×1024), 30 fps |
| Durasi | ±157 detik (+ ±4 detik outro TikTok) |
| Jenis | Motion graphics edukasi, tanpa wajah dan tanpa footage |
| Topik | Trik mengubah mil ke km pakai bilangan Fibonacci |
| Transisi | Tidak ada cut keras; semua perpindahan berupa animasi elemen di satu layout tetap |
| Audio | Voice-over narasi + caption karaoke |

## Tampilan dasar (tetap sama sepanjang video)

**Latar:** charcoal/navy gelap (`#14181D`), dengan sedikit glow biru di tengah.

**Susunan layar dari atas ke bawah:**

1. Logo channel kecil di kiri atas.
2. **Kartu persamaan** rounded di atas, misalnya `50 mi ≈ [ ? ]`. Tanda "?" oranye, hasilnya berubah jadi kotak teal `81 km`.
3. **Strip Fibonacci** kecil: `1 2 3 5 8 13 21 34 55 89 144`. Angka yang aktif dikotaki teal atau oranye, dan ada panah lengkung yang melompat ke angka berikutnya.
4. **Grid kerja** dua baris: `34 + 13 + 3` di atas (teal) dan `55 + 21 + 5` di bawah (oranye), lalu `= 81`.
5. **Chip verifikasi**, misalnya `80.5 ✓` (hijau) atau `50 × 1.609 ✗` (merah).
6. **Caption karaoke** di bawah. Kata yang sedang diucapkan putih tebal, sisanya abu, dan angka diberi warna teal.

**Arti warna:**

| Warna | Fungsi |
|---|---|
| Teal | Input / hasil benar |
| Oranye | Langkah "naik" atau pertanyaan |
| Merah | Salah |
| Hijau | Verifikasi ✓ |
| Amber (latar) | Bagian peringatan |

**Font:** sans tebal untuk angka besar, monospace kecil untuk rumus.

**Gerak:** pop-in, garis kotak yang tergambar sendiri, hitung naik (count-up), panah lengkung. Ritmenya cepat, satu beat tiap 1–2 detik, mengikuti voice-over.

### Blok gaya global (tempel di setiap prompt)

```
Vertical 9:16 minimalist math explainer motion graphic, dark charcoal-navy background (#14181D) with soft blue center glow, flat UI style, rounded cards, teal accents for correct values, orange accents for questions and step-ups, bold sans-serif numbers, small monospace formula chips, word-by-word karaoke captions at bottom (active word bold white, numbers in teal). Snappy pop-in and count-up animations, no people, no camera movement, clean educational tone.
```

---

## STEP 1: Hook dan masalah (0–34 dtk)

**Alur:**

- Kartu `5 + 3 = ?` → angka `8` langsung muncul ("You probably said 8 instantly").
- Kartu berubah jadi `50 mi ≈ ?` ("But what about 50 miles in kilometers? That's usually where the mental math stops.")
- Chip kalkulator `50 × 1.609` muncul, lalu diberi ✗ merah ("you don't have to").
- Ikon petir ⚡ oranye: "trik super cepat".
- Cuplikan grid kosong dan ikon gembok HP dengan `81` ("perfect answers... unlock their phones").

**Prompt:**

```
Vertical 9:16 minimalist math explainer motion graphic, dark charcoal-navy background with soft center glow, flat UI style. A rounded dark card at top shows "5 + 3 = ?", the "?" box pops into a teal outlined box "8" with a ripple. The card transitions to "50 mi ≈ ?" with an orange question mark. A small monospace chip "50 × 1.609" appears below and gets a red ✕. An orange lightning bolt icon pulses in the center. Word-by-word karaoke captions at bottom, active word bold white, numbers in teal. Smooth snappy UI animations, no people, no camera movement, clean educational tone.
```

---

## STEP 2: Demo metode dalam 3 langkah (34–80 dtk)

**Alur:**

1. **Pecah** 50 jadi bilangan Fibonacci, ambil yang terbesar dulu: `34 + 13 + 3`.
2. **Naikkan** tiap angka ke Fibonacci berikutnya: 34 → 55, 13 → 21, 3 → 5. Panah oranye melengkung di strip.
3. **Jumlahkan:** `55 + 21 + 5 = 81 km`. Chip `80.5 ✓` muncul dengan caption "We are incredibly close."

**Prompt:**

```
Same dark minimalist vertical math UI. Equation card "50 mi ≈ ?" at top, below it a thin Fibonacci number strip "1 2 3 5 8 13 21 34 55 89 144". Teal boxes highlight 34, 13, 3 on the strip and fly down into a row "34 + 13 + 3". Orange curved arrows hop each highlighted number to the next Fibonacci number, a second orange row appears "55 + 21 + 5". The row sums with a count-up into a white box "= 81", and the top card fills with teal "81 km". A small chip "80.5" gets a green checkmark. Numbered step badges 1, 2, 3 on the left in orange. Karaoke captions at bottom. Crisp, satisfying, rhythmic motion.
```

---

## STEP 3: Speed run dan peringatan (80–135 dtk)

**Alur:**

- `100 mi`: `89 + 8 + 3` → `144 + 13 + 5` = **162** (aslinya 160.9 ✓).
- `26 mi` (maraton): `21 + 5` → `34 + 8` = **42** (aslinya 42.2 ✓).
- Latar berubah **amber** saat masuk "A word of caution": chip `1 mile = 1.609 km` di samping `golden ratio = 1.618`, ditambah tag merah `+0.5% high`.
- Contoh `1 mi ≈ 2 km` (aslinya 1.6).
- Arah sebaliknya, tag oranye "km to miles: step DOWN": `55 km ≈ 34 mi`.

**Prompt:**

```
Same vertical dark math UI, fast-paced speed run. The equation card cycles quickly: "100 mi ≈ ?" resolves through rows "89 + 8 + 3" and "144 + 13 + 5" into "162 km" with chip "160.9 ✓"; then "26 mi ≈ ?" resolves via "21 + 5" and "34 + 8" into "42 km" with chip "42.2 ✓". Then the background warms to a dim amber glow and the card gets an orange outline: two monospace chips appear "1 mile = 1.609 km" (teal) and "golden ratio = 1.618" (orange), a small red tag "+0.5% high". Final beat: "55 km ≈ 34 mi" with an orange label "km to miles: step DOWN" and a backward arrow on the Fibonacci strip. Karaoke captions bottom.
```

---

## STEP 4: Sejarah dan CTA (135–157 dtk)

**Alur:**

- Latar kembali biru gelap. Ikon buku cokelat "LIBER ABACI", tahun "1202", "Leonardo of Pisa", lalu deret kelinci `1 1 2 3 5 8 13`.
- "Virahanka · Hemachandra": pola ritme ketukan pendek/panjang (blok biru dan oranye), dengan tag "8 patterns".
- CTA: mockup HP teal dengan kuis `6 × 9 = 54`, tombol "Play now · link in bio", lalu outro.

**Prompt:**

```
Same dark vertical UI with cooler blue background. A small leather-brown book icon labeled "LIBER ABACI" pops in with "1202" above and "Leonardo of Pisa" below, then a row of tiny boxes counts up "1 1 2 3 5 8 13". Transition to the title "Virahanka · Hemachandra" with two grids of short blue dots and long orange bars representing poetic rhythm patterns, and a teal tag "8 patterns". Final scene: a teal-tinted smartphone mockup in the center showing a mental math quiz "6 × 9" with answer "54" and a keypad, a teal pill button "Play now · link in bio" below. Karaoke caption "Level up your mental math." Calm confident ending.
```

---

## Catatan supaya hasilnya mirip

1. **Batas durasi model.** Kebanyakan model video hanya membuat 5–10 detik per klip, jadi tiap step perlu dipecah jadi 3–6 klip. Tempelkan blok gaya global di setiap prompt supaya tampilannya konsisten.
2. **Akurasi angka dan teks.** Model video generatif sering salah menampilkan angka dan teks. Video aslinya hampir pasti dibuat dengan kode/After Effects, bukan model AI. Kalau angkanya harus tepat, motion graphics berbasis kode (misalnya Remotion) jauh lebih andal. Kalau tetap memakai model video, buat visualnya saja lalu tambahkan caption dan angka saat editing.
3. **Logo dan nama channel.** Ganti dengan milikmu sendiri.
4. **Struktur naskah yang bisa dipakai ulang:** Hook → metode 3 langkah → 3 contoh cepat → batas akurasi → sejarah → CTA. Formula ini cocok untuk trik matematika lain, misalnya °C ke °F atau kali 11.

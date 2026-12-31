# Warung Nasi Kuning Implementation Plan

**Goal:** Game 3D satu berkas yang bereaksi ke komentar, like, dan gift TikTok LIVE.
**Architecture:** Aturan game murni (tanpa DOM) terpisah dari pembaca TikFinity dan tampilan Three.js. esbuild menggabungkan semuanya ke satu HTML.
**Spec:** `docs/superpowers/specs/2026-12-31-warung-nasi-kuning-design.md`

## Review Focus
- Streak gift mengirim banyak event: hanya hitung sekali, saat streak selesai.
- Pemberi gift yang sudah antre: naik ke depan, bukan dobel.
- Ratusan pesanan sekaligus: tampilan tetap terbatas, antrean tetap habis.
- TikFinity mati atau belum dibuka: game tetap jalan dan menyambung ulang.
- Nama berisi HTML atau sangat panjang: tampil sebagai teks terpotong.

## Tasks
- [x] 1. `src/rules.js`: `parseOrder(text)`, `class Warung { order, like, gift, update }` (`test/rules.test.js`)
- [x] 2. `src/tikfinity.js`: `parseEvent(raw)`, `connect({onEvent,onStatus})` (`test/tikfinity.test.js`)
- [x] 3. `src/scene.js`: warung, karakter, antrean, meja
- [x] 4. `src/main.js`, `src/index.html`, `build.mjs`: HUD, simulasi, penggabungan
- [x] 5. `test/browser.mjs`: uji di Chromium dengan TikFinity tiruan; README

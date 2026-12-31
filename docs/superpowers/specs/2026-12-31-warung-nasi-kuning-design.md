# Warung Nasi Kuning: game interaktif TikTok LIVE

**Tujuan:** penonton live ikut bermain lewat komentar, like, dan gift. Referensi pengguna:
video @kilas60detik, komen "bakso satu" lalu nama penonton antre di warung 3D.
Hanya keterangan videonya yang terbaca; tampilan dan aturan di sini adalah rancangan sendiri.

**Disetujui pengguna:** rancangan warung 3D dengan tema diganti menjadi nasi kuning.

## Perilaku
- Komentar "nasi kuning satu", "nasi kuning 2", "2 nasi kuning", "naskun 3" = pesan (1-5 porsi).
  "nasi kuning" saja = 1 porsi. Obrolan biasa ("nasi kuning enak") bukan pesanan.
- Satu orang hanya punya satu pesanan aktif, dari antre sampai pergi.
- Ibu warung melayani otomatis; antrean panjang dilayani makin cepat. Pembeli makan di meja,
  atau dibungkus kalau meja penuh.
- Like mengisi meteran api (500 like). Saat penuh: masak kilat 20 detik.
- Gift: pengirim jadi VIP di depan antrean dan namanya tampil besar.
  Gift senilai 100 koin atau lebih: semua yang antre dapat +1 porsi dan masak kilat.
- Papan skor: total terjual dan 3 pembeli teratas, bertahan bila halaman dimuat ulang.
- Mode simulasi dengan penonton palsu. Tidak ada taruhan atau hadiah uang.

## Pendekatan
1. **TikFinity + halaman browser (dipilih):** paling mudah dipasang, sama seperti referensi.
2. Penghubung langsung lewat Node.js: aplikasi lebih sedikit, lebih rawan putus.

## Batasan
- Folder `game-live/`, terpisah dari aplikasi SiOps. Hasil akhir satu berkas HTML yang bisa diklik dua kali.
- Layar tegak 9:16. Info penting tidak di bagian bawah, karena tertutup komentar TikTok.
- Nama penonton adalah teks tak tepercaya: selalu ditampilkan sebagai teks, bukan HTML.

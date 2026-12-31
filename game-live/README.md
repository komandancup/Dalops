# Warung Nasi Kuning LIVE

Game 3D untuk TikTok LIVE. Penonton memesan lewat komentar, lalu namanya antre di warung.

## Coba dulu
Klik dua kali `warung-nasi-kuning.html`, lalu pilih **Coba simulasi**.

## Pakai saat live (di PC)
1. Pasang aplikasi desktop TikFinity dan sambungkan ke akun TikTok kamu.
2. Buka `warung-nasi-kuning.html` di Chrome, pilih **Mulai live**.
   Tulisan "Menunggu TikFinity…" di bawah hilang kalau sudah tersambung.
3. Di TikTok LIVE Studio, tambahkan tangkapan jendela (window capture) browser itu. Jangan minimalkan jendelanya, karena game akan berhenti.
4. Mulai live, lalu komen "nasi kuning satu" dari akun lain untuk mengetes.

Kalau sumbernya berupa tautan browser (misalnya OBS), tambahkan `#live` di akhir alamat supaya langsung mulai.

## Aturan
| Penonton | Akibat |
|---|---|
| Komen `nasi kuning satu`, `nasi kuning 2`, `naskun 3` | Antre, 1-5 porsi |
| Like, 500 bersama-sama | Masak kilat 20 detik |
| Gift | VIP di depan antrean, nama tampil besar |
| Gift 100 koin ke atas | Semua yang antre dapat +1 porsi, masak kilat |

Tombol: `M` suara, `R` ulang skor. Skor live tersimpan walau halaman dimuat ulang, jadi tekan `R` di awal live baru.

## Mengubah game
Angka ada di `CONFIG` dalam `src/rules.js`. Setelah mengubah (perlu Node.js):

    npm install
    npm run build
    npm test

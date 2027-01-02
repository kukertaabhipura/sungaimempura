# Panduan perawatan WebGIS Sungai Mempura

Alamat situs: https://kukertaabhipura.github.io/sungaimempura/ (alamat ini tertanam di QR peta cetak).

## Yang berjalan sendiri, tiap tanggal 1 dan 15

- Mengambil tempat bernama yang baru muncul di OpenStreetMap di dalam batas kelurahan. Hasilnya masuk `otomatis.json`, ikonnya bergaris putus, dan diberi tanda "belum diverifikasi".
- Mencari dan membersihkan sisipan atau malware (lihat bagian Keamanan).
- Mencocokkan situs publik dengan isi repositori.
- Mengembalikan berkas yang hilang, kosong, atau rusak dari riwayat repositori.
- Memperbarui simpanan offline (`sw.js`, `berkas.json`).
- Membuka situs dengan Chrome sungguhan: peta harus tampil dan animasi pembuka harus selesai, dengan internet maupun dengan jaringan diputus.
- Meminta GitHub menerbitkan ulang situs.
- Mencatat tanggal pemeriksaan (terlihat di tab "Kami").
- Kalau ada masalah, membuat laporan "Situs perlu diperiksa" di tab Issues. Laporan tertutup sendiri setelah beres.

Pengaman: `fasilitas.json` tidak pernah diubah otomatis, kecuali rusak atau disisipi kode. Kalau OpenStreetMap gagal dibuka atau hasilnya janggal, data lama dipakai. Lebih dari 15 titik baru sekaligus akan ditahan.

## Keamanan

Situs ini tidak punya server sendiri, halaman masuk, formulir, atau database, jadi tidak ada yang bisa dibobol di sisi itu. Sisanya dijaga berlapis:

- **Di browser pengunjung.** Aturan `Content-Security-Policy` di `index.html` hanya mengizinkan skrip dari situs ini. Skrip sisipan, iframe, formulir, gambar pelacak, dan kiriman data ke server lain ditolak walaupun sempat masuk ke halaman.
- **Di simpanan offline.** Tiap berkas dicocokkan dengan sidik SHA-256 sebelum disimpan, dan halaman serta skrip dicocokkan lagi tiap kali dipakai.
- **Di repositori.** `alat/penjaga.py` jalan tiap ada perubahan dan tiap tanggal 1 dan 15. Skrip yang berbeda dari daftar sah (`alat/sah.json`) dikembalikan, halaman atau data yang disisipi dikembalikan ke versi bersih terakhir, berkas berbahaya dihapus. Pemilik mendapat laporan di tab Issues.
- **Di situs publik.** Isi yang tayang dicocokkan dengan repositori, berkas demi berkas.

Yang tidak bisa dijaga dari sini adalah akun GitHub. Siapa pun yang memegang akun pemilik bisa mengubah semuanya. Karena itu:

1. Pakai kata sandi GitHub yang tidak dipakai di tempat lain dan jangan pernah dikirim lewat obrolan.
2. Nyalakan verifikasi dua langkah (GitHub: Settings, Password and authentication) dan simpan kode cadangannya.
3. Jangan memasang aplikasi atau "action" pihak lain ke organisasi ini tanpa perlu.
4. Kalau ada laporan "Ada perubahan asing yang dibersihkan" dan bukan tim yang mengubah, ganti kata sandi hari itu juga.

### Mengubah isi dan skrip

- **Teks, foto, dan data** boleh langsung diubah di GitHub. Tautan ke alamat baru, halaman baru, dan PDF dibiarkan tampil, tetapi dilaporkan sekali supaya tim tahu.
- **Skrip (`.js`), gaya (`.css`), dan alat (`.py`)** dianggap asing kalau berubah. Kalau memang sengaja, tulis `[setujui]` di pesan perubahannya (kotak "Commit message"). Perubahan tanpa tulisan itu dikembalikan, dan versi yang dikembalikan tetap ada di riwayat.
- Jangan menulis `<script>` langsung di `index.html`. Browser akan menolaknya.

## Yang TIDAK otomatis

Daftar fasilitas utama, foto, UMKM, penggunaan lahan (data 2018), batas, jalan, dan citra satelit (2023) hanya berubah kalau diubah pengelola.

## Wajib sebelum lulus kuliah

Situs tetap tampil tanpa ada yang login, tetapi memperbaikinya butuh akun GitHub.

1. Di akun GitHub pemilik, tambahkan email pribadi (bukan email kampus), jadikan email utama, buat kata sandi, aktifkan verifikasi dua langkah, simpan kode cadangan.
2. Tambahkan pemilik kedua pada organisasi `kukertaabhipura` (teman kelompok, DPL, atau perangkat kelurahan).

## Jangan

Jangan mengganti nama organisasi atau repositori, menghapusnya, atau menjadikannya privat. QR pada peta cetak akan mati.

## Kalau ada masalah

- **Jadwal berhenti:** tab Actions, pilih "Perawatan otomatis", tekan "Enable workflow", lalu "Run workflow".
- **Titik otomatis keliru:** tulis namanya di `alat/abaikan.txt`, satu nama per baris.
- **GitHub Pages tidak bisa dipakai lagi:** salin seluruh isi repositori ke layanan situs statis mana pun. Situs tidak butuh server, database, atau kunci API. QR pada peta cetak harus diganti.

## Dibuka tanpa internet

Sekali dibuka dengan internet, seluruh situs tersimpan di perangkat pengunjung (`sw.js`) dan berikutnya bisa dibuka tanpa koneksi, termasuk peta, foto, dan animasi. Kunjungan pertama tetap butuh internet. Tautan keluar (Google Maps, Instagram) juga butuh internet. Safari di iPhone dapat menghapus simpanan situs yang lama tidak dibuka; menambahkan situs ke Layar Utama mencegahnya.

Setelah menyunting berkas di komputer, jalankan `python3 alat/luring.py` sebelum mengunggah. Kalau lupa, perawatan otomatis menjalankannya sendiri setelah berkas diunggah.

Untuk menghapus berkas dengan sengaja, hapus berkasnya lalu tulis namanya di `alat/dihapus.txt`.

## Animasi logo

Pembuka dan penutup digambar langsung oleh browser (`aset/animasi.js`) dari keping logo di `aset/logo/`, `aset/dasar.webp`, `aset/lantai.png`, dan `aset/tebal.png`. Tidak memakai video, jadi tajam di layar apa pun dan jalan tanpa internet.

- Tombol **Tutup** bertanya dulu. Penutup diputar hanya bila dijawab **Ya, tutup**. Tombol silang milik browser tidak bisa diberi animasi.
- Di perangkat yang meminta gerak dikurangi, animasi dilewati.

Folder `sumber-animasi` hanya dipakai untuk membuat video presentasi (`npm install`, lalu `npm run video`; perlu Node.js, ffmpeg, dan `sfx.mp3`).

## Bahan pihak lain

Leaflet (BSD-2-Clause, `aset/LICENSE-leaflet.txt`), huruf Poppins (SIL OFL, `aset/LICENSE-poppins.txt`), ikon Font Awesome Free (CC BY 4.0), data OpenStreetMap (ODbL).

## Mengganti tautan foto UMKM

Di `index.html`, bagian `<div class="gal">`, tiap foto dibungkus `<a href="...">`. Untuk mengarahkan foto ke lokasi usaha yang benar: buka usaha itu di Google Maps, pilih Bagikan, salin tautannya, lalu tempel sebagai isi `href` dan ganti keterangan di dalam `<small>`.

# Panduan perawatan WebGIS Sungai Mempura

Alamat situs: https://kukertaabhipura.github.io/sungaimempura/ (alamat ini tertanam di QR peta cetak).

## Yang berjalan sendiri, tiap tanggal 1 dan 15

- Mengambil tempat bernama yang baru muncul di OpenStreetMap di dalam batas kelurahan. Hasilnya masuk `otomatis.json`, ikonnya bergaris putus, dan diberi tanda "belum diverifikasi".
- Memeriksa semua berkas dan link publik.
- Mengembalikan berkas yang hilang, kosong, atau rusak dari riwayat repositori.
- Memperbarui simpanan offline (`sw.js`, `berkas.json`).
- Membuka situs dengan Chrome sungguhan: peta harus tampil dan animasi pembuka harus selesai.
- Meminta GitHub menerbitkan ulang situs.
- Mencatat tanggal pemeriksaan (terlihat di tab "Kami").
- Kalau ada masalah, membuat laporan "Situs perlu diperiksa" di tab Issues. Laporan tertutup sendiri setelah beres.

Pengaman: `fasilitas.json` tidak pernah diubah otomatis. Kalau OpenStreetMap gagal dibuka atau hasilnya janggal, data lama dipakai. Lebih dari 15 titik baru sekaligus akan ditahan.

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

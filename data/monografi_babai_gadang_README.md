# Dataset monografi Balai Gadang — ekstraksi BAB III

Sumber: file unggahan **Ikhsan Nur Hidayat 2113030022 BAB III.pdf**, bagian BAB III, halaman naskah 50–53 (PDF halaman 3–6). Data ini merupakan transkripsi dari dokumen penelitian yang menyebut Kantor Kelurahan Balai Gadang sebagai sumber tabel. File sumber yang diunggah tidak disertakan ulang dalam repositori.

## Berkas
- `penduduk_rw_2024.csv`: penduduk laki-laki, perempuan, dan total per RW (Tabel 1.3).
- `daftar_rt_rw.csv`: 58 baris RT yang ditranskripsi dari Tabel 1.2.
- `inventaris_rumah_kos.csv`: Tabel 1.4 dan Tabel 1.5 disimpan sebagai kategori terpisah.

## Validasi aritmetika
- 14 RW dan 58 RT sesuai total yang tertulis di Tabel 1.2.
- Jumlah penduduk per RW dijumlahkan: laki-laki 8.954, perempuan 9.887, total 18.841.
- Setiap total per RW cocok dengan penjumlahan laki-laki + perempuan.
- Total rumah kos Tabel 1.4: 27 + 2 + 2 + 1 = 32.
- Tabel 1.5 mencatat 12 dan 9 rumah hunian yang dijadikan kos. Tidak dijumlahkan dengan Tabel 1.4 karena kategori dan kemungkinan irisan belum dijelaskan.

## Peringatan kualitas dan cakupan
- Semua baris diberi status `perlu_konfirmasi_ke_kelurahan`; bukan data administrasi yang telah diverifikasi langsung oleh kelurahan.
- Naskah memiliki angka penduduk berbeda pada bagian naratif halaman 49 (sekitar 17.850) dibanding Tabel 1.3 halaman 52 (18.841). Dataset memakai Tabel 1.3 karena rinciannya tersedia per RW dan jumlah komponen konsisten.
- Penulisan alamat/wilayah dipertahankan sedekat mungkin dengan tabel sumber. Tidak ada koordinat, poligon, atau batas spasial RW/RT yang disimpulkan dari tabel.
- Angka 20% sarjana, 40% SMA, 40% SMP/SD pada halaman 53 tidak dimasukkan sebagai dataset kuantitatif karena metodologi, denominator, dan rincian kategori tidak disediakan.

# Rencana Akuisisi Data Spasial dan Analisis Layanan Balai Gadang

## Tujuan
Menghasilkan inventaris spasial yang dapat diaudit dan analisis jangkauan layanan untuk Kelurahan Balai Gadang, tanpa mencampur data resmi, kandidat listing, hasil geocoding, dan baseline penelitian.

## Status dan prinsip
Status per 15 Desember 2026. Register rinci ada di `spatial_data_acquisition_register.csv`.

1. **SIKASPER** — portal DPRKP Kota Padang menyediakan peta sebaran rumah dan statistik kelurahan. Halaman Balai Gadang menampilkan 14.208 rumah, 11.123 layak huni, 342 tidak layak huni, 153 rumah kos, dan indikator sanitasi. Namun akses ke halaman publik belum membuktikan bahwa endpoint data titik dapat diunduh atau digunakan ulang. Minta ekspor resmi GeoJSON/CSV atau dokumentasi API kepada DPRKP. Jangan melakukan scraping massal sebelum ketentuan akses jelas.
2. **Sekolah** — gunakan NPSN sebagai kunci unik; cocokkan identitas, status aktif, alamat, koordinat, jenjang, dan tahun data pada Referensi Data/Dapodik. SDN 04 Baringin sudah memiliki koordinat profil Kemendikdasmen; sekolah lain tetap kandidat sampai NPSN dan koordinatnya cocok.
3. **Kesehatan** — SAPA Puskesmas adalah portal GIS resmi Dinas Kesehatan Kota Padang. Statistik tingkat kota (24 Puskesmas dan 500+ aset medis) tidak boleh diperlakukan sebagai inventaris Balai Gadang. Minta layer fasilitas atau ekspor data publik yang memuat koordinat dan kode fasilitas.
4. **Masjid/mushalla** — SIMAS menyediakan direktori pencarian dan layanan unduh. Cocokkan wilayah administratif dan profil per fasilitas. Masjid Raya Nagari Koto Tangah telah dimasukkan sebagai satu rekaman terverifikasi dari profil SIMAS; jangan menyimpulkan seluruh inventaris sudah lengkap.
5. **RW/RT** — sumber utama harus Kelurahan Balai Gadang. Minta poligon RW 01–14 dalam GeoPackage, GeoJSON, atau shapefile, lengkap dengan CRS, tanggal berlaku, dan dasar administrasi. Batas kelurahan BIG bukan pengganti batas RW.
6. **Populasi** — tabel 14 RW tahun 2024 yang sudah ada berasal dari dokumen penelitian. Konfirmasi total dan rinciannya kepada kelurahan/Disdukcapil sebelum menjadi baseline resmi.
7. **Jaringan jalan** — gunakan data jalan yang memiliki topologi dan kelas jalan; dokumentasikan moda dan kecepatan. OSM dapat menjadi pembanding, bukan otomatis dianggap jaringan resmi.
8. **Aksesibilitas** — hitung jarak dan waktu tempuh melalui jaringan, service area fasilitas, dan populasi terlayani. Pisahkan akses berjalan kaki dan kendaraan jika data mendukung. Ambang waktu harus ditetapkan berdasarkan standar sektoral/keputusan kebijakan yang relevan, bukan dipilih agar hasil terlihat baik.
9. **Prioritas pembangunan** — bentuk indeks transparan dengan indikator kondisi rumah, sanitasi, kepadatan/kebutuhan penduduk, dan akses fasilitas. Publikasikan bobot, normalisasi, tahun data, data hilang, dan uji sensitivitas.

## Model data spasial yang disarankan
- `housing_points`: ID anonim, status hunian, kelayakan, sanitasi, jumlah KK, status kos, tanggal pembaruan, sumber.
- `facilities`: ID instansi, jenis, nama, status aktif, alamat, koordinat, jam/kapasitas bila tersedia, sumber.
- `rw_boundaries`: kode RW, geometri polygon, tanggal berlaku, sumber, CRS.
- `rw_population`: kode RW, tahun, total, laki-laki, perempuan, KK, status verifikasi.
- `road_network`: segmen jalan, kelas, aksesibilitas, sumber, tanggal.
- `service_access`: fasilitas, moda, waktu tempuh, jarak jaringan, ambang, versi jaringan.
- `development_priority`: skor per RW, komponen, bobot, normalisasi, kualitas data, versi.

## Perlindungan data
Koordinat rumah individual dapat mengungkap lokasi tempat tinggal. Jangan tampilkan pin rumah individual kepada publik. Gunakan agregasi, grid, atau cluster dengan ambang minimum; simpan data rinci dalam akses terbatas dan hilangkan identitas penghuni/pemilik. Data rumah kos juga tidak boleh menampilkan identitas pemilik/penghuni tanpa dasar dan izin yang sesuai.

## Gerbang mutu sebelum publikasi
- Identitas dan koordinat fasilitas cocok dengan sumber instansi.
- Semua layer menyimpan sumber, tanggal akses, tanggal pembaruan data, CRS, dan status verifikasi.
- Validasi geometri (self-intersection, duplikasi, geometri kosong) dan kesesuaian batas.
- Rekonsiliasi jumlah fitur SIKASPER dengan statistik agregat.
- Tidak ada pencampuran titik geocoding kandidat dengan fasilitas resmi.
- Analisis jaringan mencatat moda, impedansi, dan ambang.
- Hasil prioritas menampilkan ketidakpastian dan uji sensitivitas.

## Sumber resmi awal
- SIKASPER: https://sikasper.padang.go.id/map/5/34
- SIRUMAH KITA Geoportal DPRKP: https://sirumahkita.padang.go.id/geoportal/
- SAPA Puskesmas Dinkes: https://sapa.puskesmas.padang.go.id/
- SIMAS Masjid: https://simas.kemenag.go.id/page/profilmasjid
- SIMAS Mushalla: https://simas.kemenag.go.id/page/profilmushalla
- Referensi Data Kemendikdasmen: https://referensi.data.kemendikdasmen.go.id/
- Data batas kelurahan BIG: https://data.go.id/dataset/dataset/peta-batas-administrasi-kelurahan-area-polygon

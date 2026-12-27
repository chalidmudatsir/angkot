# ANGKOT MEDAN — Ultimate Edition (foundation build)

Game web 3D dari nol dengan Three.js. Build ini adalah fondasi playable yang dapat di-host di GitHub Pages.

## Menjalankan
- Upload seluruh isi folder ke repository GitHub.
- Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
- Buka URL Pages melalui Safari/Chrome. Gunakan landscape.

## Fitur yang sudah ada
- Scene 3D dan kendaraan angkot procedural.
- Kontrol sentuh gas, rem, belok kiri/kanan.
- Kamera third-person.
- Mengambil penumpang dan saldo sederhana.
- Mengambil geometri jalan OpenStreetMap di area Medan tengah melalui Overpass.
- Fallback area latihan jika layanan Overpass tidak tersedia.
- PWA manifest.

## Batasan build ini
Ini **belum merupakan full release final**. Belum ada fisika kendaraan realistis, navigasi/routing, AI lalu lintas, sistem penumpang berbasis halte, penyimpanan progres, audio, cuaca, dan streaming seluruh 21 kecamatan. Bangunan saat ini procedural placeholder, bukan model GLB final. Area jalan yang dimuat dibatasi agar tidak membebani ponsel.

## Peta & lisensi
Data jalan © OpenStreetMap contributors, tersedia di bawah ODbL. Attribution wajib dipertahankan.
https://www.openstreetmap.org/copyright

Aset 3D Asia:
https://github.com/PandhuWibowo/asia-3d-assets
Periksa lisensi masing-masing aset dan atribusi sebelum mendistribusikan model. Model tidak disalin otomatis ke paket ini.

## Catatan teknis
Overpass publik dapat membatasi permintaan atau gagal sementara. Untuk produksi, ekspor data OSM Kota Medan ke file lokal/hosting sendiri dan gunakan sistem streaming tile/chunk. Jangan melakukan scraping Google Maps.

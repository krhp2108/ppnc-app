# PPNC Player: satu HTML untuk layar acara

Status: uji coba, menunggu persetujuan pemilik (30 Des 2026). Belum di-deploy.

- `shell.html`: panel operator, materi, pembaca PowerPoint, layar proyektor, dan TV pembicara.
- `sumber/`: tiga HTML asli (Rekognisi, Rajawali AI, Timer) yang ditanam tanpa diubah; penyesuaiannya dilakukan `build.py`.
- Membuat file: `python3 docs/player/build.py "PPNC Player.html"`. Hasilnya satu file offline (sekitar 6 MB), buka di Chrome.
- Satu laptop menjalankan proyektor dan TV pembicara (mode Extend). Laptop kedua cadangan.
- Materi disimpan di IndexedDB browser, terpisah untuk PPNC dan NC Workshop. Grafik, SmartArt, video, dan animasi PowerPoint tidak ikut; slidenya diberi nomor kuning.
- Video opening tetap ditaruh di folder `Video Hari 1/2/3` di sebelah file HTML.

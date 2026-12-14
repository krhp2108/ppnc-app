# Skrip edit video highlight

Dipakai untuk preview PPNC 2026 (14 Des). Alurnya, dijalankan di satu folder kerja berisi `raw/<id Drive>.mov` (cuplikan dari `PPNC Video/Mentah`) dan `lagu.wav` (dari lagu di `Referensi/`):

1. Probe semua cuplikan (`ffprobe`), buang duplikat (waktu rekam + durasi sama), urutkan per waktu rekam → `clips.json`.
2. Deteksi beat lagu dengan librosa → `beats.json`; frasa = 32 ketukan.
3. `python3 score.py` → `scores.json` (ketajaman & goyangan per 1/6 detik).
4. Isi daftar potongan di `plan.py` (indeks klip, jumlah ketukan, detik mulai opsional), jalankan → `shots.json`.
5. `python3 render.py` → `seg/*.mp4` (4:3 1440×1080, 30 fps, flash putih di awal frasa).
6. `python3 titles.py` → judul (kotak merah, glitch) dan kartu akhir.
7. Gabungkan `seg/*.mp4` + kartu akhir, overlay judul, tempel lagu (fade di akhir), H.264 High + AAC, `+faststart`.

Lihat `docs/highlight-video.md` untuk aturan pemilik. Jangan commit cuplikan atau hasil render (repo publik).

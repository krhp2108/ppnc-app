# PPNC Indonesia · aplikasi crew

Web app untuk crew PPNC: check-in peserta (dengan jam dan tanda telat), rundown, dan daftar crew.

- **web/**: tampilan aplikasi, di-host di GitHub Pages. Bisa dipasang ke layar depan HP (Add to Home Screen).
- **apps-script/**: server Google Apps Script yang menempel di Google Sheet "PPNC Indonesia". Semua data ada di Sheet: tab Peserta, Crew, Rundown, Config.
- **dev/**: server lokal untuk mencoba aplikasi tanpa Google (`npm run dev`).

Setiap push ke `main` otomatis:
- mengubah `web/` → GitHub Pages ter-deploy ulang;
- mengubah `apps-script/` → kode dikirim ke Apps Script dan Web App diperbarui (URL tetap sama).

## Persiapan sekali saja

1. **Google Sheet**: buat Google Sheet baru bernama `PPNC Indonesia`, lalu buka **Extensions → Apps Script**. Di **Project Settings**, salin **Script ID**.
2. **Izinkan Apps Script API**: buka https://script.google.com/home/usersettings dan nyalakan *Google Apps Script API*.
3. **Login clasp di komputermu** (sekali): `npx @google/clasp@2.4.2 login`. Ini membuat file `~/.clasprc.json`.
4. **Isi secrets di GitHub** (repo → Settings → Secrets and variables → Actions → New repository secret):
   - `SCRIPT_ID`: sudah terisi di workflow (`1PsVroz…`), cukup diisi kalau Sheet-nya diganti.
   - `CLASPRC_JSON`: seluruh isi file `~/.clasprc.json`. Ini kunci akses ke Apps Script-mu, jangan dibagikan ke siapa pun.
5. **Jalankan workflow "Deploy Apps Script"** (tab Actions → Run workflow). Kode server masuk ke project Apps Script.
6. **Di editor Apps Script**: pilih fungsi `setup` → **Run** → izinkan akses. Tab Peserta, Crew, Rundown, Config dibuat, dan Director D2587237 terdaftar.
7. **Deploy pertama**: **Deploy → New deployment → Web app**, Execute as **Me**, Who has access **Anyone**. Salin:
   - **Deployment ID** → simpan sebagai secret `DEPLOYMENT_ID`;
   - **Web app URL** (berakhiran `/exec`) → isi di `web/config.js`.
8. **GitHub Pages**: repo → Settings → Pages → Source: **GitHub Actions**.

Setelah itu, setiap perubahan cukup di-push; tidak perlu tempel kode atau deploy manual.

## Fitur video (sekali saja)

Setelah fitur video pertama kali ter-deploy, buka editor Apps Script, pilih fungsi `setupVideo` → **Run** → izinkan akses Google Drive. Folder `PPNC Video/Mentah` dan `PPNC Video/Hasil` akan dibuat di Drive pemilik. Video di folder Hasil dibagikan sebagai "siapa saja yang punya link bisa melihat", supaya crew bisa mendownloadnya dari aplikasi.

## Mencoba di komputer

```
npm install
npm run dev
```
Buka http://localhost:8787. Data uji disimpan di `dev/.data.json`.

## Hak akses

| Tim | Bisa |
|---|---|
| Prodco, Director | Semua: check-in, kelola crew dan PIN, rundown, upload peserta, jam mulai, ekspor/reset |
| Registration (PIC & anggota) | Check-in peserta |
| Tim lain | Melihat data |

Login memakai ID Herbalife + PIN. Login pertama membuat PIN sendiri; Director/Prodco bisa mereset PIN dari Edit crew. PIN disimpan sebagai hash di Sheet, dan semua pengecekan hak akses terjadi di server.

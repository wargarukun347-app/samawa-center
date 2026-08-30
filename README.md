# Samawa Center Website Deployment Guide

Panduan ini menjelaskan langkah demi langkah konfigurasi GitHub, Cloudflare, Cloudinary, database MySQL, dan struktur halaman untuk website Samawa Center dengan:

- Login khusus admin pada halaman admin.
- User/pengunjung publik tanpa login dengan akses hanya ke beberapa menu.
- Upload dan penyajian file PDF ebook melalui Cloudinary.
- Logo Samawa pada halaman login dan dashboard.

## 1. Struktur akses website

| Area | URL contoh | Akses | Keterangan |
| --- | --- | --- | --- |
| Publik | `/`, `/ebook`, `/about`, `/contact` | Tanpa login | Hanya menu yang boleh dilihat user umum. |
| Admin login | `/admin/login` | Tanpa login, khusus form login | Logo ditampilkan di halaman login. |
| Admin dashboard | `/admin/dashboard` | Wajib login admin | Logo ditampilkan di sidebar/header dashboard. |
| Kelola ebook | `/admin/ebooks` | Wajib login admin | Admin dapat menambah/edit/hapus ebook PDF. |

## 2. Konfigurasi GitHub

1. Buat repository baru di GitHub, contoh: `samawa-center`.
2. Clone repository ke komputer lokal:

   ```bash
   git clone https://github.com/USERNAME/samawa-center.git
   cd samawa-center
   ```

3. Simpan source code website di repository.
4. Buat file `.env.example` dari template di repository ini, lalu isi `.env` lokal sesuai kredensial asli.
5. Commit dan push perubahan:

   ```bash
   git add .
   git commit -m "Initial Samawa Center website configuration"
   git push origin main
   ```

6. Di GitHub, buka **Settings > Secrets and variables > Actions** jika nanti memakai GitHub Actions untuk deploy otomatis. Simpan secret seperti `DATABASE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET`.

## 3. Konfigurasi Cloudinary untuk PDF ebook

1. Daftar/login ke Cloudinary.
2. Buka **Dashboard** dan catat:
   - Cloud name
   - API key
   - API secret
3. Buat folder khusus, misalnya `samawa-center/ebooks`.
4. Untuk upload PDF dari admin panel, gunakan resource type `raw` karena PDF bukan image.
5. Simpan URL aman dari Cloudinary ke tabel `ebooks.file_url`.
6. Simpan `public_id` Cloudinary ke tabel `ebooks.cloudinary_public_id` agar file bisa dihapus saat data ebook dihapus.
7. Batasi validasi upload:
   - Ekstensi: `.pdf`
   - MIME type: `application/pdf`
   - Ukuran maksimal sesuai kebutuhan, contoh 20 MB

Contoh variabel environment:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_EBOOK_FOLDER=samawa-center/ebooks
```

## 4. Konfigurasi Cloudflare untuk domain dan SSL

1. Tambahkan domain ke Cloudflare melalui menu **Add a site**.
2. Ikuti instruksi Cloudflare untuk mengganti nameserver domain di registrar.
3. Tunggu status domain menjadi aktif.
4. Buka **SSL/TLS > Overview**, pilih mode **Full** atau **Full (strict)** jika hosting sudah punya sertifikat SSL valid.
5. Buka **DNS > Records**, tambahkan record sesuai hosting:

| Tipe | Name | Target | Proxy |
| --- | --- | --- | --- |
| A | `@` | IP server hosting | Proxied |
| CNAME | `www` | `domainanda.com` | Proxied |

6. Aktifkan **Always Use HTTPS** di **SSL/TLS > Edge Certificates**.
7. Jika memakai cache, buat rule agar halaman admin tidak agresif di-cache:
   - Path: `domainanda.com/admin/*`
   - Cache: bypass/no cache

## 5. Konfigurasi hosting dan MySQL

1. Pilih hosting yang mendukung aplikasi Anda dan MySQL.
2. Buat database MySQL, contoh: `samawa_center`.
3. Buat user database dan password kuat.
4. Import skema dari `database/schema.sql`.
5. Isi `.env` di server:

```env
APP_URL=https://domainanda.com
APP_ENV=production
DATABASE_URL=mysql://db_user:db_password@db_host:3306/samawa_center
ADMIN_SESSION_SECRET=replace-with-long-random-secret
```

6. Jalankan migrasi/seeding sesuai framework yang digunakan.
7. Buat admin pertama secara manual lewat seeder atau SQL aman. Password harus disimpan dalam bentuk hash, bukan teks asli.

## 6. Alur upload ebook PDF oleh admin

1. Admin login ke `/admin/login`.
2. Admin membuka menu **Ebook**.
3. Admin mengisi judul, deskripsi, status publikasi, dan memilih file PDF.
4. Server memvalidasi file PDF.
5. Server mengupload PDF ke Cloudinary folder `samawa-center/ebooks` sebagai `raw` file.
6. Server menyimpan metadata ke tabel `ebooks`.
7. User publik membuka halaman `/ebook` tanpa login dan melihat daftar ebook yang statusnya `published`.

## 7. Penempatan logo

Logo Samawa tersedia di `public/assets/logo-samawa.svg` dan dapat dipakai pada halaman login serta dashboard.

Contoh HTML halaman login:

```html
<img src="/assets/logo-samawa.svg" alt="Samawa Center and Consultant" class="login-logo" />
```

Contoh HTML dashboard:

```html
<img src="/assets/logo-samawa.svg" alt="Samawa Center" class="dashboard-logo" />
```

Contoh CSS:

```css
.login-logo {
  width: 180px;
  height: auto;
  display: block;
  margin: 0 auto 24px;
}

.dashboard-logo {
  width: 120px;
  height: auto;
}
```

## 8. Checklist keamanan

- Jangan commit file `.env` asli ke GitHub.
- Gunakan password admin yang kuat.
- Hash password admin menggunakan bcrypt/argon2.
- Terapkan proteksi route admin dengan session/JWT.
- Validasi file upload di backend, bukan hanya di frontend.
- Batasi ukuran upload PDF.
- Bypass cache Cloudflare untuk `/admin/*`.
- Gunakan HTTPS di semua halaman.

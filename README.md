# 🚀 Portfolio Backend — Diva Rizky Azzami

Backend Node.js + Express + MySQL untuk portofolio Diva Rizky Azzami.

---

## 📁 Struktur Folder

```
portfolio-backend/
├── database/
│   └── schema.sql          ← Script SQL (buat tabel + data awal)
├── public/
│   └── index.html          ← Letakkan file HTML portofolio di sini
├── uploads/                ← Foto profil hasil upload
├── src/
│   ├── app.js              ← Entry point server
│   ├── config/
│   │   └── database.js     ← Koneksi MySQL
│   ├── controllers/
│   │   ├── portfolioController.js  ← API publik
│   │   ├── kontakController.js     ← Form kontak + email
│   │   └── adminController.js      ← CRUD admin (butuh token)
│   ├── middleware/
│   │   └── auth.js         ← JWT middleware
│   └── routes/
│       ├── portfolio.js    ← Route publik
│       └── admin.js        ← Route admin (protected)
├── .env.example            ← Template environment variables
├── package.json
└── README.md
```

---

## ⚡ Setup & Instalasi

### 1. Install dependencies
```bash
npm install
```

### 2. Konfigurasi environment
```bash
cp .env.example .env
# Buka .env dan isi semua variabel sesuai konfigurasi kamu
```

### 3. Setup database MySQL
```bash
# Buat database dan tabel (otomatis insert data dari HTML)
mysql -u root -p < database/schema.sql
```

### 4. Letakkan HTML portofolio
```bash
# Salin file HTML ke folder public
cp portofolio_diva_final__1_.html public/index.html
```

### 5. Jalankan server
```bash
# Mode development (auto-restart)
npm run dev

# Mode production
npm start
```

---

## 🌐 API Endpoints

### Public (tidak butuh login)

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET | `/api/portfolio` | Semua data sekaligus |
| GET | `/api/profil` | Data profil utama |
| GET | `/api/pengalaman` | Pengalaman kerja |
| GET | `/api/proyek` | Daftar proyek |
| GET | `/api/keahlian` | Daftar keahlian |
| POST | `/api/kontak` | Kirim pesan kontak |
| POST | `/api/track` | Catat kunjungan halaman |
| GET | `/api/health` | Health check |

### Admin (butuh JWT token)

**Login dulu:**
```bash
POST /api/admin/login
Body: { "username": "admin", "password": "..." }
# Response: { "token": "eyJ..." }
```

**Gunakan token di header:**
```
Authorization: Bearer <token>
```

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| GET | `/api/admin/analytics` | Statistik kunjungan & pesan |
| PUT | `/api/admin/profil` | Update profil |
| POST | `/api/admin/pengalaman` | Tambah pengalaman |
| PUT | `/api/admin/pengalaman/:id` | Edit pengalaman |
| DELETE | `/api/admin/pengalaman/:id` | Hapus pengalaman |
| POST | `/api/admin/proyek` | Tambah proyek |
| PUT | `/api/admin/proyek/:id` | Edit proyek |
| DELETE | `/api/admin/proyek/:id` | Hapus proyek |
| POST | `/api/admin/keahlian` | Tambah keahlian |
| DELETE | `/api/admin/keahlian/:id` | Hapus keahlian |
| GET | `/api/admin/pesan` | Lihat semua pesan kontak |
| PATCH | `/api/admin/pesan/:id/baca` | Tandai pesan sudah dibaca |
| DELETE | `/api/admin/pesan/:id` | Hapus pesan |

---

## 📧 Contoh Request API

### Kirim pesan kontak
```bash
curl -X POST http://localhost:3000/api/kontak \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "Budi Santoso",
    "email": "budi@email.com",
    "subjek": "Tawaran Kerja",
    "pesan": "Halo Diva, saya tertarik merekrut kamu..."
  }'
```

### Tambah proyek baru (admin)
```bash
curl -X POST http://localhost:3000/api/admin/proyek \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "judul": "Proyek Baru",
    "deskripsi": "Deskripsi proyek...",
    "teknologi": ["Laravel", "MySQL", "Vue.js"],
    "link_url": "https://github.com/divarizky/proyek-baru",
    "urutan": 5
  }'
```

---

## ⚙️ Integrasi dengan HTML Portofolio

Tambahkan script ini ke dalam file HTML (sebelum `</body>`) agar data diambil dari database:

```html
<script>
// Fetch data dari backend dan render ke HTML
async function loadPortfolio() {
  const res = await fetch('/api/portfolio');
  const { data } = await res.json();
  
  // Contoh: update nama profil
  document.querySelector('.hero h1').innerHTML = 
    `${data.profil.nama.split(' ')[0]}<br><span class="accent">${data.profil.nama.split(' ').slice(1).join(' ')}.</span>`;
  
  // Track kunjungan
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ halaman: window.location.pathname })
  });
}

loadPortfolio();
</script>
```

---

## 🔒 Keamanan

- JWT token expired setelah **8 jam**
- Rate limiting: **100 request/15 menit** (API umum)
- Rate limiting ketat: **5 pesan/jam** (form kontak)
- Password di-hash dengan **bcrypt (cost 12)**
- Input form kontak di-sanitize dengan **validator.js**
- Header keamanan via **Helmet.js**

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL 8+ (via mysql2)
- **Auth:** JWT (jsonwebtoken)
- **Email:** Nodemailer + Gmail SMTP
- **Security:** Helmet, cors, express-rate-limit, bcryptjs, validator

---

## 📝 Catatan

- Untuk setup Gmail SMTP, aktifkan **App Password** di akun Google kamu
- Ganti `JWT_SECRET` dengan string random panjang di production
- Jalankan `npm run dev` saat development, `npm start` saat production
- File foto profil akan disimpan di folder `uploads/`

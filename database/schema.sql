-- ============================================
-- DATABASE SCHEMA - PORTFOLIO DIVA RIZKY AZZAMI
-- Jalankan file ini sekali untuk setup database
-- mysql -u root -p < database/schema.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS portfolio_diva
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE portfolio_diva;

-- ============================================
-- TABEL: profil (data utama hero section)
-- ============================================
CREATE TABLE IF NOT EXISTS profil (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  tagline VARCHAR(255),
  deskripsi TEXT,
  lokasi VARCHAR(100),
  email VARCHAR(100),
  telepon VARCHAR(20),
  linkedin VARCHAR(255),
  github VARCHAR(255),
  drive_url VARCHAR(500),
  foto_path VARCHAR(255),
  ipk DECIMAL(3,2),
  tahun_lulus YEAR,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- TABEL: keahlian
-- ============================================
CREATE TABLE IF NOT EXISTS keahlian (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  kategori ENUM('programming','database','it_support','tools','data','lainnya') DEFAULT 'lainnya',
  urutan INT DEFAULT 0,
  aktif TINYINT(1) DEFAULT 1
);

-- ============================================
-- TABEL: pengalaman_kerja
-- ============================================
CREATE TABLE IF NOT EXISTS pengalaman_kerja (
  id INT PRIMARY KEY AUTO_INCREMENT,
  posisi VARCHAR(150) NOT NULL,
  perusahaan VARCHAR(150) NOT NULL,
  organisasi VARCHAR(200),
  tanggal_mulai DATE,
  tanggal_selesai DATE,
  masih_berjalan TINYINT(1) DEFAULT 0,
  deskripsi_singkat TEXT,
  urutan INT DEFAULT 0,
  aktif TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pengalaman_poin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pengalaman_id INT NOT NULL,
  poin TEXT NOT NULL,
  urutan INT DEFAULT 0,
  FOREIGN KEY (pengalaman_id) REFERENCES pengalaman_kerja(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pengalaman_teknologi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pengalaman_id INT NOT NULL,
  teknologi VARCHAR(100) NOT NULL,
  FOREIGN KEY (pengalaman_id) REFERENCES pengalaman_kerja(id) ON DELETE CASCADE
);

-- ============================================
-- TABEL: pendidikan
-- ============================================
CREATE TABLE IF NOT EXISTS pendidikan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  jenjang VARCHAR(100) NOT NULL,
  institusi VARCHAR(200) NOT NULL,
  jurusan VARCHAR(200),
  tahun_masuk YEAR,
  tahun_lulus YEAR,
  ipk DECIMAL(3,2),
  keterangan TEXT,
  is_featured TINYINT(1) DEFAULT 0,
  urutan INT DEFAULT 0
);

-- ============================================
-- TABEL: proyek
-- ============================================
CREATE TABLE IF NOT EXISTS proyek (
  id INT PRIMARY KEY AUTO_INCREMENT,
  judul VARCHAR(200) NOT NULL,
  deskripsi TEXT,
  thumbnail_kelas VARCHAR(50) DEFAULT 'proj-thumb-1',
  ikon VARCHAR(50) DEFAULT 'ti-code',
  link_url VARCHAR(500),
  link_label VARCHAR(100) DEFAULT 'Lihat Detail',
  urutan INT DEFAULT 0,
  aktif TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS proyek_teknologi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  proyek_id INT NOT NULL,
  teknologi VARCHAR(100) NOT NULL,
  FOREIGN KEY (proyek_id) REFERENCES proyek(id) ON DELETE CASCADE
);

-- ============================================
-- TABEL: event_kepanitiaan
-- ============================================
CREATE TABLE IF NOT EXISTS event_kepanitiaan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama_event VARCHAR(200) NOT NULL,
  deskripsi TEXT,
  peran ENUM('Panitia','Peserta','Steering Committee','Ketua') DEFAULT 'Peserta',
  tahun YEAR,
  nomor_urut INT DEFAULT 0,
  aktif TINYINT(1) DEFAULT 1
);

-- ============================================
-- TABEL: penghargaan
-- ============================================
CREATE TABLE IF NOT EXISTS penghargaan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  judul VARCHAR(200) NOT NULL,
  penyelenggara VARCHAR(200),
  ikon_emoji VARCHAR(10) DEFAULT '🏆',
  tipe ENUM('gold','cert','other') DEFAULT 'cert',
  warna_border VARCHAR(20),
  tahun YEAR,
  urutan INT DEFAULT 0
);

-- ============================================
-- TABEL: organisasi
-- ============================================
CREATE TABLE IF NOT EXISTS organisasi (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(200) NOT NULL,
  peran VARCHAR(200),
  tanggal_mulai VARCHAR(50),
  tanggal_selesai VARCHAR(50),
  masih_berjalan TINYINT(1) DEFAULT 0,
  urutan INT DEFAULT 0
);

-- ============================================
-- TABEL: pesan_kontak (inbox dari form kontak)
-- ============================================
CREATE TABLE IF NOT EXISTS pesan_kontak (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  subjek VARCHAR(255),
  pesan TEXT NOT NULL,
  ip_address VARCHAR(45),
  sudah_dibaca TINYINT(1) DEFAULT 0,
  dibalas TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABEL: admin_users
-- ============================================
CREATE TABLE IF NOT EXISTS admin_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABEL: kunjungan (page analytics sederhana)
-- ============================================
CREATE TABLE IF NOT EXISTS kunjungan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  halaman VARCHAR(100) DEFAULT '/',
  ip_address VARCHAR(45),
  user_agent TEXT,
  referer VARCHAR(500),
  visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DATA AWAL (seed dari HTML yang ada)
-- ============================================

-- Profil
INSERT INTO profil (nama, tagline, deskripsi, lokasi, email, telepon, linkedin, github, drive_url, ipk, tahun_lulus)
VALUES (
  'Diva Rizky Azzami',
  'IT Professional & Sarjana Sistem Informasi',
  'Berpengalaman di IT Support, pengembangan web, database, dan MIS. Cum Laude IPK 3,82 dengan 4 proyek nyata dan rekam jejak kepanitiaan yang solid.',
  'Karawang, Jawa Barat',
  'divarizkyazzami7@gmail.com',
  '0878-8402-4966',
  'https://www.linkedin.com/in/divarizkyazzami',
  'https://github.com/divarizky',
  'https://drive.google.com/drive/folders/1dQcKMWlZDC2u_4go_wCuqzwbtPNmolcs',
  3.82,
  2025
);

-- Keahlian
INSERT INTO keahlian (nama, kategori, urutan) VALUES
('HTML / CSS', 'programming', 1),
('JavaScript', 'programming', 2),
('PHP', 'programming', 3),
('Python', 'programming', 4),
('MySQL', 'database', 5),
('IT Support', 'it_support', 6),
('Windows Server', 'it_support', 7),
('VMware / Virtualisasi', 'it_support', 8),
('VLAN & LAN Config', 'it_support', 9),
('Backup & Restore', 'it_support', 10),
('Naive Bayes / ML', 'data', 11),
('Microsoft Excel', 'tools', 12),
('Dapodik & Arkas', 'tools', 13),
('Manajemen Database', 'database', 14),
('Analisis Data', 'data', 15);

-- Pengalaman Kerja
INSERT INTO pengalaman_kerja (posisi, perusahaan, organisasi, tanggal_mulai, tanggal_selesai, urutan) VALUES
('IT Staff', 'PUSKOPKAR', 'Pusat Koperasi Karawang', '2025-09-01', '2025-12-31', 1),
('Internship IT Support', 'PT Sharp', 'PT Sharp Electronics Indonesia', '2023-09-01', '2023-12-31', 2),
('Asisten Laboratorium', 'UBP Karawang', 'Universitas Buana Perjuangan Karawang', '2022-09-01', '2023-03-31', 3);

-- Pendidikan
INSERT INTO pendidikan (jenjang, institusi, jurusan, tahun_masuk, tahun_lulus, ipk, keterangan, is_featured, urutan) VALUES
('S1 Sistem Informasi', 'Universitas Buana Perjuangan Karawang', 'Sistem Informasi', 2021, 2025, 3.82, 'TA: Analisis Sentimen Komentar Aplikasi Siwaslu menggunakan Algoritma Naive Bayes — akurasi 89% pada 1.200 komentar', 1, 1),
('SMA/SMK', 'SMKN 1 Karawang', 'Rekayasa Perangkat Lunak', 2018, 2021, NULL, NULL, 0, 2);

-- Proyek
INSERT INTO proyek (judul, deskripsi, thumbnail_kelas, ikon, link_url, urutan) VALUES
('Sistem Informasi Koperasi', 'Website manajemen keanggotaan untuk PUSKOPKAR dengan fitur data anggota, simpan pinjam, dan laporan bulanan.', 'proj-thumb-1', 'ti-building-bank', '#', 1),
('Website Institusi UBP', 'Landing page resmi untuk unit kegiatan kampus dengan desain responsif dan manajemen konten sederhana.', 'proj-thumb-2', 'ti-school', '#', 2),
('Analisis Sentimen Siwaslu', 'Riset ML menggunakan Python & Naive Bayes untuk klasifikasi komentar positif/negatif dengan akurasi 89%.', 'proj-thumb-3', 'ti-brain', '#', 3),
('Web Design Competition', 'Proyek website kompetisi tingkat universitas — meraih Juara 1 Web Design Pekan Raya SI UBP Karawang 2023.', 'proj-thumb-4', 'ti-trophy', '#', 4);

-- Event
INSERT INTO event_kepanitiaan (nama_event, deskripsi, peran, tahun, nomor_urut) VALUES
('Musyawarah Ranting IMM', 'Ketua pelaksana musyawarah ranting Ikatan Mahasiswa Muhammadiyah tingkat ranting kampus.', 'Ketua', 2024, 1),
('PKKMB Universitas', 'Pengenalan kehidupan kampus untuk mahasiswa baru tingkat universitas.', 'Panitia', 2024, 2),
('PKKMB Fakultas', 'Pengenalan kehidupan kampus untuk mahasiswa baru tingkat fakultas Ilmu Komputer.', 'Panitia', 2023, 3),
('Pekan Raya SI', 'Panitia pelaksana event kompetisi dan pameran jurusan Sistem Informasi UBP Karawang.', 'Panitia', 2023, 4),
('Baitul Arqom IMM', 'Panitia pelaksana kegiatan pengkaderan Baitul Arqom Ikatan Mahasiswa Muhammadiyah.', 'Panitia', 2023, 5),
('Seminar Nasional MIS', 'Steering Committee seminar nasional bertema Manajemen Informasi dan Sistem.', 'Steering Committee', 2023, 6),
('Open House Prodi SI', 'Panitia pelaksana open house program studi Sistem Informasi UBP Karawang.', 'Panitia', 2023, 7),
('Kompetisi LKS IT', 'Peserta Lomba Kompetensi Siswa bidang IT di tingkat kabupaten Karawang.', 'Peserta', 2022, 8),
('Webinar Literasi Digital', 'Peserta webinar nasional literasi digital yang diselenggarakan oleh Kominfo.', 'Peserta', 2022, 9),
('Seminar BPPTIK', 'Peserta seminar nasional Balai Pelatihan dan Pengembangan Teknologi Informasi dan Komunikasi Kemkominfo.', 'Peserta', 2023, 10);

-- Penghargaan
INSERT INTO penghargaan (judul, penyelenggara, ikon_emoji, tipe, warna_border, tahun, urutan) VALUES
('Juara 1 Web Design', 'Pekan Raya SI UBP Karawang · 2023', '🏆', 'gold', NULL, 2023, 1),
('Juara Lomba Cipta Puisi', 'Ruang Berkarya Indonesia', '✍️', 'gold', NULL, NULL, 2),
('Juara Lomba Cipta Cerpen', 'Ruang Berkarya Indonesia', '📖', 'gold', NULL, NULL, 3),
('Beasiswa Karawang Cerdas', 'Pemerintah Kab. Karawang · Penerima', '🎓', 'cert', '#10b981', NULL, 4),
('Hak Kekayaan Intelektual', 'Sertifikat Hak Cipta · DJKI Kemenkumham', '©️', 'cert', NULL, NULL, 5),
('Pelatihan Laravel 9', 'Dasar-Dasar Laravel 9 · Bersertifikat', '🛠️', 'cert', '#f97316', NULL, 6),
('Sertifikasi EnglishScore', 'British Council · 2025', '📜', 'cert', NULL, 2025, 7),
('Lulusan Cum Laude', 'UBP Karawang · IPK 3,82 · 2025', '🎓', 'cert', '#0ea5e9', 2025, 8);

-- Organisasi
INSERT INTO organisasi (nama, peran, tanggal_mulai, tanggal_selesai, masih_berjalan, urutan) VALUES
('KNPI Karawang', 'Anggota Bid. Organisasi & Keanggotaan', 'Mei 2025', 'Sekarang', 1, 1),
('Ikatan Mahasiswa Muhammadiyah', 'Ketua Bid. Riset & Pengembangan Keilmuan', 'Des 2023', 'Sekarang', 1, 2),
('BEM Fakultas Ilmu Komputer', 'Wakil Ketua Umum', 'Jan 2024', 'Des 2024', 0, 3),
('Himpunan Mahasiswa SI', 'Anggota Hubungan Mahasiswa', 'Sep 2022', 'Des 2023', 0, 4);

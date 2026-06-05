// src/controllers/adminController.js
const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST /api/admin/login
async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username dan password wajib diisi.' });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM admin_users WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Username atau password salah.' });
    }

    const admin = rows[0];
    const valid = await bcrypt.compare(password, admin.password_hash);

    if (!valid) {
      return res.status(401).json({ success: false, message: 'Username atau password salah.' });
    }

    await pool.query('UPDATE admin_users SET last_login = NOW() WHERE id = ?', [admin.id]);

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ success: true, token, message: `Selamat datang, ${admin.username}!` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ============================================================
// CRUD PROFIL
// ============================================================

// PUT /api/admin/profil
async function updateProfil(req, res) {
  const { nama, tagline, deskripsi, lokasi, email, telepon, linkedin, github, drive_url, ipk } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM profil LIMIT 1');
    if (existing.length === 0) {
      await pool.query(
        'INSERT INTO profil (nama, tagline, deskripsi, lokasi, email, telepon, linkedin, github, drive_url, ipk) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [nama, tagline, deskripsi, lokasi, email, telepon, linkedin, github, drive_url, ipk]
      );
    } else {
      await pool.query(
        'UPDATE profil SET nama=?, tagline=?, deskripsi=?, lokasi=?, email=?, telepon=?, linkedin=?, github=?, drive_url=?, ipk=? WHERE id=?',
        [nama, tagline, deskripsi, lokasi, email, telepon, linkedin, github, drive_url, ipk, existing[0].id]
      );
    }
    res.json({ success: true, message: 'Profil berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ============================================================
// CRUD PENGALAMAN
// ============================================================

async function tambahPengalaman(req, res) {
  const { posisi, perusahaan, organisasi, tanggal_mulai, tanggal_selesai, masih_berjalan, poin, teknologi, urutan } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO pengalaman_kerja (posisi, perusahaan, organisasi, tanggal_mulai, tanggal_selesai, masih_berjalan, urutan) VALUES (?,?,?,?,?,?,?)',
      [posisi, perusahaan, organisasi, tanggal_mulai, tanggal_selesai || null, masih_berjalan || 0, urutan || 0]
    );
    const expId = result.insertId;
    if (poin && Array.isArray(poin)) {
      for (let i = 0; i < poin.length; i++) {
        await conn.query('INSERT INTO pengalaman_poin (pengalaman_id, poin, urutan) VALUES (?,?,?)', [expId, poin[i], i]);
      }
    }
    if (teknologi && Array.isArray(teknologi)) {
      for (const t of teknologi) {
        await conn.query('INSERT INTO pengalaman_teknologi (pengalaman_id, teknologi) VALUES (?,?)', [expId, t]);
      }
    }
    await conn.commit();
    res.json({ success: true, message: 'Pengalaman berhasil ditambahkan.', id: expId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
}

async function updatePengalaman(req, res) {
  const { id } = req.params;
  const { posisi, perusahaan, organisasi, tanggal_mulai, tanggal_selesai, masih_berjalan, poin, teknologi, urutan } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      'UPDATE pengalaman_kerja SET posisi=?, perusahaan=?, organisasi=?, tanggal_mulai=?, tanggal_selesai=?, masih_berjalan=?, urutan=? WHERE id=?',
      [posisi, perusahaan, organisasi, tanggal_mulai, tanggal_selesai || null, masih_berjalan || 0, urutan || 0, id]
    );
    await conn.query('DELETE FROM pengalaman_poin WHERE pengalaman_id = ?', [id]);
    await conn.query('DELETE FROM pengalaman_teknologi WHERE pengalaman_id = ?', [id]);
    if (poin && Array.isArray(poin)) {
      for (let i = 0; i < poin.length; i++) {
        await conn.query('INSERT INTO pengalaman_poin (pengalaman_id, poin, urutan) VALUES (?,?,?)', [id, poin[i], i]);
      }
    }
    if (teknologi && Array.isArray(teknologi)) {
      for (const t of teknologi) {
        await conn.query('INSERT INTO pengalaman_teknologi (pengalaman_id, teknologi) VALUES (?,?)', [id, t]);
      }
    }
    await conn.commit();
    res.json({ success: true, message: 'Pengalaman berhasil diperbarui.' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
}

async function hapusPengalaman(req, res) {
  try {
    await pool.query('DELETE FROM pengalaman_kerja WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Pengalaman dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ============================================================
// CRUD PROYEK
// ============================================================

async function tambahProyek(req, res) {
  const { judul, deskripsi, thumbnail_kelas, ikon, link_url, link_label, teknologi, urutan } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      'INSERT INTO proyek (judul, deskripsi, thumbnail_kelas, ikon, link_url, link_label, urutan) VALUES (?,?,?,?,?,?,?)',
      [judul, deskripsi, thumbnail_kelas || 'proj-thumb-1', ikon || 'ti-code', link_url, link_label || 'Lihat Detail', urutan || 0]
    );
    const projId = result.insertId;
    if (teknologi && Array.isArray(teknologi)) {
      for (const t of teknologi) {
        await conn.query('INSERT INTO proyek_teknologi (proyek_id, teknologi) VALUES (?,?)', [projId, t]);
      }
    }
    await conn.commit();
    res.json({ success: true, message: 'Proyek berhasil ditambahkan.', id: projId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
}

async function updateProyek(req, res) {
  const { id } = req.params;
  const { judul, deskripsi, thumbnail_kelas, ikon, link_url, link_label, teknologi, urutan } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      'UPDATE proyek SET judul=?, deskripsi=?, thumbnail_kelas=?, ikon=?, link_url=?, link_label=?, urutan=? WHERE id=?',
      [judul, deskripsi, thumbnail_kelas, ikon, link_url, link_label, urutan || 0, id]
    );
    await conn.query('DELETE FROM proyek_teknologi WHERE proyek_id = ?', [id]);
    if (teknologi && Array.isArray(teknologi)) {
      for (const t of teknologi) {
        await conn.query('INSERT INTO proyek_teknologi (proyek_id, teknologi) VALUES (?,?)', [id, t]);
      }
    }
    await conn.commit();
    res.json({ success: true, message: 'Proyek berhasil diperbarui.' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
}

async function hapusProyek(req, res) {
  try {
    await pool.query('DELETE FROM proyek WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Proyek dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ============================================================
// CRUD KEAHLIAN
// ============================================================

async function tambahKeahlian(req, res) {
  const { nama, kategori, urutan } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO keahlian (nama, kategori, urutan) VALUES (?,?,?)',
      [nama, kategori || 'lainnya', urutan || 0]
    );
    res.json({ success: true, message: 'Keahlian ditambahkan.', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function hapusKeahlian(req, res) {
  try {
    await pool.query('DELETE FROM keahlian WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Keahlian dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// ============================================================
// ANALYTICS
// ============================================================

async function getAnalytics(req, res) {
  try {
    const [[{ total_kunjungan }]] = await pool.query('SELECT COUNT(*) as total_kunjungan FROM kunjungan');
    const [[{ pesan_belum_dibaca }]] = await pool.query('SELECT COUNT(*) as pesan_belum_dibaca FROM pesan_kontak WHERE sudah_dibaca = 0');
    const [[{ total_pesan }]] = await pool.query('SELECT COUNT(*) as total_pesan FROM pesan_kontak');

    const [kunjungan_per_hari] = await pool.query(`
      SELECT DATE(visited_at) as tanggal, COUNT(*) as jumlah
      FROM kunjungan
      WHERE visited_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DATE(visited_at)
      ORDER BY tanggal DESC
    `);

    res.json({
      success: true,
      data: { total_kunjungan, pesan_belum_dibaca, total_pesan, kunjungan_per_hari }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  login,
  updateProfil,
  tambahPengalaman, updatePengalaman, hapusPengalaman,
  tambahProyek, updateProyek, hapusProyek,
  tambahKeahlian, hapusKeahlian,
  getAnalytics,
};

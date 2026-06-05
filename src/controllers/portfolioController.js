// src/controllers/portfolioController.js
const { pool } = require('../config/database');

// GET /api/portfolio - Semua data portofolio sekaligus (untuk frontend)
async function getAll(req, res) {
  try {
    const [profil] = await pool.query('SELECT * FROM profil LIMIT 1');
    const [keahlian] = await pool.query('SELECT * FROM keahlian WHERE aktif = 1 ORDER BY urutan');
    const [pengalaman] = await pool.query('SELECT * FROM pengalaman_kerja WHERE aktif = 1 ORDER BY urutan');
    const [pendidikan] = await pool.query('SELECT * FROM pendidikan ORDER BY urutan');
    const [proyek] = await pool.query('SELECT * FROM proyek WHERE aktif = 1 ORDER BY urutan');
    const [event] = await pool.query('SELECT * FROM event_kepanitiaan WHERE aktif = 1 ORDER BY nomor_urut');
    const [penghargaan] = await pool.query('SELECT * FROM penghargaan ORDER BY urutan');
    const [organisasi] = await pool.query('SELECT * FROM organisasi ORDER BY urutan');

    // Ambil poin & teknologi untuk pengalaman
    for (const exp of pengalaman) {
      const [poin] = await pool.query(
        'SELECT poin FROM pengalaman_poin WHERE pengalaman_id = ? ORDER BY urutan', [exp.id]
      );
      const [tech] = await pool.query(
        'SELECT teknologi FROM pengalaman_teknologi WHERE pengalaman_id = ?', [exp.id]
      );
      exp.poin = poin.map(p => p.poin);
      exp.teknologi = tech.map(t => t.teknologi);
    }

    // Ambil teknologi untuk proyek
    for (const proj of proyek) {
      const [tech] = await pool.query(
        'SELECT teknologi FROM proyek_teknologi WHERE proyek_id = ?', [proj.id]
      );
      proj.teknologi = tech.map(t => t.teknologi);
    }

    res.json({
      success: true,
      data: {
        profil: profil[0] || {},
        keahlian,
        pengalaman,
        pendidikan,
        proyek,
        event,
        penghargaan,
        organisasi,
      }
    });
  } catch (err) {
    console.error('Error getAll:', err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
}

// GET /api/profil
async function getProfil(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM profil LIMIT 1');
    res.json({ success: true, data: rows[0] || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/pengalaman
async function getPengalaman(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM pengalaman_kerja WHERE aktif = 1 ORDER BY urutan');
    for (const exp of rows) {
      const [poin] = await pool.query('SELECT poin FROM pengalaman_poin WHERE pengalaman_id = ? ORDER BY urutan', [exp.id]);
      const [tech] = await pool.query('SELECT teknologi FROM pengalaman_teknologi WHERE pengalaman_id = ?', [exp.id]);
      exp.poin = poin.map(p => p.poin);
      exp.teknologi = tech.map(t => t.teknologi);
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/proyek
async function getProyek(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM proyek WHERE aktif = 1 ORDER BY urutan');
    for (const proj of rows) {
      const [tech] = await pool.query('SELECT teknologi FROM proyek_teknologi WHERE proyek_id = ?', [proj.id]);
      proj.teknologi = tech.map(t => t.teknologi);
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/keahlian
async function getKeahlian(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM keahlian WHERE aktif = 1 ORDER BY urutan');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getAll, getProfil, getPengalaman, getProyek, getKeahlian };

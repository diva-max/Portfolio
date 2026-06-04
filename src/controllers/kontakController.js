// src/controllers/kontakController.js
const { pool } = require('../config/database');
const nodemailer = require('nodemailer');
const validator = require('validator');

// Konfigurasi email
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });
}

// POST /api/kontak - Kirim pesan kontak
async function kirimPesan(req, res) {
  const { nama, email, subjek, pesan } = req.body;

  // Validasi input
  if (!nama || !email || !pesan) {
    return res.status(400).json({ success: false, message: 'Nama, email, dan pesan wajib diisi.' });
  }
  if (!validator.isEmail(email)) {
    return res.status(400).json({ success: false, message: 'Format email tidak valid.' });
  }
  if (pesan.length < 10) {
    return res.status(400).json({ success: false, message: 'Pesan minimal 10 karakter.' });
  }
  if (nama.length > 150 || email.length > 150) {
    return res.status(400).json({ success: false, message: 'Input terlalu panjang.' });
  }

  const ip = req.ip || req.connection.remoteAddress;

  try {
    // Simpan ke database
    await pool.query(
      'INSERT INTO pesan_kontak (nama, email, subjek, pesan, ip_address) VALUES (?, ?, ?, ?, ?)',
      [validator.escape(nama), email, subjek ? validator.escape(subjek) : null, validator.escape(pesan), ip]
    );

    // Kirim email notifikasi (jika email dikonfigurasi)
    if (process.env.MAIL_USER && process.env.MAIL_PASS) {
      try {
        const transporter = createTransporter();
        await transporter.sendMail({
          from: `"Portfolio Diva" <${process.env.MAIL_USER}>`,
          to: process.env.MAIL_TO,
          subject: `[Portofolio] Pesan baru dari ${nama}${subjek ? ': ' + subjek : ''}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: #e8401c; padding: 20px; border-radius: 12px 12px 0 0;">
                <h2 style="color: white; margin: 0;">📬 Pesan Baru dari Portofolio</h2>
              </div>
              <div style="background: #f8f7f4; padding: 24px; border: 1px solid #eee; border-top: none; border-radius: 0 0 12px 12px;">
                <p><strong>Dari:</strong> ${validator.escape(nama)}</p>
                <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                ${subjek ? `<p><strong>Subjek:</strong> ${validator.escape(subjek)}</p>` : ''}
                <p><strong>IP:</strong> ${ip}</p>
                <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;">
                <p><strong>Pesan:</strong></p>
                <div style="background: white; padding: 16px; border-radius: 8px; border-left: 3px solid #e8401c;">
                  ${validator.escape(pesan).replace(/\n/g, '<br>')}
                </div>
              </div>
            </div>
          `,
        });
      } catch (mailErr) {
        // Email gagal tapi pesan sudah tersimpan - tidak perlu gagalkan request
        console.error('⚠️ Gagal kirim email notifikasi:', mailErr.message);
      }
    }

    res.json({ success: true, message: 'Pesan berhasil dikirim! Diva akan segera menghubungi kamu.' });
  } catch (err) {
    console.error('Error kirimPesan:', err);
    res.status(500).json({ success: false, message: 'Gagal menyimpan pesan. Coba lagi nanti.' });
  }
}

// GET /api/kontak (admin) - Ambil semua pesan masuk
async function getPesan(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM pesan_kontak ORDER BY created_at DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// PATCH /api/kontak/:id/baca (admin) - Tandai sudah dibaca
async function tandaiBaca(req, res) {
  try {
    await pool.query('UPDATE pesan_kontak SET sudah_dibaca = 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Pesan ditandai sudah dibaca.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// DELETE /api/kontak/:id (admin) - Hapus pesan
async function hapusPesan(req, res) {
  try {
    await pool.query('DELETE FROM pesan_kontak WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Pesan dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { kirimPesan, getPesan, tandaiBaca, hapusPesan };

const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const authMiddleware = require('../middleware/auth');

// db.js Arda tarafından yazıldı; hem `module.exports = pool` hem
// `module.exports = { pool }` biçimini destekler.
const dbModule = require('../db');
const pool = dbModule.pool || dbModule;

const router = express.Router();

const EDU_TR = /^[^\s@]+@[^\s@]+\.edu\.tr$/i;
const BCRYPT_ROUNDS = 10;
const SESSION_HOURS = 24;
const RESET_CODE_MINUTES = 15;
const FORGOT_PASSWORD_GENERIC_MESSAGE =
  'Eğer bu e-posta adresi sistemimizde kayıtlıysa, 15 dakika geçerli şifre sıfırlama kodu gönderildi.';

// E-posta HTML şablonları için kaçış yardımcısı (F-04)
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Şifre sıfırlama kodunu veritabanında SHA-256 özetiyle saklamak için (F-04)
function hashResetCode(code) {
  return crypto.createHash('sha256').update(String(code).trim()).digest('hex');
}

// ──────────────────────────────────────
// Mailpit SMTP Taşıyıcısı (Hafta 3-4)
// Docker bridge ağında servis adı: mailpit:1025
// ──────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'mailpit',
  port: parseInt(process.env.SMTP_PORT, 10) || 1025,
  secure: false,
  tls: {
    rejectUnauthorized: false
  }
});

// ──────────────────────────────────────
// POST /api/auth/register — Yeni kullanıcı kaydı
// ──────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password } = req.body || {};

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Ad soyad, e-posta ve şifre zorunludur.' });
    }
    if (!EDU_TR.test(email)) {
      return res.status(400).json({ error: 'Yalnızca .edu.tr uzantılı e-posta ile kayıt olunabilir.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Şifre en az 8 karakter olmalıdır.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Bu e-posta ile zaten bir hesap var.' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, created_at`,
      [full_name.trim(), cleanEmail, passwordHash]
    );

    return res.status(201).json({ message: 'Kayıt başarılı.', user: result.rows[0] });
  } catch (err) {
    console.error('Kayıt hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
});

// ──────────────────────────────────────
// POST /api/auth/login — Kullanıcı girişi & token oluşturma
// ──────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'E-posta ve şifre zorunludur.' });
    }

    const result = await pool.query(
      'SELECT id, full_name, email, password_hash FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    const user = result.rows[0];

    // Kullanıcı yoksa da aynı mesaj döner (hesap varlığı sızdırılmaz)
    const valid = user && (await bcrypt.compare(password, user.password_hash));
    if (!valid) {
      return res.status(401).json({ error: 'E-posta veya şifre hatalı.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);

    await pool.query(
      'INSERT INTO sessions (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, token, expiresAt]
    );

    return res.status(200).json({
      message: 'Giriş başarılı.',
      token,
      expires_at: expiresAt,
      user: { id: user.id, full_name: user.full_name, email: user.email }
    });
  } catch (err) {
    console.error('Giriş hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
});

// ──────────────────────────────────────
// GET /api/auth/me — Aktif oturum ve kullanıcı bilgilerini doğrula
// ──────────────────────────────────────
router.get('/me', authMiddleware, async (req, res) => {
  try {
    return res.status(200).json({
      authenticated: true,
      user: req.user
    });
  } catch (err) {
    console.error('Kullanıcı bilgisi alma hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
});

// ──────────────────────────────────────
// POST /api/auth/logout — Oturumu sonlandır ve veritabanından sil
// ──────────────────────────────────────
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    if (req.token) {
      await pool.query('DELETE FROM sessions WHERE token = $1', [req.token]);
    }
    return res.status(200).json({ message: 'Oturum başarıyla kapatıldı.' });
  } catch (err) {
    console.error('Çıkış yapma hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
});

// ──────────────────────────────────────
// POST /api/auth/forgot-password — Şifre sıfırlama kodu isteği (Hafta 4)
// Mailpit üzerinden .edu.tr adresine sıfırlama kodu gönderir
// ──────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email) {
      return res.status(400).json({ error: 'Lütfen kayıtlı üniversite e-postanızı girin.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!EDU_TR.test(cleanEmail)) {
      return res.status(400).json({ error: 'Yalnızca .edu.tr uzantılı e-posta adresleri kabul edilir.' });
    }

    const userResult = await pool.query('SELECT id, full_name, email FROM users WHERE email = $1', [cleanEmail]);
    if (userResult.rows.length === 0) {
      // Güvenlik gereği kullanıcının kayıtlı olup olmadığı bilgisi açık edilmez (F-10)
      return res.status(200).json({
        message: FORGOT_PASSWORD_GENERIC_MESSAGE
      });
    }

    const user = userResult.rows[0];

    // 6 haneli kriptografik olarak güvenli sayısal doğrulama kodu üret (F-04)
    const resetCode = crypto.randomInt(100000, 1000000).toString();
    const resetCodeHash = hashResetCode(resetCode);
    const expiresAt = new Date(Date.now() + RESET_CODE_MINUTES * 60 * 1000); // 15 dakika geçerli

    // Eski talepleri temizle ve yenisini SHA-256 özeti olarak kaydet
    await pool.query('DELETE FROM password_resets WHERE email = $1', [cleanEmail]);
    await pool.query(
      'INSERT INTO password_resets (email, token, expires_at) VALUES ($1, $2, $3)',
      [cleanEmail, resetCodeHash, expiresAt]
    );

    // Mailpit SMTP üzerinden e-posta gönder
    const safeFullName = escapeHtml(user.full_name);
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@campusshare.edu.tr',
        to: cleanEmail,
        subject: '🎓 CampusShare — Şifre Sıfırlama Kodunuz',
        text: `Merhaba ${user.full_name},\n\nCampusShare hesabınız için şifre sıfırlama talebinde bulundunuz.\n\nDoğrulama Kodunuz: ${resetCode}\n\nBu kod ${RESET_CODE_MINUTES} dakika süreyle geçerlidir. Eğer bu talebi siz yapmadıysanız lütfen dikkate almayınız.`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <h2 style="color: #4f46e5; margin-top: 0;">🎓 CampusShare Şifre Sıfırlama</h2>
            <p>Merhaba <strong>${safeFullName}</strong>,</p>
            <p>CampusShare hesabınız için şifre sıfırlama talebinde bulundunuz. Aşağıdaki doğrulama kodunu kullanarak yeni şifrenizi belirleyebilirsiniz:</p>
            <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #4f46e5;">${resetCode}</span>
            </div>
            <p style="color: #6b7280; font-size: 13px;">Bu kod ${RESET_CODE_MINUTES} dakika süreyle geçerlidir. Eğer bu talebi siz oluşturmadıysanız, hesabınız güvendedir ve bu e-postayı yok sayabilirsiniz.</p>
          </div>
        `
      });
    } catch (mailErr) {
      console.error('Mailpit e-posta gönderme hatası:', mailErr);
      // Mailpit ulaşılamasa bile kod veritabanına yazıldı
    }

    // Kayıtlı ve kayıtsız e-postalar için birebir aynı yanıt döndürülür (F-10)
    return res.status(200).json({
      message: FORGOT_PASSWORD_GENERIC_MESSAGE
    });
  } catch (err) {
    console.error('Şifremi unuttum hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
});

// ──────────────────────────────────────
// POST /api/auth/reset-password — Yeni şifre belirleme (Hafta 4)
// ──────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { email, code, new_password } = req.body || {};

    if (!email || !code || !new_password) {
      return res.status(400).json({ error: 'E-posta, doğrulama kodu ve yeni şifre zorunludur.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (new_password.length < 8) {
      return res.status(400).json({ error: 'Yeni şifre en az 8 karakter olmalıdır.' });
    }

    // Kodun SHA-256 özetini hesapla, geçerliliğini ve süresini kontrol et (F-04)
    const codeHash = hashResetCode(code);
    const resetResult = await pool.query(
      'SELECT id, expires_at FROM password_resets WHERE email = $1 AND token = $2 AND expires_at > NOW()',
      [cleanEmail, codeHash]
    );

    if (resetResult.rows.length === 0) {
      return res.status(400).json({ error: 'Doğrulama kodu geçersiz veya süresi dolmuş.' });
    }

    // Yeni şifreyi bcrypt ile hash'le (10 rounds)
    const newHash = await bcrypt.hash(new_password, BCRYPT_ROUNDS);

    // Kullanıcının şifresini güncelle
    await pool.query('UPDATE users SET password_hash = $1 WHERE email = $2', [newHash, cleanEmail]);

    // Kullanılan kodu ve açık oturumları temizle (güvenlik)
    await pool.query('DELETE FROM password_resets WHERE email = $1', [cleanEmail]);
    await pool.query('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = $1)', [cleanEmail]);

    return res.status(200).json({
      message: 'Şifreniz başarıyla güncellendi! Yeni şifrenizle giriş yapabilirsiniz.'
    });
  } catch (err) {
    console.error('Şifre sıfırlama hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası.' });
  }
});

module.exports = router;

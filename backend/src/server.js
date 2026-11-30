const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Nginx ve ters proxy arkasında doğru istemci IP'sini almak için
app.set('trust proxy', 1);

// Middleware
app.use(cors());

// Cihazdan yüklenen Base64 görseller için gövde boyutu sınırı artırıldı (Hafta 3)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ──────────────────────────────────────
// Rate Limiting (Aşırı İstek Koruması - Hafta 4)
// ──────────────────────────────────────
const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');

// Genel API istek sınırlaması
app.use('/api/', apiLimiter);

// Kimlik doğrulama ve mesajlaşma gibi hassas rotalar için sıkı sınırlama (Brute-force & Spam koruması)
app.use('/api/auth/', authLimiter);
app.use('/api/messages', authLimiter);

// ──────────────────────────────────────
// Sağlık kontrolü endpoint'i
// ──────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'CampusShare API çalışıyor',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// ──────────────────────────────────────
// Route'lar
// ──────────────────────────────────────
const listingsRouter = require('./routes/listings');
const authRouter = require('./routes/auth');
const messagesRouter = require('./routes/messages');

app.use('/api/listings', listingsRouter);
app.use('/api/auth', authRouter);
app.use('/api/messages', messagesRouter);

// ──────────────────────────────────────
// 404 & Hata Yakalama Middleware
// ──────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'İstenen API rotası bulunamadı.' });
});

app.use((err, req, res, next) => {
  console.error('Beklenmeyen sunucu hatası:', err);
  res.status(500).json({ error: 'Beklenmeyen bir sunucu hatası meydana geldi.' });
});

// ──────────────────────────────────────
// Sunucuyu başlat
// ──────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 CampusShare API http://0.0.0.0:${PORT} adresinde çalışıyor`);
  console.log(`❤️  Sağlık kontrolü: http://localhost:${PORT}/api/health`);
});

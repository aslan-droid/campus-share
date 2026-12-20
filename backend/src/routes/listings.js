const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Görsel URL protokol doğrulaması (F-03: javascript: vb. şemaları engelle)
const SAFE_IMAGE_URL_REGEX = /^(https?:\/\/|data:image\/(png|jpeg|jpg|webp);base64,)/i;

// ──────────────────────────────────────
// GET /api/listings — İlanları getir (Kategori filtresi ve Sayfalama - Hafta 4)
// Parametreler: ?category=..., ?page=1, ?limit=10, ?paginate=true
// ──────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { category, paginate } = req.query;
    let { page, limit } = req.query;

    // Sayfalama parametreleri validasyonu
    const isPaginationRequested = page !== undefined || limit !== undefined;
    page = page !== undefined ? parseInt(page, 10) : 1;
    limit = limit !== undefined ? parseInt(limit, 10) : 10;

    if (isNaN(page) || page < 1) {
      return res.status(400).json({ error: 'Geçersiz "page" parametresi. Sayfa numarası 1 veya daha büyük olmalıdır.' });
    }

    if (isNaN(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ error: 'Geçersiz "limit" parametresi. Sayfa boyutu 1 ile 100 arasında olmalıdır.' });
    }

    // Filtreleme koşulları
    let whereClause = '';
    const filterParams = [];

    if (category && category !== 'Tümü') {
      whereClause = ' WHERE l.category = $1';
      filterParams.push(category);
    }

    // Toplam kayıt sayısını hesapla
    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM listings l
      JOIN users u ON u.id = l.user_id
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, filterParams);
    const total = countResult.rows[0].total;
    const totalPages = Math.ceil(total / limit) || 1;

    // Sayfalanmış veya tam liste sorgusu
    let query = `
      SELECT l.*, u.full_name AS seller_name
      FROM listings l
      JOIN users u ON u.id = l.user_id
      ${whereClause}
      ORDER BY l.created_at DESC
    `;

    const queryParams = [...filterParams];

    // Eğer sayfalama talep edilmişse veya ?paginate=true ise LIMIT ve OFFSET uygula
    if (isPaginationRequested || paginate === 'true') {
      const offset = (page - 1) * limit;
      queryParams.push(limit);
      queryParams.push(offset);
      query += ` LIMIT $${queryParams.length - 1} OFFSET $${queryParams.length}`;
    }

    const result = await pool.query(query, queryParams);

    // Sayfalama meta verilerini HTTP Response Header'larına ekle
    res.setHeader('X-Total-Count', total);
    res.setHeader('X-Page', page);
    res.setHeader('X-Limit', limit);
    res.setHeader('X-Total-Pages', totalPages);
    res.setHeader('Access-Control-Expose-Headers', 'X-Total-Count, X-Page, X-Limit, X-Total-Pages');

    // Eğer istemci ?paginate=true formatı istediyse nesne döner, aksi halde geriye uyumlu dizi döner
    if (paginate === 'true') {
      return res.status(200).json({
        data: result.rows,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      });
    }

    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('İlanları getirme hatası:', err);
    return res.status(500).json({ error: 'İlanlar getirilirken sunucu hatası oluştu.' });
  }
});

// ──────────────────────────────────────
// GET /api/listings/user/:userId — Kullanıcının kendi ilanlarını listele (Hafta 3 - Profil)
// Not: :id rotasıyla çakışmaması için /:id rotasından önce tanımlanmalıdır.
// ──────────────────────────────────────
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || isNaN(userId)) {
      return res.status(400).json({ error: 'Geçersiz kullanıcı ID parametresi.' });
    }

    const query = `
      SELECT l.*, u.full_name AS seller_name
      FROM listings l
      JOIN users u ON u.id = l.user_id
      WHERE l.user_id = $1
      ORDER BY l.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('Kullanıcı ilanlarını getirme hatası:', err);
    return res.status(500).json({ error: 'Kullanıcı ilanları alınırken sunucu hatası.' });
  }
});

// ──────────────────────────────────────
// GET /api/listings/:id — Tek ilan getir
// ──────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Geçersiz ilan ID parametresi.' });
    }

    const result = await pool.query(
      `SELECT l.*, u.full_name AS seller_name
       FROM listings l
       JOIN users u ON u.id = l.user_id
       WHERE l.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'İlan bulunamadı.' });
    }

    return res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error('İlan getirme hatası:', err);
    return res.status(500).json({ error: 'İlan detayı alınırken sunucu hatası oluştu.' });
  }
});

// ──────────────────────────────────────
// POST /api/listings — Yeni ilan ekle (Kimlik doğrulama zorunlu - F-01)
// Cihazdan yüklenen görsel (Base64 data URL) veya URL desteği (Hafta 3)
// ──────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, price, category, image_url, image } = req.body || {};
    const userId = req.user.id;

    // Görsel değeri: image_url veya image alanından gelebilir (Base64 veya URL)
    const rawImage = image_url || image || null;
    const finalImage = typeof rawImage === 'string' ? rawImage.trim() || null : null;

    // Zorunlu alan kontrolü
    if (!title || !String(title).trim() || price === undefined || !category) {
      return res.status(400).json({
        error: 'title, price ve category alanları zorunludur.'
      });
    }

    // Görsel protokol doğrulaması (F-03)
    if (finalImage && !SAFE_IMAGE_URL_REGEX.test(finalImage)) {
      return res.status(400).json({
        error: 'Geçersiz görsel adresi. Yalnızca http(s):// veya PNG/JPEG/WEBP Base64 veri URL\'si kabul edilir.'
      });
    }

    // Kategori doğrulama
    const validCategories = ['Elektronik', 'Kitap', 'Kıyafet', 'Diğer'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        error: `Geçersiz kategori. Geçerli değerler: ${validCategories.join(', ')}`
      });
    }

    // Fiyat doğrulama
    if (isNaN(price) || Number(price) < 0) {
      return res.status(400).json({ error: 'Fiyat sıfır veya pozitif bir sayı olmalıdır.' });
    }

    const result = await pool.query(
      `INSERT INTO listings (user_id, title, description, price, category, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, String(title).trim(), description ? String(description).trim() : null, price, category, finalImage]
    );

    return res.status(201).json({
      message: 'İlan başarıyla oluşturuldu.',
      listing: result.rows[0]
    });
  } catch (err) {
    console.error('İlan oluşturma hatası:', err);

    // Foreign key hatası — geçersiz user_id
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Geçersiz kullanıcı ID.' });
    }

    return res.status(500).json({ error: 'İlan kaydedilirken sunucu hatası oluştu.' });
  }
});

// ──────────────────────────────────────
// DELETE /api/listings/:id — İlan sil (Kimlik doğrulama & Sahiplik kontrolü - F-01)
// ──────────────────────────────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Geçersiz ilan ID parametresi.' });
    }

    const result = await pool.query(
      'DELETE FROM listings WHERE id = $1 AND user_id = $2 RETURNING id, title',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      const existing = await pool.query('SELECT id FROM listings WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ error: 'Silinecek ilan bulunamadı.' });
      }
      return res.status(403).json({ error: 'Bu ilanı silme yetkiniz yok.' });
    }

    return res.status(200).json({
      message: 'İlan başarıyla silindi.',
      deleted: result.rows[0]
    });
  } catch (err) {
    console.error('İlan silme hatası:', err);
    return res.status(500).json({ error: 'İlan silinirken sunucu hatası oluştu.' });
  }
});

module.exports = router;

# 📝 Haftalık Rapor — Arda (Backend API)

## 📅 Hafta 1 — İskelet ve Temel Tasarımlar

### Yapılan İşler

| Görev | Dosya | Durum |
|-------|-------|-------|
| Express.js sunucu iskeleti kuruldu (port 5000) | `backend/src/server.js` | ✅ Tamamlandı |
| Bağımlılıklar tanımlandı (`express`, `pg`, `cors`, `dotenv`) | `backend/package.json` | ✅ Tamamlandı |
| Node.js Dockerfile yazıldı | `backend/Dockerfile` | ✅ Tamamlandı |
| `GET /api/health` sağlık kontrolü endpoint'i eklendi | `backend/src/server.js` | ✅ Tamamlandı |

### Teknik Notlar

- **Express.js** sunucusu `0.0.0.0:5000` üzerinde dinliyor (Docker uyumluluğu için).
- **CORS** middleware aktif — frontend'den gelen isteklere izin verilir.
- **JSON body parser** aktif — `POST` isteklerinde JSON veri alınabilir.
- **Dockerfile**, `node:20-alpine` base image kullanıyor. `package.json` önce kopyalanarak Docker layer cache'inden faydalanılıyor.
- `GET /api/health` endpoint'i sunucunun çalıştığını doğrulamak için kullanılır.

---

## 📅 Hafta 2 — Backend API Geliştirme ve DB Entegrasyonu

### Yapılan İşler

| Görev | Dosya | Durum |
|-------|-------|-------|
| PostgreSQL bağlantı havuzu oluşturuldu | `backend/src/db.js` | ✅ Tamamlandı |
| `GET /api/listings` — Tüm ilanları getir | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| `POST /api/listings` — Yeni ilan ekle | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| `GET /api/listings/:id` — Tek ilan getir | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| `DELETE /api/listings/:id` — İlan sil | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| Route'lar `server.js`'e bağlandı | `backend/src/server.js` | ✅ Tamamlandı |
| `bcrypt` bağımlılığı eklendi (Ali Caner koordinasyonu) | `backend/package.json` | ✅ Tamamlandı |

### Teknik Notlar

- **`db.js`**: `pg.Pool` kullanılarak bağlantı havuzu oluşturuldu. Docker bridge ağında `DB_HOST=db` ile PostgreSQL'e bağlanılır.
- **Listings CRUD**: Tüm endpoint'lerde `try/catch` ile hata yönetimi yapıldı. Foreign key hatası (`23503`) özel olarak yakalanıyor.
- **Kategori filtresi**: `GET /api/listings?category=Kitap` şeklinde query param ile filtreleme destekleniyor.
- **Kategori doğrulama**: Yalnızca `Elektronik`, `Kitap`, `Kıyafet`, `Diğer` değerleri kabul edilir.
- **Fiyat doğrulama**: Negatif fiyat kabul edilmez.
- **Ali Caner koordinasyonu**: `auth.js`'in kullandığı `bcrypt` paketi `package.json`'a eklendi.
- `db/init.sql` şemasıyla tam uyumlu çalışıyor (`listings` tablosu: `user_id`, `title`, `description`, `price`, `category`, `image_url`).

---

## 📅 Hafta 3 — Entegrasyon, Mesajlaşma ve E-posta

### Yapılan İşler

| Görev | Dosya | Durum |
|-------|-------|-------|
| Mesajlaşma rotaları oluşturuldu | `backend/src/routes/messages.js` | ✅ Tamamlandı |
| `POST /api/messages` — Mesaj kaydetme ve Mailpit e-posta bildirimi | `backend/src/routes/messages.js` | ✅ Tamamlandı |
| `GET /api/messages/:listingId` — İlana ait mesajları listeleme | `backend/src/routes/messages.js` | ✅ Tamamlandı |
| `GET /api/listings/user/:userId` — Kullanıcının kendi ilanlarını getirme | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| Base64 data URL formatında cihazdan görsel yükleme desteği | `backend/src/routes/listings.js` & `server.js` | ✅ Tamamlandı |
| `nodemailer` kütüphanesi ile Mailpit SMTP entegrasyonu (`mailpit:1025`) | `backend/src/routes/messages.js` & `package.json` | ✅ Tamamlandı |
| Mesaj rotası ana sunucuya bağlandı (`/api/messages`) | `backend/src/server.js` | ✅ Tamamlandı |
| JSON gövde sınırı (payload limit) 10MB'a çıkarıldı | `backend/src/server.js` | ✅ Tamamlandı |

### Teknik Notlar

- **Nodemailer & Mailpit Entegrasyonu:**
  - `mailpit:1025` SMTP sunucusu üzerinden e-posta gönderimi sağlandı (`SMTP_HOST=mailpit`, `SMTP_PORT=1025`).
  - Bir ilana mesaj gönderildiğinde satıcının e-posta adresi otomatik olarak çekilip zengin HTML & düz metin e-posta formatında bildirim gönderilir.
  - SMTP bağlantı hatası olsa dahi mesaj veritabanına kaydedilir ve kullanıcıya bilgilendirici yanıt (`email_warning`) döndürülür; sistem kesintiye uğramaz.
- **Kullanıcı Profil İlanları:**
  - `GET /api/listings/user/:userId` endpoint'i eklendi. Çakışmayı önlemek amacıyla rota `:id` parametresinden önce konumlandırıldı.
- **Cihazdan Görsel Yükleme (Base64):**
  - Express gövde limiti (`limit: '10mb'`) artırılarak kullanıcıların cihazlarından seçtiği base64 veri formatındaki görsellerin sorunsuz yüklenmesi sağlandı.

---

## 📅 Hafta 4 — Canlıya Alma Hazırlığı, Güvenlik ve Dokümantasyon

### Yapılan İşler

| Görev | Dosya | Durum |
|-------|-------|-------|
| İlan listelemede sayfalama (`?page=&limit=`) mekanizması | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| Response header'ları (`X-Total-Count`, `X-Page`, `X-Limit`, `X-Total-Pages`) | `backend/src/routes/listings.js` | ✅ Tamamlandı |
| Aşırı istek koruması için Rate Limiting middleware'i geliştirildi | `backend/src/middleware/rateLimiter.js` | ✅ Tamamlandı |
| Genel API ve Hassas Auth/Mesaj rotaları için iki kademeli sınır | `backend/src/server.js` | ✅ Tamamlandı |
| Kapsamlı API Dokümantasyonu hazırlandı | `docs/api.md` | ✅ Tamamlandı |
| Postman / Thunder Client test senaryoları ve cURL kılavuzu | `docs/api.md` & `backend/` | ✅ Tamamlandı |
| Ters proxy uyumluluğu (`trust proxy`) ve 404/500 genel hata yakalayıcı | `backend/src/server.js` | ✅ Tamamlandı |

### Teknik Notlar

- **Sayfalama (Pagination) Mimarisi:**
  - `GET /api/listings?page=1&limit=10&category=Kitap` şeklinde sayfa ve sayfa boyutu parametreleri eklendi.
  - SQL düzeyinde `COUNT(*)` ile toplam kayıt sayısı dinamik hesaplanıp `LIMIT` ve `OFFSET` ile optimize edildi.
  - Frontend ile tam geriye dönük uyum için varsayılan olarak dizi dönerken, sayfalama meta bilgileri HTTP başlıklarında (`X-Total-Count`, `X-Page`, `X-Limit`, `X-Total-Pages`) sunuldu.
  - Detaylı nesne yapısı isteyen istemciler için `?paginate=true` parametresiyle `{ data, pagination }` formatı sağlandı.
- **Rate Limiter (Aşırı İstek Koruması):**
  - Kütüphane bağımlılığı olmaksızın çalışabilen dahili kayan pencere (sliding-window) algoritmasıyla hem `express-rate-limit` hem de fallback in-memory bellek koruması yazıldı.
  - Genel API için 15 dakikada 200 istek, şifre denemesi (brute-force) veya mesaj spam'i içeren hassas rotalar için 15 dakikada 20 istek sınırı konuldu.
  - Aşım durumunda `HTTP 429 Too Many Requests` ve `Retry-After` başlığı döndürülür.
- **API Dokümantasyonu (`docs/api.md`):**
  - Tüm servisleri (Health, Auth, Listings, Messages) kapsayan cURL ve JSON payload örnekleri, durum kodları ve parametre tabloları içeren standart bir dokümantasyon oluşturuldu.

---

## 🏆 CampusShare Backend Geliştirme Süreci Kapanış Özeti

4 haftalık geliştirme maratonunda:
1. **Mimari:** Docker bridge ağında çalışan, Nginx ve PostgreSQL ile entegre Express REST API tamamlandı.
2. **Güvenlik:** `.edu.tr` e-posta doğrulaması, bcrypt hashleme, oturum token yönetimi ve rate limiting katmanları hayata geçirildi.
3. **Özellikler:** İlan CRUD işlemleri, kategori filtreleri, sayfalama, Base64 görsel depolama, kullanıcı profil ilanları ve Mailpit SMTP mesaj bildirimleri eksiksiz teslim edildi.
4. **Dokümantasyon:** Tüm API uç noktaları `docs/api.md` ve haftalık raporlar eksiksiz şekilde arşivlendi.

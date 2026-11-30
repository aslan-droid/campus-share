# 📚 CampusShare REST API Dokümantasyonu

CampusShare backend servisleri Node.js ve Express.js mimarisiyle geliştirilmiş olup, Docker bridge ağı (`campus-network`) üzerinde çalışmaktadır. Bu belge, tüm API uç noktalarını, parametreleri, kimlik doğrulama mekanizmasını, sayfalama ve güvenlik limitlerini açıklar.

---

## 🌐 Genel Bilgiler

- **Temel URL (Local):** `http://localhost:5000/api`
- **Ters Proxy URL (Nginx):** `http://localhost:3000/api`
- **Konteyner İçi İletişim:** `http://backend:5000/api`
- **İçerik Tipi:** `application/json` (Görseller Base64 Data URL veya HTTP URL olarak kabul edilir, gövde sınırı: 10MB)
- **Kimlik Doğrulama:** Bearer Token (`Authorization: Bearer <token>`)

---

## 🛡️ Güvenlik ve Rate Limiting (Aşırı İstek Koruması)

API'nin kararlılığını sağlamak, brute-force saldırılarını ve mesaj spam'ini engellemek için iki kademeli **Rate Limiter** uygulanmıştır:

| Kapsam | Zaman Penceresi | Maksimum İstek | Açıklama |
|---|---|---|---|
| **Genel API** (`/api/*`) | 15 Dakika | 200 İstek | Normal gezinti ve listelemeler |
| **Hassas Uç Noktalar** (`/api/auth/*`, `/api/messages`) | 15 Dakika | 20 İstek | Giriş, kayıt ve mesaj gönderimleri |

### Rate Limit Yanıt Başlıkları
- `RateLimit-Limit`: İzin verilen maksimum istek sayısı.
- `RateLimit-Remaining`: Kalan istek hakkı.
- `RateLimit-Reset`: Sayacın sıfırlanmasına kalan saniye.
- Aşım durumunda: `HTTP 429 Too Many Requests` ve `Retry-After: <saniye>` başlığı döner.

---

## 📑 Sayfalama (Pagination) Standartları

`GET /api/listings` uç noktasında performans ve veri optimizasyonu için sayfalama mekanizması bulunur:

- **Query Parametreleri:**
  - `page`: Sayfa numarası (Varsayılan: `1`, minimum: `1`)
  - `limit`: Sayfa başına gösterilecek ilan sayısı (Varsayılan: `10`, min: `1`, max: `100`)
  - `category`: Kategori filtresi (`Elektronik`, `Kitap`, `Kıyafet`, `Diğer` veya `Tümü`)
  - `paginate`: `true` verilirse yanıt meta verilerle birlikte JSON nesnesi olarak döner.

### Sayfalama Yanıt Başlıkları
Her liste isteğinde istemciye aşağıdaki HTTP başlıkları sağlanır:
- `X-Total-Count`: Toplam kayıt sayısı
- `X-Page`: Aktif sayfa numarası
- `X-Limit`: Sayfa boyutu
- `X-Total-Pages`: Toplam sayfa adedi

---

## 📋 API Uç Noktaları Özeti

| Metod | Uç Nokta | Auth | Açıklama |
|---|---|:---:|---|
| `GET` | `/api/health` | ❌ | API sağlık ve sürüm kontrolü |
| `POST` | `/api/auth/register` | ❌ | Yeni öğrenci hesabı aç (`.edu.tr`) |
| `POST` | `/api/auth/login` | ❌ | Giriş yap ve oturum token'ı al |
| `GET` | `/api/auth/me` | ✅ | Aktif oturum ve profil bilgisi |
| `POST` | `/api/auth/logout` | ✅ | Oturumu sonlandır |
| `GET` | `/api/listings` | ❌ | İlanları listele (Filtre ve sayfalama destekli) |
| `GET` | `/api/listings/user/:userId` | ❌ | Kullanıcının kendi ilanları (Profil) |
| `GET` | `/api/listings/:id` | ❌ | Tekil ilan detay bilgisi |
| `POST` | `/api/listings` | ❌/✅ | Yeni ilan oluştur (URL veya Base64) |
| `DELETE` | `/api/listings/:id` | ❌/✅ | İlanı sil |
| `POST` | `/api/messages` | ❌/✅ | İlana mesaj gönder & Mailpit e-posta tetikle |
| `GET` | `/api/messages/:listingId` | ❌ | İlana gelen mesajları listele |

---

## 🔍 Detaylı Endpoint Dokümantasyonu

### 1. Sistem ve Sağlık Kontrolü

#### `GET /api/health`
API sunucusunun durumunu ve güncel çalışma zamanını döner.

- **Başarılı Yanıt (`200 OK`):**
```json
{
  "status": "ok",
  "message": "CampusShare API çalışıyor",
  "version": "1.0.0",
  "timestamp": "2026-11-30T16:30:00.000Z"
}
```

---

### 2. Kimlik Doğrulama (Auth)

#### `POST /api/auth/register`
Sadece `.edu.tr` uzantılı e-posta adresleriyle kayıt yapılabilir. Şifre en az 8 karakter olmalıdır (bcrypt ile hashlenir).

- **İstek Gövdesi:**
```json
{
  "full_name": "Arda Yılmaz",
  "email": "arda@ogr.itu.edu.tr",
  "password": "GucluSifre123!"
}
```

- **Başarılı Yanıt (`201 Created`):**
```json
{
  "message": "Kayıt başarılı.",
  "user": {
    "id": 1,
    "full_name": "Arda Yılmaz",
    "email": "arda@ogr.itu.edu.tr",
    "created_at": "2026-11-30T16:30:00.000Z"
  }
}
```

- **Hata Durumları:**
  - `400 Bad Request`: Eksik alan, geçersiz e-posta formatı veya 8 karakterden kısa şifre.
  - `409 Conflict`: E-posta adresi zaten kayıtlıysa.

---

#### `POST /api/auth/login`
E-posta ve şifre ile giriş yapılır. 24 saat geçerli oturum token'ı döner.

- **İstek Gövdesi:**
```json
{
  "email": "arda@ogr.itu.edu.tr",
  "password": "GucluSifre123!"
}
```

- **Başarılı Yanıt (`200 OK`):**
```json
{
  "message": "Giriş başarılı.",
  "token": "4f8a3c...64_karakterlik_hex_token",
  "expires_at": "2026-12-01T16:30:00.000Z",
  "user": {
    "id": 1,
    "full_name": "Arda Yılmaz",
    "email": "arda@ogr.itu.edu.tr"
  }
}
```

- **Hata Durumları:**
  - `401 Unauthorized`: E-posta veya şifre hatalı.

---

#### `GET /api/auth/me`
Aktif oturum token'ı geçerli ise kullanıcı verilerini döner.

- **Başlık:** `Authorization: Bearer <token>`
- **Başarılı Yanıt (`200 OK`):**
```json
{
  "authenticated": true,
  "user": {
    "id": 1,
    "full_name": "Arda Yılmaz",
    "email": "arda@ogr.itu.edu.tr",
    "created_at": "2026-11-30T16:30:00.000Z"
  }
}
```

---

#### `POST /api/auth/logout`
Mevcut oturum token'ını veritabanından siler.

- **Başlık:** `Authorization: Bearer <token>`
- **Başarılı Yanıt (`200 OK`):**
```json
{
  "message": "Oturum başarıyla kapatıldı."
}
```

---

### 3. İlanlar (Listings)

#### `GET /api/listings`
Tüm ilanları listeler. Kategori filtresi ve sayfalama destekler.

- **Query Parametreleri:**
  - `category`: `Elektronik`, `Kitap`, `Kıyafet`, `Diğer`
  - `page`: Sayfa (örn: `1`)
  - `limit`: Boyut (örn: `10`)
  - `paginate`: `true` (opsiyonel detaylı nesne formatı)

- **Başarılı Yanıt (Standart Dizi - `200 OK`):**
*(Geriye dönük frontend uyumu için varsayılan olarak dizi döner, header'larda sayfalama mevcuttur)*
```json
[
  {
    "id": 10,
    "user_id": 1,
    "title": "Veri Yapıları ve Algoritmalar Kitabı",
    "description": "Temiz kullanılmış ders kitabı.",
    "price": "180.00",
    "category": "Kitap",
    "image_url": "https://placehold.co/400x300",
    "created_at": "2026-11-30T16:30:00.000Z",
    "seller_name": "Arda Yılmaz"
  }
]
```

- **Başarılı Yanıt (`?paginate=true` ile - `200 OK`):**
```json
{
  "data": [
    {
      "id": 10,
      "user_id": 1,
      "title": "Veri Yapıları ve Algoritmalar Kitabı",
      "price": "180.00",
      "category": "Kitap",
      "seller_name": "Arda Yılmaz"
    }
  ],
  "pagination": {
    "total": 35,
    "page": 1,
    "limit": 10,
    "totalPages": 4,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

#### `GET /api/listings/user/:userId`
Belirli bir kullanıcının yayınladığı tüm ilanları getirir (Profil sayfası için).

- **Başarılı Yanıt (`200 OK`):** İlan nesnelerinden oluşan dizi.

---

#### `GET /api/listings/:id`
Tek bir ilanın detayını ve satıcı iletişim bilgilerini getirir.

- **Başarılı Yanıt (`200 OK`):**
```json
{
  "id": 10,
  "user_id": 1,
  "title": "MacBook Air M2",
  "description": "Pil sağlığı %96, kutulu faturalı.",
  "price": "28500.00",
  "category": "Elektronik",
  "image_url": "data:image/jpeg;base64,...",
  "created_at": "2026-11-30T16:30:00.000Z",
  "seller_name": "Arda Yılmaz",
  "seller_email": "arda@ogr.itu.edu.tr"
}
```

- **Hata Durumları:**
  - `404 Not Found`: İlan mevcut değilse.

---

#### `POST /api/listings`
Yeni bir ilan yayınlar. Görsel URL veya Base64 veri URL'si kabul edilir.

- **İstek Gövdesi:**
```json
{
  "user_id": 1,
  "title": "Mühendislik Hesap Makinesi",
  "description": "Casio fx-991EX sorunsuz.",
  "price": 650,
  "category": "Elektronik",
  "image_url": "data:image/png;base64,iVBORw0KGgoAAA..."
}
```

- **Başarılı Yanıt (`201 Created`):**
```json
{
  "message": "İlan başarıyla oluşturuldu.",
  "listing": {
    "id": 11,
    "user_id": 1,
    "title": "Mühendislik Hesap Makinesi",
    "price": "650.00",
    "category": "Elektronik"
  }
}
```

---

#### `DELETE /api/listings/:id`
İlanı veritabanından siler (bağlı mesajlar `CASCADE` ile otomatik silinir).

- **Başarılı Yanıt (`200 OK`):**
```json
{
  "message": "İlan başarıyla silindi.",
  "deleted": {
    "id": 11,
    "title": "Mühendislik Hesap Makinesi"
  }
}
```

---

### 4. Mesajlaşma ve E-posta Bildirimi (Messages)

#### `POST /api/messages`
İlan sahibine mesaj iletir. Mesaj veritabanına kaydedilir ve Mailpit SMTP (`mailpit:1025`) üzerinden satıcıya e-posta bildirimi gönderilir.

- **İstek Gövdesi:**
```json
{
  "listing_id": 10,
  "sender_name": "Ali Caner",
  "sender_email": "alicaner@ogr.itu.edu.tr",
  "body": "Merhaba, ürün hala satılık mı? Yarın kampüste elden teslim alabilir miyim?"
}
```

- **Başarılı Yanıt (`201 Created`):**
```json
{
  "message": "Mesajınız başarıyla kaydedildi.",
  "data": {
    "id": 5,
    "listing_id": 10,
    "sender_name": "Ali Caner",
    "sender_email": "alicaner@ogr.itu.edu.tr",
    "body": "Merhaba, ürün hala satılık mı?...",
    "created_at": "2026-11-30T16:30:00.000Z"
  },
  "email_sent": true
}
```

---

#### `GET /api/messages/:listingId`
Belirli bir ilana gelen tüm mesajları listeler.

- **Başarılı Yanıt (`200 OK`):**
```json
[
  {
    "id": 5,
    "listing_id": 10,
    "sender_name": "Ali Caner",
    "sender_email": "alicaner@ogr.itu.edu.tr",
    "body": "Merhaba, ürün hala satılık mı?",
    "created_at": "2026-11-30T16:30:00.000Z"
  }
]
```

---

## ⚡ Postman & Thunder Client Hızlı Test Kılavuzu

Hızlı içe aktarma için ortam değişkenleri ve koleksiyon şablonu:

### Ortam Değişkenleri
- `baseUrl`: `http://localhost:5000/api`
- `authToken`: `<Giriş sonrası dönen token>`

### cURL Test Örnekleri

```bash
# 1. Sağlık Kontrolü
curl -X GET http://localhost:5000/api/health

# 2. Sayfalanmış İlan Çekme (1. Sayfa, 5 Kayıt)
curl -i -X GET "http://localhost:5000/api/listings?page=1&limit=5&category=Kitap"

# 3. İlan Ekleme
curl -X POST http://localhost:5000/api/listings \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "title": "Çizim Masası", "price": 450, "category": "Diğer"}'

# 4. Mesaj Gönderme (Mailpit'te http://localhost:8025 kontrol edilir)
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"listing_id": 1, "sender_name": "Test Kullanıcı", "sender_email": "test@ogr.edu.tr", "body": "İlan güncel mi?"}'
```

---

## 🚦 HTTP Durum Kodları

| Kod | Anlamı | Kullanım Yeri |
|---|---|---|
| `200 OK` | İstek Başarılı | Veri listeleme, güncelleme, tekil getirme |
| `201 Created` | Kaynak Oluşturuldu | Kayıt, ilan ekleme, mesaj gönderme |
| `400 Bad Request` | Geçersiz İstek | Eksik zorunlu alanlar, format hataları |
| `401 Unauthorized` | Yetkisiz Erişim | Geçersiz oturum tokenı, hatalı şifre |
| `404 Not Found` | Bulunamadı | İlan veya kullanıcı ID eşleşmediğinde |
| `409 Conflict` | Çakışma | Aynı e-posta ile mükerrer kayıt denemesi |
| `429 Too Many Requests` | İstek Sınırı Aşıldı | Rate limiter devreye girdiğinde |
| `500 Internal Error` | Sunucu Hatası | Veritabanı veya beklenmeyen sistem hatası |

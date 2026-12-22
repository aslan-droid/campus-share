# 📋 Haftalık Rapor — Ali Caner

> Bu dosya her hafta Cuma günü güncellenir.

---

## 📅 Hafta 1 — 2026-10-23

### ✅ Bu Hafta Yapılanlar
- `db/init.sql` oluşturuldu: `users`, `listings`, `messages` tabloları
  - `users.email` için `UNIQUE` ve `.edu.tr` zorunluluğu (`CHECK`)
  - `listings.category` yalnızca Elektronik / Kitap / Kıyafet / Diğer
  - Yabancı anahtarlar ve `ON DELETE` kuralları tanımlandı
- `frontend/public/index.html` oluşturuldu: Tailwind CSS CDN ile giriş/kayıt arayüzü
  - Giriş ve kayıt sekmeleri
  - İstemci tarafında `.edu.tr`, şifre uzunluğu ve şifre eşleşme doğrulaması

### 🔄 Devam Eden Çalışmalar
- Formların backend'e bağlanması (Hafta 2)

### 🚧 Karşılaşılan Engeller
-

### 🎯 Gelecek Hafta Hedefleri
- `backend/src/routes/auth.js` ile kayıt/giriş endpoint'leri
- `db/init.sql` içine `sessions` / `tokens` tablosu
- `bcrypt` bağımlılığı için Arda ile koordinasyon

### 💬 Notlar
- Şema `docker-compose.yml` içindeki `campus_db` veritabanı ile uyumludur.

---

## 📅 Hafta 2 — 2026-11-01

### ✅ Bu Hafta Yapılanlar
- `backend/src/routes/auth.js` oluşturuldu
  - `POST /api/auth/register`: `.edu.tr` kontrolü, şifre uzunluğu, e-posta tekrar kontrolü (409), `bcrypt` ile hashleme
  - `POST /api/auth/login`: şifre doğrulama, başarılıysa rastgele oturum token'ı üretip `sessions` tablosuna kaydeder (24 saat geçerli)
  - Tüm sorgular parametreli (`$1`, `$2`), SQL injection'a karşı korumalı
  - try/catch ve uygun HTTP kodları (400, 401, 409, 500)
- `db/init.sql` güncellendi: `sessions` tablosu ve `user_id` index'i eklendi

### 🔄 Devam Eden Çalışmalar
- Uçtan uca test: Docker ve Node.js bu makinede kurulu olmadığı için henüz yapılamadı

### 🚧 Karşılaşılan Engeller
- `backend/src/db.js` henüz yok (Arda'nın görevi); `auth.js` ona bağlı
- Bilgisayarda sanallaştırma kapalı olduğu için Docker kurulumu bekliyor
- Node.js kurulu olmadığından kod sözdizimi kontrolü yapılamadı

### 🎯 Gelecek Hafta Hedefleri
- `backend/src/middleware/auth.js` (JWT doğrulama middleware'i)
- `messages` tablosu güncellemesi ve `index.html`'in token ile entegrasyonu

### 💬 Notlar
- Arda'dan istenenler: `package.json`'a `bcrypt` eklenmesi ve `server.js`'e `app.use('/api/auth', require('./routes/auth'))` satırının eklenmesi
- Token şimdilik `crypto.randomBytes` ile üretiliyor, 3. haftada JWT'ye geçilecek

---

## 📅 Hafta 3 — 2026-11-09

### ✅ Bu Hafta Yapılanlar
- `backend/src/middleware/auth.js` oluşturuldu
  - `Authorization: Bearer <token>` başlığı ayrıştırılarak veritabanındaki `sessions` tablosundan doğrulama yapıldı
  - Süresi dolmuş oturumlar otomatik olarak tespit edilip `401 Unauthorized` ile reddedildi ve temizlendi
  - Doğrulanan kullanıcı nesnesi `req.user` olarak sonraki middleware/endpoint'lere aktarıldı
- `backend/src/routes/auth.js` güncellendi
  - `GET /api/auth/me`: Auth middleware ile korunan, aktif kullanıcı ve oturum doğrulama endpoint'i eklendi
  - `POST /api/auth/logout`: Auth middleware ile korunan, aktif oturumu veritabanından güvenli silme endpoint'i eklendi
- `frontend/public/profil.html` oluşturuldu (Tailwind CSS CDN)
  - Kullanıcı kimlik kartı (Ad Soyad, üniversite e-postası, hesap ID'si, aktiflik durumu)
  - Yayındaki İlanlarım alanı: Kullanıcının ilanları dinamik olarak listelendi
  - İlan silme butonu: `DELETE /api/listings/:id` ile entegre edildi ve onaylı silme sağlandı
  - Güvenli çıkış yap butonu: `localStorage` temizliği ve sunucu oturumu sonlandırma ile entegre edildi
  - Oturum süresi dolunca otomatik `index.html` yönlendirmesi sağlandı
- `frontend/public/index.html` güncellendi
  - Halihazırda geçerli bir oturumu olan kullanıcıların doğrudan `ilanlar.html`'e yönlendirilmesi kontrolü eklendi
- `db/init.sql` güncellendi
  - `idx_listings_user_id` ve `idx_messages_listing_id` performans indeksleri eklendi

### 🔄 Devam Eden Çalışmalar
- 4. hafta hazırlıkları: Güvenlik gözden geçirmesi, seed data ve uçtan uca testler

### 🚧 Karşılaşılan Engeller
- Yok

### 🎯 Gelecek Hafta Hedefleri
- `db/init.sql` son gözden geçirme: index'ler, kısıtlamalar, seed data ekleme
- Kayıt akışını uçtan uca test etme
- Şifre sıfırlama akışı için "Şifremi Unuttum" bağlantısı ekleme (Mailpit üzerinden)
- Güvenlik denetimi ve son kontroller

### 💬 Notlar
- Arda'nın `GET /api/listings/user/:userId` endpoint'i beklenirken `profil.html` geriye dönük uyumlu olacak şekilde hem yeni endpoint'i hem de fallback olarak `/api/listings` filtrelemesini destekleyecek şekilde kodlandı.

---

## 📅 Hafta 4 — 2026-11-30 (Final ve Teslim)

### ✅ Bu Hafta Yapılanlar
- `db/init.sql` son gözden geçirme & Seed Data:
  - Şifre sıfırlama talepleri için `password_resets` tablosu eklendi
  - İndeksler ve kısıtlamalar kontrol edildi (`idx_password_resets_token`, `idx_password_resets_email`)
  - Demo ve sunum için 4 gerçekçi öğrenci kullanıcısı (`alicaner@itu.edu.tr`, `zeynep.demir@boun.edu.tr`, `mehmet.kaya@metu.edu.tr`, `elif.sahin@hacettepe.edu.tr`) eklendi
  - Tüm demo kullanıcıları için `campus123` şifresine ait bcrypt hash'i entegre edildi
  - 4 farklı kategoride (Kitap, Elektronik, Kıyafet, Diğer) 6 adet örnek ilan ve test mesajları eklendi (`ON CONFLICT DO NOTHING` ile güvenli hale getirildi)
- `backend/src/routes/auth.js` güncellemesi:
  - `POST /api/auth/forgot-password`: Mailpit SMTP (`mailpit:1025`) entegrasyonu ile 6 haneli doğrulama kodu üreten ve e-posta gönderen endpoint yazıldı
  - `POST /api/auth/reset-password`: Doğrulama kodunu ve süresini doğrulayıp şifreyi bcrypt ile güncelleyen, eski oturumları kapatan endpoint eklendi
- `frontend/public/index.html` güncellemesi:
  - Giriş formuna "Şifremi Unuttum?" bağlantısı eklendi
  - İki adımlı doğrulama (kod isteme ve yeni şifre belirleme) arayüzü kuruldu
  - Hızlı demo ve sunum girişi için seed data bilgi kartı eklendi
- Güvenlik ve Kod Denetimi:
  - SQL injection koruması: Tüm auth ve session sorguları parametreli (`$1`, `$2`) yapıldı
  - Şifreleme güvenliği: `bcrypt` maliyet faktörü 10 rounds olarak doğrulandı
  - Oturum güvenliği: `crypto.randomBytes(32)` ile üretilen yüksek entropili 24 saatlik token'lar ve süresi dolunca otomatik silme/çıkış mekanizması doğrulandı
  - `.edu.tr` regex doğrulaması hem istemci hem de veritabanı kısıtlaması (`CHECK`) seviyesinde çift katmanlı olarak korundu

### 🔄 Devam Eden Çalışmalar
- Proje 4 haftalık geliştirme döngüsü başarıyla tamamlandı; sunum ve canlı demo aşamasına geçildi.

### 🚧 Karşılaşılan Engeller
- Yok

### 🎯 Gelecek Hafta Hedefleri
- Proje teslimi ve ekip sunumunun gerçekleştirilmesi.

### 💬 Notlar
- Arda'nın 4. hafta geliştirmeleri (sayfalama, rate limiting ve `docs/api.md`) ile tam uyumlu çalışmaktadır. Demo sırasında tüm servisler (frontend, backend, db, mailpit, adminer) docker bridge ağı üzerinden izole ve eksiksiz çalışmaktadır.

---

## 📅 Hafta 5 — 2026-12-22 (Güvenlik İyileştirmeleri & Modern Arayüz Güncellemesi)

### ✅ Bu Hafta Yapılanlar
- **Güvenlik Açıkları Kapatıldı (`docs/guvenlik-raporu.md` referansıyla):**
  - **F-03 (`frontend/public/profil.html`):** İlan kartlarında `escapeHtml()` ve `getSafeImageUrl()` (`http(s)://` veya güvenli base64 görsel doğrulaması) uygulanarak Stored XSS açığı kapatıldı; silme butonu inline `onclick` yerine `addEventListener` ile güvenli bağlandı.
  - **F-04 (`backend/src/routes/auth.js`):** 6 haneli şifre sıfırlama kodu `Math.random()` yerine kriptografik `crypto.randomInt(100000, 1000000)` ile üretildi, veritabanında SHA-256 hash olarak saklandı, geçerlilik süresi 15 dakikaya düşürüldü ve sıfırlama e-postası HTML şablonunda `escapeHtml()` uygulandı.
  - **F-10 (`backend/src/routes/auth.js`):** `POST /api/auth/forgot-password` yanıtı kayıtlı ve kayıtsız e-posta adresleri için birebir aynı genel mesajı döndürecek şekilde sertleştirilerek kullanıcı enumerasyonu giderildi.
- **Modern Arayüz & Tasarım Güncellemesi (`animations.css` ve 4 ön yüz sayfası):**
  - `frontend/public/animations.css`: `Plus Jakarta Sans` tipografi katmanı, cam efektli (glassmorphic) navbar (`.nav-glass`), nokta dokulu modern hero yüzeyi (`.hero-modern`), cam efektli auth kartı ve yüzen arka plan küreleri (`.auth-glass-card`, `.auth-orb`), kart görsellerinde yumuşak hover zoom, buton mikro-etkileşimleri (`.btn-modern`) ve özel kaydırma çubuğu eklendi; `prefers-reduced-motion` desteği korundu.
  - `frontend/public/index.html`: Modern cam efektli giriş/kayıt/şifre sıfırlama kartı, rozetler ve sunum/demo kolaylığı için tek tıkla demo doldurma düğmesi eklendi.
  - `frontend/public/ilanlar.html`, `detay.html`, `profil.html`: Tutarlı cam efektli sticky navbar, modern hero başlıkları ve yüzey kartları (`.surface-card`) ile tüm sayfalar görsel bütünlüğe kavuşturuldu.

### 🔄 Devam Eden Çalışmalar
- Yok — tüm güvenlik bulguları ve modern arayüz güncellemeleri teslime hazır.

### 🚧 Karşılaşılan Engeller
- Yok.

---

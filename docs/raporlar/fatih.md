# 📋 Haftalık Rapor — Fatih

> Bu dosya her hafta Cuma günü güncellenir.

---

## 📅 Hafta 1: 2026-10-23

### ✅ Bu Hafta Yapılanlar
- `frontend/public/detay.html` oluşturuldu (Tailwind CSS CDN ile)
- İlan detay kartı tasarlandı (başlık, açıklama, fiyat, kategori, satıcı, tarih, görsel)
- İlan ekleme formu eklendi: başlık, açıklama, fiyat, kategori, görsel URL alanları
- Satıcıya mesaj kutusu eklendi: isim, e-posta, mesaj alanları
- Her iki form için istemci taraflı doğrulama (boş alan, negatif fiyat, e-posta format kontrolü)
- Başarılı/hatalı gönderim sonrası toast bildirimi eklendi

### 💬 Notlar
- Tailwind CSS CDN kullanıldı, harici bağımlılık yok
- `ilanlar.html`, `index.html` ve diğer yasak dosyalara dokunulmadı

---

## 📅 Hafta 2: 2026-11-03

### ✅ Bu Hafta Yapılanlar
- İlan ekleme formu `POST /api/listings`'e `fetch()` ile bağlandı
- Mesaj formu `POST /api/messages`'e hazırlandı (Arda ile koordineli)
- Oturum kontrolü eklendi: giriş yapılmamışsa formlar gizleniyor
- Kullanıcı bilgileri `localStorage`'dan mesaj formuna otomatik dolduruluyor
- Loading durumu ve gerçek API hata mesajları eklendi
- Çıkış butonu eklendi

### 💬 Notlar
- `localStorage` yapısı index.html ile tam uyumlu: `token` ve `user` anahtarları
- `/api/messages` listing_id bağlantısı Hafta 3'e bırakıldı

---

## 📅 Hafta 3: 2026-11-12

### ✅ Bu Hafta Yapılanlar
- **İlan detayı dinamik hale getirildi (Hafta 3 ana görevi) ✅**
  - `URLSearchParams` ile URL'deki `?id=` parametresi okunuyor
  - `GET /api/listings/:id` çağrılarak ilan detayı API'den çekiliyor
  - Başlık, açıklama, fiyat, kategori, satıcı adı, tarih ve görsel sayfaya dinamik yazılıyor
  - Yüklenme sırasında spinner gösteriliyor
  - İlan bulunamazsa (404 veya ID yok) kullanıcı dostu hata ekranı gösteriliyor
  - Sayfa başlığı (`<title>`) ilan adıyla güncelleniyor

- **Mesaj formu `listing_id` ile tam olarak bağlandı ✅**
  - `listing_id` artık URL'deki `?id=` parametresinden otomatik okunuyor
  - `POST /api/messages`'e `listing_id`, `sender_name`, `sender_email`, `body` gönderiliyor
  - Arda'nın `messages.js`'i e-posta gönderimi yapıyor; `email_sent` alanına göre kullanıcıya bilgi veriliyor
  - `listing_id` yoksa (doğrudan URL'den girilmişse) uyarı mesajı gösteriliyor

- Giriş yapılmamışsa mesaj kutusu gizleniyor, uyarı gösteriliyor ✅
- Cihazdan fotoğraf yükleme (Drag & Drop + Base64 önizleme) desteği eklendi

### 💬 Notlar
- Arda'nın `GET /api/listings/:id` endpoint'i `id, title, description, price, category, image_url, seller_name, seller_email, created_at` döndürüyor; tam uyumlu kullanıldı
- Arda'nın `POST /api/messages` endpoint'i `email_sent` alanı döndürüyor; kullanıcıya e-posta bildirimi hakkında bilgi veriliyor
- Yasak dosyalara (`ilanlar.html`, `index.html`, `backend/`, `db/`) dokunulmadı

---

## 📅 Hafta 4: 2026-12-01

### ✅ Bu Hafta Yapılanlar
- **`frontend/public/detay.html` son tasarım cilalaması ve mobil uyumluluk tamamlandı ✅**
  - Navbar `ilanlar.html` ve `profil.html` ile uyumlu hale getirildi (`+ İlan Ekle`, `👤 Profilim`, `Çıkış Yap`), mobilde taşma yapmayacak şekilde `flex-wrap` düzeni uygulandı
  - İlan detay kartı, form padding'leri, görsel önizleme kutusu ve gönder butonları mobil ekranlara uyarlandı (`w-full sm:w-auto`, `break-words`, `truncate`)
  - URL'de `?id=` olmadığında (`detay.html#ilan-ekle` ile gelindiğinde) gereksiz "İlan Bulunamadı" hatası yerine temiz "Yeni İlan Ekle" görünümü açılması sağlandı

- **Başarılı / hatalı durum geri bildirimleri gözden geçirildi ve güçlendirildi ✅**
  - İlan eklendikten sonra hem toast hem de **"Eklenen İlanın Detayını Gör → (`detay.html?id=...`)"** aksiyon kutusu eklendi (demo akışı kolaylaştırıldı)
  - Mesaj gönderildikten sonra `email_sent` durumuna göre **Mailpit (`http://localhost:8025`)** doğrulama bağlantısı ve `email_warning` desteği eklendi
  - Görsel URL format kontrolü, alanlara yazıldıkça hata mesajının otomatik temizlenmesi, görsel boyut/tip kontrolü (PNG/JPG/WEBP, max 5MB) doğrulandı
  - Güvenli JSON yanıt ayrıştırma ve `401` (süresi dolmuş oturum), `413` (büyük dosya), `429` (rate limit) ile ağ hataları için anlaşılır kullanıcı mesajları eklendi
  - Nginx (`:3000/api`) ve doğrudan backend (`:5000/api`) ortamlarının ikisiyle de çalışacak dinamik `API_BASE` yapısı kuruldu

### 🔄 Devam Eden Çalışmalar
- Docker üzerinde uçtan uca demo senaryosu ve Mailpit e-posta doğrulaması

### 🚧 Karşılaşılan Engeller
- Yok

### 🎯 Sunum / Demo Akışı
1. `index.html` üzerinden demo hesabı (`alicaner@itu.edu.tr` / `campus123`) ile giriş yap
2. `+ İlan Ekle` (`detay.html#ilan-ekle`) ile yeni ilan oluştur
3. Çıkan **"Eklenen İlanın Detayını Gör"** butonuna tıkla (`detay.html?id=<id>`)
4. Sayfadaki **"Satıcıya Mesaj Gönder"** formuyla mesaj gönder
5. `http://localhost:8025` (Mailpit) panelinden satıcıya giden e-postayı doğrula

### 💬 Notlar
- Yalnızca yetkili dosyalara (`frontend/public/detay.html`, `docs/raporlar/fatih.md`) dokunuldu
- Nginx `client_max_body_size 10M` ve backend rate limiting (`429`) kurallarıyla tam uyumlu çalışıyor

---

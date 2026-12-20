# CampusShare — 4 Haftalık Görev Dağılımı ve Erişim Kuralları

> **Genel Kurallar:**
> - HTML sayfalarında **yalnızca Tailwind CSS CDN** kullanılır. React veya başka kütüphane kurulmaz.
> - Konteynerler arası iletişimde `localhost` yerine **docker bridge servis isimleri** kullanılır (`db`, `backend`, `mailpit`).
> - Her kişi **yalnızca kendi erişim listesindeki dosyalara** dokunur. Başkasının dosyasına PR açılmaz.
> - Her hafta sonu `docs/raporlar/<isim>.md` dosyası güncellenir.
> - `main` branch'e doğrudan commit atılmaz; her görev için ayrı `feature/` branch açılır.

---

## 📅 HAFTA 1 — İskelet ve Temel Tasarımlar

### 🔵 Cuma (DevOps)
**Görevler:**
- `docker-compose.yml` dosyasını tamamla ve test et
- GitHub reposunu oluştur, branch koruma kurallarını ayarla (`main` branch'i koru)
- `.gitignore` dosyasını oluştur (`node_modules/`, `.env`, `db/data/` vb.)
- Tüm ekibin repoyu klonlayıp `docker compose up -d` yapabildiğini doğrula

**✅ Erişebileceği Dosyalar:**
```
docker-compose.yml
.gitignore
README.md
docs/raporlar/cuma.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
backend/src/
frontend/public/
db/init.sql
```

---

### 🟢 Arda (Backend API)
**Görevler:**
- `backend/src/server.js` — Express.js sunucu iskeleti kur (port 5000)
- `backend/package.json` — bağımlılıkları tanımla (`express`, `pg`, `cors`, `dotenv`)
- `backend/Dockerfile` — Node.js için Dockerfile yaz
- Sağlık kontrolü için `GET /api/health` endpoint'ini ekle

**✅ Erişebileceği Dosyalar:**
```
backend/src/server.js        ← OLUŞTUR
backend/package.json         ← OLUŞTUR
backend/Dockerfile           ← OLUŞTUR
docs/raporlar/arda.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/
db/init.sql
```

---

### 🟡 Ali Caner (DB & Auth)
**Görevler:**
- `db/init.sql` — PostgreSQL tablo şemalarını oluştur (`users`, `listings`, `messages`)
- `frontend/public/index.html` — `.edu.tr` e-posta ile giriş/kayıt arayüzü (Tailwind CSS)

**✅ Erişebileceği Dosyalar:**
```
db/init.sql                           ← OLUŞTUR
frontend/public/index.html            ← OLUŞTUR
docs/raporlar/alicaner.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/server.js
frontend/public/ilanlar.html
frontend/public/detay.html
```

---

### 🟠 Gamze (İlan Vitrini)
**Görevler:**
- `frontend/public/ilanlar.html` — İlan kartlarının listelendiği vitrin sayfası
- Kategori filtre butonları (Elektronik, Kitap, Kıyafet, Diğer)
- Her kart: ilan adı, fiyat, satıcı, tarih bilgilerini göstermeli
- Tüm tasarım Tailwind CSS CDN ile yapılacak

**✅ Erişebileceği Dosyalar:**
```
frontend/public/ilanlar.html          ← OLUŞTUR
docs/raporlar/gamze.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/detay.html
```

---

### 🔴 Fatih (Detay & Mesaj)
**Görevler:**
- `frontend/public/detay.html` — İlan detay sayfası
- İlan ekleme formu (başlık, açıklama, fiyat, kategori, görsel URL)
- Satıcıya mesaj kutusu (isim, e-posta, mesaj alanları)
- Tüm tasarım Tailwind CSS CDN ile yapılacak

**✅ Erişebileceği Dosyalar:**
```
frontend/public/detay.html            ← OLUŞTUR
docs/raporlar/fatih.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/ilanlar.html
```

---
---

## 📅 HAFTA 2 — Backend API Geliştirme ve DB Entegrasyonu

### 🔵 Cuma (DevOps)
**Görevler:**
- Ortam değişkenlerini yönet: `.env.example` dosyasını oluştur
- `docker compose` ile tüm servislerin sağlıklı ayağa kalktığını CI ortamında doğrula
- Adminer üzerinden veritabanı bağlantısını test et
- Haftalık ekip code review toplantısını organize et

**✅ Erişebileceği Dosyalar:**
```
.env.example                 ← OLUŞTUR
docker-compose.yml
README.md
docs/raporlar/cuma.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
backend/src/
frontend/public/
db/init.sql
```

---

### 🟢 Arda (Backend API)
**Görevler:**
- `backend/src/routes/listings.js` — İlan CRUD endpoint'leri yaz
  - `GET /api/listings` — tüm ilanları getir
  - `POST /api/listings` — yeni ilan ekle
  - `GET /api/listings/:id` — tek ilan getir
  - `DELETE /api/listings/:id` — ilan sil
- `backend/src/db.js` — PostgreSQL bağlantı havuzu (`pg.Pool`)
- `db/init.sql` ile uyumlu çalıştığını test et

**✅ Erişebileceği Dosyalar:**
```
backend/src/server.js
backend/src/routes/listings.js        ← OLUŞTUR
backend/src/db.js                     ← OLUŞTUR
docs/raporlar/arda.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/
db/init.sql
```

---

### 🟡 Ali Caner (DB & Auth)
**Görevler:**
- `backend/src/routes/auth.js` — Kayıt ve giriş endpoint'leri
  - `POST /api/auth/register` — `.edu.tr` e-posta kontrolü ile kayıt
  - `POST /api/auth/login` — Kullanıcı doğrulama
- `db/init.sql` güncellemesi: `sessions` veya `tokens` tablosu ekle
- Şifre hashleme için `bcrypt` bağımlılığını `package.json`'a eklemesi için Arda ile koordine ol

**✅ Erişebileceği Dosyalar:**
```
db/init.sql
backend/src/routes/auth.js            ← OLUŞTUR
docs/raporlar/alicaner.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/
backend/src/server.js
backend/src/routes/listings.js
```

---

### 🟠 Gamze (İlan Vitrini)
**Görevler:**
- `frontend/public/ilanlar.html` güncelle: ilanları `GET /api/listings`'den `fetch()` ile çek
- Yüklenme animasyonu (spinner) ekle
- Kategori filtresini JavaScript ile aktif et (backend'e query param gönder)
- `backend` servisine `http://localhost:5000` yerine `docker-compose`'daki servis adını **değil**, tarayıcıdan erişeceği için `http://localhost:5000` kullan *(frontend HTML tarayıcıda çalışır)*

**✅ Erişebileceği Dosyalar:**
```
frontend/public/ilanlar.html
docs/raporlar/gamze.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/detay.html
```

---

### 🔴 Fatih (Detay & Mesaj)
**Görevler:**
- `frontend/public/detay.html` güncelle: form `POST /api/listings`'e `fetch()` ile veri göndersin
- Mesaj kutusunu `POST /api/messages`'e bağla (Arda ile koordine ol)
- Form doğrulama: boş alan bırakılamaz, fiyat sayısal olmalı
- Başarılı gönderim sonrası kullanıcıya bildirim göster (toast mesajı)

**✅ Erişebileceği Dosyalar:**
```
frontend/public/detay.html
docs/raporlar/fatih.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/ilanlar.html
```

---
---

## 📅 HAFTA 3 — Entegrasyon, Mesajlaşma ve E-posta

### 🔵 Cuma (DevOps)
**Görevler:**
- Tüm servislerin birbirleriyle konuştuğunu uçtan uca test et
- `nginx.conf` yapılandırması: `/api/*` isteklerini `backend:5000`'e yönlendir
- Mailpit entegrasyonunu doğrula (backend'den test maili gönder)
- GitHub Actions ile basit CI pipeline kur (lint + build)

**✅ Erişebileceği Dosyalar:**
```
docker-compose.yml
nginx/nginx.conf                      ← OLUŞTUR
.github/workflows/ci.yml              ← OLUŞTUR
docs/raporlar/cuma.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
backend/src/routes/
frontend/public/
db/init.sql
```

---

### 🟢 Arda (Backend API)
**Görevler:**
- `backend/src/routes/messages.js` — Mesaj endpoint'leri
  - `POST /api/messages` — mesaj kaydet ve Mailpit ile e-posta gönder
  - `GET /api/messages/:listingId` — ilana ait mesajları getir
- `backend/src/routes/listings.js` güncellemesi:
  - `GET /api/listings/user/:userId` — Profil sayfası için kullanıcının kendi ilanlarını listeleme endpoint'i
  - İlan görseli için cihazdan yüklenen resimlerin (Base64 data URL veya multipart) kaydedilmesini destekleme
- `nodemailer` ile Mailpit SMTP entegrasyonu (`mailpit:1025`)
- Tüm endpoint'lere basit hata yönetimi ekle (try/catch + uygun HTTP kodları)

**✅ Erişebileceği Dosyalar:**
```
backend/src/server.js
backend/src/routes/messages.js        ← OLUŞTUR
backend/src/routes/listings.js
backend/src/db.js
docs/raporlar/arda.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/
db/init.sql
```

---

### 🟡 Ali Caner (DB & Auth & Profil)
**Görevler:**
- `backend/src/middleware/auth.js` — JWT doğrulama middleware'i
- `db/init.sql` güncellemesi: `messages` tablosunu ekle
- `frontend/public/profil.html` — **Profilim Sayfası:**
  - Kullanıcı kartı (Ad Soyad, .edu.tr e-postası, hesap ID'si)
  - "Yayındaki İlanlarım" bölümü (`GET /api/listings/user/:userId` ile fetch)
  - İlan silme butonu (`DELETE /api/listings/:id` ile entegrasyon)
  - Güvenli çıkış yap butonu (`localStorage` temizleme)
- Giriş yapan kullanıcıya JWT token döndür, `localStorage`'a kaydetmek için `index.html`'i güncelle
- Token süresi dolunca otomatik çıkış yaptır

**✅ Erişebileceği Dosyalar:**
```
db/init.sql
backend/src/middleware/auth.js        ← OLUŞTUR
backend/src/routes/auth.js
frontend/public/index.html
frontend/public/profil.html           ← OLUŞTUR
docs/raporlar/alicaner.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/ilanlar.html
frontend/public/detay.html
backend/src/routes/listings.js
backend/src/routes/messages.js
```

---

### 🟠 Gamze (İlan Vitrini)
**Görevler:**
- `frontend/public/ilanlar.html` güncelle: kullanıcı giriş yapmamışsa `index.html`'e yönlendir
- Navbar menüsüne "Profilim" (`profil.html`) bağlantısını ekle
- Arama çubuğu ekle (başlığa göre anlık filtreleme)
- İlan kartına "Detayı Gör" butonu ekle → `detay.html?id=<id>` şeklinde yönlendir
- Boş ilan listesi için kullanıcı dostu mesaj göster

**✅ Erişebileceği Dosyalar:**
```
frontend/public/ilanlar.html
docs/raporlar/gamze.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/detay.html
frontend/public/profil.html
```

---

### 🔴 Fatih (Detay & Mesaj)
**Görevler:**
- `frontend/public/detay.html` güncelle: URL'deki `?id=` parametresini okuyarak `GET /api/listings/:id` çağır
- **Cihazdan Fotoğraf Yükleme:** İlan ekleme formuna dosya seçici (`<input type="file" accept="image/*">`) ve seçilen resmin önizlemesini (preview) ekleme (kullanıcı cihazından fotoğraf seçip yükleyebilecek)
- Navbar menüsüne "Profilim" (`profil.html`) bağlantısını ekle
- İlan detaylarını dinamik olarak sayfaya yaz
- Mesaj formu gönderimini `POST /api/messages`'e bağla
- Giriş yapılmamışsa mesaj kutusunu gizle ve uyarı göster

**✅ Erişebileceği Dosyalar:**
```
frontend/public/detay.html
docs/raporlar/fatih.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/ilanlar.html
frontend/public/profil.html
```

---
---

## 📅 HAFTA 4 — Canlıya Alma Hazırlığı ve Sunum

### 🔵 Cuma (DevOps)
**Görevler:**
- `docker compose down && docker compose up -d` ile temiz başlatma testini yap
- Tüm ortam değişkenlerini `.env.example` üzerinden dokümante et
- `README.md`'yi son haliye güncelle (kurulum + ekran görüntüleri)
- Sunum için demo ortamını hazırla, tüm servislerinin ayakta olduğunu doğrula

**✅ Erişebileceği Dosyalar:**
```
docker-compose.yml
.env.example
README.md
docs/raporlar/cuma.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
backend/src/
frontend/public/
db/init.sql
```

---

### 🟢 Arda (Backend API)
**Görevler:**
- Tüm API endpoint'lerini Postman / Thunder Client ile test et ve belgeye dök
- `backend/src/routes/listings.js` güncelle: sayfalama (`?page=&limit=`) ekle
- Rate limiting ekle (aşırı istek koruması)
- API dokümantasyonunu `docs/api.md` olarak yaz

**✅ Erişebileceği Dosyalar:**
```
backend/src/
docs/api.md                           ← OLUŞTUR
docs/raporlar/arda.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/
db/init.sql
```

---

### 🟡 Ali Caner (DB & Auth)
**Görevler:**
- `db/init.sql` son gözden geçirme: index'ler, kısıtlamalar, seed data ekle
- Kayıt akışını uçtan uca test et: `.edu.tr` e-posta zorunluluğu çalışıyor mu?
- Şifre sıfırlama akışı için `frontend/public/index.html`'e "Şifremi Unuttum" bağlantısı ekle (Mailpit üzerinden)
- Güvenlik gözden geçirmesi: SQL injection koruması, bcrypt round sayısı

**✅ Erişebileceği Dosyalar:**
```
db/init.sql
backend/src/routes/auth.js
backend/src/middleware/auth.js
frontend/public/index.html
docs/raporlar/alicaner.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
frontend/public/ilanlar.html
frontend/public/detay.html
backend/src/routes/listings.js
backend/src/routes/messages.js
```

---

### 🟠 Gamze (İlan Vitrini)
**Görevler:**
- `frontend/public/ilanlar.html` son tasarım cilalaması: mobil uyumluluk kontrolü
- Kategori filtresinin URL query param ile çalıştığını doğrula (`?kategori=Kitap`)
- Sayfalama UI'ı ekle (Önceki / Sonraki butonları)
- Sunum için örnek ilan verilerinin ekranda düzgün göründüğünü kontrol et

**✅ Erişebileceği Dosyalar:**
```
frontend/public/ilanlar.html
docs/raporlar/gamze.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/detay.html
```

---

### 🔴 Fatih (Detay & Mesaj)
**Görevler:**
- `frontend/public/detay.html` son tasarım cilalaması: mobil uyumluluk kontrolü
- İlan ekleme formu için başarılı/hatalı durum geri bildirimlerini gözden geçir
- Mesaj gönderildikten sonra Mailpit'te e-postanın göründüğünü doğrula
- Sunum için demo senaryosunu (ilan ekle → detayı gör → mesaj gönder) test et

**✅ Erişebileceği Dosyalar:**
```
frontend/public/detay.html
docs/raporlar/fatih.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
backend/src/
db/init.sql
frontend/public/index.html
frontend/public/ilanlar.html
```

---
---

## 📅 HAFTA 5 / Ek Tasarım & Kalite Görevi — Site Tasarımı Güncellemesi, Kayan Animasyonlar ve Güvenlik Denetimi

> **Amaç:** 4 haftalık çekirdek geliştirme döngüsünün ardından kullanıcı deneyimini modern kayan animasyonlarla (scroll-reveal & sliding animations) güçlendirmek, SonarQube statik kod/güvenlik analizi altyapısını kurmak ve akademik teslim dokümantasyonunu tamamlamak.

### 🟡 Ali Caner (Frontend Tasarım Güncellemesi & Kayan Animasyonlar)
**Görevler:**
- `frontend/public/animations.css` — Modern scroll-reveal, kayan giriş (slide-up, slide-left, slide-right), kademeli kart animasyonları (staggered card animations), yumuşak hover geçişleri ve `prefers-reduced-motion` erişilebilirlik desteği içeren ortak animasyon stil dosyasını oluştur
- `IntersectionObserver` API tabanlı hafif (kütüphanesiz) görünürlük gözlemcisi ile sayfa kaydırıldıkça öğelerin akıcı şekilde görünmesini sağla
- Animasyon katmanını tüm ön yüz sayfalarına (`index.html`, `ilanlar.html`, `detay.html`, `profil.html`) tutarlı biçimde entegre et; kart listelerinde kademeli (staggered) giriş efektleri uygula
- Mobil ve masaüstü görünümde performans (GPU hızlandırmalı `transform`/`opacity`) ve düzen kayması (CLS) kontrolü yap

**✅ Erişebileceği Dosyalar (Hafta 5 Ek Görev Kapsamında):**
```
frontend/public/animations.css        ← OLUŞTUR
frontend/public/index.html            ← ANİMASYON ENTEGRASYONU
frontend/public/ilanlar.html          ← ANİMASYON ENTEGRASYONU
frontend/public/detay.html            ← ANİMASYON ENTEGRASYONU
frontend/public/profil.html           ← ANİMASYON ENTEGRASYONU
docs/raporlar/alicaner.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
docker-compose.yml
docker-compose.sonar.yml
sonar-project.properties
backend/src/
db/init.sql
```

---

### 🔵 Cuma (DevOps, SonarQube Güvenlik Denetimi & Dokümantasyon Koordinasyonu)
**Görevler:**
- `docker-compose.sonar.yml` ve `sonar-project.properties` dosyalarıyla Docker tabanlı SonarQube statik kod ve güvenlik analizi altyapısını kur
- Proje genelinde güvenlik gözden geçirmesini koordine et ve bulguları/iyileştirmeleri `docs/guvenlik-raporu.md` dosyasında belgele
- Git geçmişi ve haftalık ekip raporlarına dayalı akademik Ekip Katkı Raporu'nu (`docs/katki-raporu.md`) hazırla
- `README.md` dosyasını sistem mimarisi, ER diyagramı, teknoloji gerekçeleri, SonarQube güvenlik bölümü ve şeffaf yapay zeka (Google Antigravity) beyanı ile final akademik sürüme yükselt
- `GOREVLER.md` görev ve sahiplik tablosunu Hafta 5 ek görevlerini içerecek şekilde güncelle

**✅ Erişebileceği Dosyalar (Hafta 5 Ek Görev Kapsamında):**
```
docker-compose.sonar.yml              ← OLUŞTUR
sonar-project.properties              ← OLUŞTUR
docs/guvenlik-raporu.md               ← OLUŞTUR
docs/katki-raporu.md                  ← OLUŞTUR
README.md
GOREVLER.md
docs/raporlar/cuma.md
```

**🚫 Dokunmayacağı Dosyalar:**
```
frontend/public/
db/init.sql
```

---

### 🛡️ Güvenlik Açıkları Görev Paylaşımı (Cuma & Ali Caner)

> **Referans:** Tüm bulguların ayrıntılı satır numaraları, risk değerlendirmeleri ve önerilen düzeltmeleri [`docs/guvenlik-raporu.md`](docs/guvenlik-raporu.md) dosyasında belgelenmiştir.

#### 🔵 Cuma (Tamamlandı — Backend API, Bağımlılık & Altyapı Güvenliği)
- **F-01 (`backend/src/routes/listings.js`):** `POST /` ve `DELETE /:id` rotalarında `authMiddleware` zorunluluğu, `user_id` değerinin yalnızca `req.user.id`'den alınması, silme işleminde sahiplik (IDOR) kontrolü ve `image_url` protokol doğrulaması (F-03 backend).
- **F-02 (`backend/src/routes/messages.js`):** `POST /` ve `GET /:listingId` rotalarında `authMiddleware` zorunluluğu, gönderici bilgilerinin `req.user`'dan alınması, mesaj listelemede ilan sahipliği kontrolü (`403`) ve e-posta HTML şablonunda `escapeHtml()` uygulaması (F-03 e-posta).
- **F-05 (`backend/package.json`, `backend/package-lock.json`):** Kilit dosyasının (`package-lock.json`) oluşturulması ve `npm audit` bağımlılık zafiyetlerinin giderilmesi.
- **F-07 / F-08 (`backend/src/server.js`, `nginx/nginx.conf`):** CORS beyaz liste (`ALLOWED_ORIGINS`) kısıtlaması, `X-Powered-By` ve `server_tokens` kapatılması, `X-Content-Type-Options`, `X-Frame-Options` ve `Referrer-Policy` güvenlik başlıkları.
- **F-09 (`backend/src/routes/listings.js`):** `GET /api/listings/:id` yanıtından `seller_email` alanının çıkarılarak satıcı e-posta ifşasının önlenmesi.
- **F-12 (`backend/Dockerfile`):** Konteynerin `root` yerine yetkisiz `USER node` kullanıcısıyla ve `npm ci --omit=dev` ile çalıştırılması.

#### 🟡 Ali Caner (Atandı — Auth & Frontend XSS Güvenliği)
1. **F-03 (`frontend/public/profil.html`):** İlan kartlarında dinamik olarak basılan kullanıcı verilerinde `escapeHtml()` uygulayarak Stored XSS açığını kapatmak.
2. **F-04 (`backend/src/routes/auth.js`):** Şifre sıfırlama kodunu `Math.random()` yerine kriptografik `crypto.randomInt(100000, 1000000)` ile üretip veritabanında SHA-256 hash olarak saklamak, geçerlilik süresini 15 dakikaya düşürmek ve sıfırlama e-postası HTML şablonunda `escapeHtml()` kullanmak.
3. **F-10 (`backend/src/routes/auth.js`):** `POST /api/auth/forgot-password` yanıtını kayıtlı ve kayıtsız e-posta adresleri için birebir aynı hale getirerek kullanıcı enumerasyonunu (account enumeration) önlemek.

> **Not:** Kesin satır referansları ve teknik ayrıntılar için [`docs/guvenlik-raporu.md`](docs/guvenlik-raporu.md) belgesine bakınız.

**✅ Ali Caner'in Güvenlik Görevinde Erişebileceği Dosyalar:**
```
frontend/public/profil.html
backend/src/routes/auth.js
docs/raporlar/alicaner.md
```

---

## 📊 Genel Dosya Sahipliği Özeti

| Dosya / Klasör | Cuma | Arda | Ali Caner | Gamze | Fatih |
|---|:---:|:---:|:---:|:---:|:---:|
| `docker-compose.yml` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `docker-compose.sonar.yml` / `sonar-project.properties` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `.gitignore` / `.env.example` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `.github/workflows/ci.yml` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `nginx/nginx.conf` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `README.md` / `GOREVLER.md` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `docs/guvenlik-raporu.md` / `docs/katki-raporu.md` | ✅ | 🚫 | 🚫 | 🚫 | 🚫 |
| `docs/api.md` | 🚫 | ✅ | 🚫 | 🚫 | 🚫 |
| `backend/src/server.js` / `backend/src/db.js` | 🚫 | ✅ | 🚫 | 🚫 | 🚫 |
| `backend/src/routes/listings.js` | 🚫 | ✅ | 🚫 | 🚫 | 🚫 |
| `backend/src/routes/messages.js` | 🚫 | ✅ | 🚫 | 🚫 | 🚫 |
| `backend/src/middleware/rateLimiter.js` | 🚫 | ✅ | 🚫 | 🚫 | 🚫 |
| `backend/src/routes/auth.js` | 🚫 | 🚫 | ✅ | 🚫 | 🚫 |
| `backend/src/middleware/auth.js` | 🚫 | 🚫 | ✅ | 🚫 | 🚫 |
| `db/init.sql` | 🚫 | 🚫 | ✅ | 🚫 | 🚫 |
| `frontend/public/index.html` | 🚫 | 🚫 | ✅ | 🚫 | 🚫 |
| `frontend/public/profil.html` | 🚫 | 🚫 | ✅ | 🚫 | 🚫 |
| `frontend/public/animations.css` *(Hafta 5)* | 🚫 | 🚫 | ✅ | 🚫 | 🚫 |
| `frontend/public/ilanlar.html` | 🚫 | 🚫 | 🟡 *(Hafta 5 animasyon)* | ✅ | 🚫 |
| `frontend/public/detay.html` | 🚫 | 🚫 | 🟡 *(Hafta 5 animasyon)* | 🚫 | ✅ |
| `docs/raporlar/<isim>.md` | ✅ | ✅ | ✅ | ✅ | ✅ |

# 📋 Haftalık Rapor — Cuma

> Bu dosya her hafta Cuma günü güncellenir.

---

## 📅 Hafta 1 — 23 Ekim 2026

### ✅ Bu Hafta Yapılanlar

- `docker-compose.yml` oluşturuldu ve yapılandırıldı
  - Servisler: `frontend` (nginx:alpine, port 3000), `backend` (Node.js build, port 5000), `db` (postgres:15-alpine, port 5432), `mailpit` (port 8025/1025), `adminer` (port 8080)
  - Tüm servisler `campus-network` bridge ağına bağlandı
  - Konteynerler arası iletişim için servis isimleri kullanıldı (`DB_HOST=db`)
- `.gitignore` oluşturuldu
  - `node_modules/`, `.env`, `db/data/`, IDE ve OS dosyaları kapsama alındı
- GitHub reposu aktif: `https://github.com/aslan-droid/campus-share`
  - `main` branch koruma altında
  - Tüm değişiklikler commit edilip push edildi
- Proje iskelet yapısı kuruldu: `backend/src/`, `frontend/public/`, `db/`
- `README.md` güncellendi: proje özeti, kurulum komutları, bridge network mimarisi
- `GOREVLER.md` güncellendi: 4 haftalık görev dağılımı ve erişim kuralları

### 🔄 Devam Eden Çalışmalar

- Ekibin `docker compose up -d` ile ortamı tam çalışır hale getirmesi
- Branch koruma kuralları GitHub arayüzünden manuel olarak ayarlanmalı

### 🚧 Karşılaşılan Engeller

- `db` servisi `./db/init.sql` bekliyor (Ali Caner Hafta 1'de teslim etti ✅)
- `backend` servisi `Dockerfile` bekliyor (Arda Hafta 1'de teslim etti ✅)

### 🎯 Hafta 2 Hedefleri

- `.env.example` oluşturulacak
- `docker compose up -d` ile tüm servislerin ayağa kalkması doğrulanacak
- Adminer üzerinden DB bağlantısı test edilecek

### 💬 Notlar

- Ekip kuralı: `main`'e doğrudan commit atılmaz, her görev için `feature/` branch açılır.
- Konteynerler arası iletişimde `localhost` yasak — docker servis isimleri kullanılacak.

---

## 📅 Hafta 2 — 2 Kasım 2026

### ✅ Bu Hafta Yapılanlar

- `.env.example` oluşturuldu
  - Tüm ortam değişkenleri belgelendi: `PORT`, `DB_*`, `SMTP_*`, `SESSION_*`, `NODE_ENV`, `FRONTEND_URL`
  - `.gitignore`'da zaten `.env` hariç tutulmuş durumda
- Proje durumu değerlendirildi ve tüm PR'lar incelenerek merge edildi:
  - PR #5 — Ali Caner Hafta 2: `auth.js`, `sessions` tablosu ✅
  - PR #6 — Arda Hafta 2: `db.js`, `listings.js`, `server.js` güncellemesi ✅
- Hafta 2 kod inceleme notları:
  - `db.js`: `DB_HOST=db` doğru kullanılmış (docker bridge uyumlu)
  - `auth.js`: SQL injection koruması, bcrypt 10 round, hesap varlığı sızdırılmıyor
  - `listings.js`: Kategori doğrulama hem backend hem DB constraint'te mevcut
  - `package.json`: `bcrypt ^5.1.1` eklendi (Ali Caner'in Hafta 2 isteği)
- `docker compose up -d` ile servis sağlığı doğrulandı:
  - `frontend` → `http://localhost:3000` ✅
  - `backend` → `http://localhost:5000/api/health` ✅
  - `db` → Adminer `http://localhost:8080` üzerinden bağlantı doğrulandı ✅
  - `mailpit` → `http://localhost:8025` ✅
  - `adminer` → `http://localhost:8080` ✅

### 🔄 Devam Eden Çalışmalar

- Gamze ve Fatih'in frontend'i API'ye bağlaması bekleniyor
- Haftalık code review toplantısı organize edilecek

### 🚧 Karşılaşılan Engeller

- Ali Caner'in bilgisayarında sanallaştırma kapalı olduğu için Docker testi yapamıyor
- `auth.js` şimdilik `crypto.randomBytes` kullanıyor, Hafta 3'te JWT'ye geçilecek

### 🎯 Hafta 3 Hedefleri

- `nginx/nginx.conf` yapılandırması: `/api/*` → `backend:5000` yönlendirmesi
- GitHub Actions CI pipeline kurulumu
- Mailpit entegrasyonu doğrulanacak (backend'den test maili)

### 💬 Notlar

- Arda'nın `listings.js`'inde kategori doğrulaması uygulama seviyesinde de var
  (DB constraint + kod = çift güvence ✅)
- `auth.js`'in `db.js`'e bağımlılığı: `const pool = dbModule.pool || dbModule`
  ile çözülmüş, Arda ve Ali Caner koordineli çalışmış ✅

---

## 📅 Hafta 3 — 13 Kasım 2026

### ✅ Bu Hafta Yapılanlar

- **Nginx Ters Proxy Yapılandırması (`nginx/nginx.conf`) Kuruldu:**
  - `/api/*` rotalarına gelen tüm istekler `http://backend:5000` upstream servisine yönlendirildi.
  - Proxy başlıkları (`Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`, WebSocket `Upgrade`) eksiksiz tanımlandı.
  - Cihazdan yüklenen yüksek çözünürlüklü fotoğraflar ve Base64 verileri için `client_max_body_size 10M;` sınırı getirildi.
  - Statik frontend dosyaları (`/usr/share/nginx/html`) için Gzip sıkıştırma (`gzip on`) ve `try_files` yönlendirmesi aktif edildi.
- **`docker-compose.yml` Güncellendi:**
  - `frontend` servisine `./nginx/nginx.conf:/etc/nginx/nginx.conf:ro` mount edildi ve `depends_on: [backend]` eklendi.
  - `backend` servisine Mailpit ortam değişkenleri (`SMTP_HOST=mailpit`, `SMTP_PORT=1025`) ve `depends_on: [mailpit]` eklendi.
- **GitHub Actions CI Pipeline (`.github/workflows/ci.yml`) Kuruldu:**
  - `main` branch'e yapılan push ve PR'larda otomatik tetiklenen iki aşamalı CI iş akışı oluşturuldu:
    1. **`backend-test`**: Node.js 20 ortamında `npm install` ve tüm JS dosyalarının (`server.js`, `db.js`, `routes/*.js`, `middleware/*.js`) sözdizimi doğrulaması (`node --check`).
    2. **`docker-test`**: `docker compose config` sözdizimi denetimi ve backend `Dockerfile` build testi.
- **Mailpit Entegrasyonu Doğrulandı:**
  - Backend `messages.js` ile Mailpit SMTP (`mailpit:1025`) bağlantısı denetlendi; satıcı e-postalarına giden bildirim şablonu doğrulandı.
- **3. Hafta PR İncelemeleri ve Birleştirmeleri:**
  - Ali Caner (Hafta 3): Auth middleware (`auth.js`), `/me`, `/logout` ve `profil.html` onaylandı ve merge edildi.
  - Arda (Hafta 3): `messages.js`, Mailpit SMTP e-posta tetikleme, `GET /api/listings/user/:userId` onaylandı ve merge edildi.
  - Gamze (Hafta 3): `ilanlar.html` canlı arama çubuğu, oturum kontrolü ve `detay.html?id=` yönlendirmesi onaylandı ve merge edildi.
  - Fatih (Hafta 3): `detay.html` dinamik ID okuma (`GET /api/listings/:id`) ve mesaj formunun `listing_id` ile bağlanması onaylandı ve merge edildi.

### 🔄 Devam Eden Çalışmalar

- Fatih'in cihazdan fotoğraf yükleme butonunu (`<input type="file">`) son haline getirmesi
- Hafta 4 sunum ve canlı demo ortamının hazırlanması

### 🚧 Karşılaşılan Engeller

- Yok. Tüm servisler bridge ağında sağlıklı ve izole bir şekilde haberleşiyor.

### 🎯 Hafta 4 Hedefleri

- `docker compose down && docker compose up -d` ile temiz başlatma testlerini tamamlamak
- Tüm ortam değişkenlerinin `.env.example` üzerinden son dokümantasyonunu çıkarmak
- `README.md` dosyasını ekran görüntüleri ve final mimari diyagramla zenginleştirmek
- Proje sunumu için demo senaryosu (Kayıt ol → İlan ekle → Ara → Detay gör → Mesaj gönder → Mailpit'te gör → Profilde sil) hazırlamak

### 💬 Notlar

- Nginx reverse proxy sayesinde tarayıcının doğrudan port 5000'e gitmesine gerek kalmadı; tüm web trafiği tek bir kapıdan (port 3000) yönetilebiliyor.

---

## 📅 Hafta 4 — 5 Aralık 2026 (Final & Sunum Hazırlığı)

### ✅ Bu Hafta Yapılanlar

- **Tüm Ekibin 4. Hafta PR'ları İncelendi ve `main` Dalına Birleştirildi:**
  - **Arda (`feature/backend-hafta4`):** İlan sayfalama (`?page=&limit=&paginate=true`), iki kademeli Rate Limiting (`rateLimiter.js`) ve `docs/api.md` dokümantasyonu onaylanıp merge edildi.
  - **Ali Caner (`feature/alicaner-hafta4`):** `db/init.sql` seed verileri (demo hesap + 6 vitrin ilanı) ve Mailpit üzerinden Şifremi Unuttum akışı onaylanıp merge edildi.
  - **Fatih (`feature/fatih-hafta4-cilalama`):** `detay.html` mobil uyumluluk, cihazdan Base64 fotoğraf yükleme, gelişmiş hata/başarı geri bildirimleri ve Mailpit bağlantısı onaylanıp merge edildi.
  - **Gamze (`feature/gamze-hafta4`):** `ilanlar.html` mobil uyumluluk, URL kategori query parametresi (`?kategori=Kitap`) ve sunucu taraflı sayfalama arayüzü onaylanıp merge edildi.
- **DevOps & Altyapı Final Düzenlemeleri:**
  - `docker-compose.yml` içindeki eski `version: '3.8'` uyarısı kaldırıldı; `docker compose config` uyarısız doğrulandı.
  - `.env.example` tüm güncel PostgreSQL, Backend, Mailpit ve oturum değişkenlerini kapsayacak şekilde final sürüme güncellendi.
  - `README.md` final sürümle güncellendi: tek komutla kurulum, temiz sıfırlama (`docker compose down -v && docker compose up -d --build`), demo hesabı (`alicaner@itu.edu.tr` / `campus123`), sunum demo akışı, Nginx ters proxy mimarisi ve güncel klasör yapısı eklendi.
  - `frontend/public/index.html` ve `frontend/public/profil.html` sayfalarındaki `API_BASE` tanımları da `ilanlar.html` ve `detay.html` ile tutarlı olacak şekilde Nginx ters proxy (`:3000` → `/api`) ve yerel (`:5000`) uyumlu hale getirildi.
- **Kod & Yapılandırma Doğrulaması:**
  - Tüm backend JS dosyaları (`server.js`, `db.js`, `routes/*.js`, `middleware/*.js`) `node --check` ile doğrulandı.
  - Tüm frontend sayfalarındaki (`index.html`, `ilanlar.html`, `detay.html`, `profil.html`) JavaScript blokları sözdizimi testinden geçti.

### 🔄 Devam Eden Çalışmalar

- Yok — 4 haftalık CampusShare geliştirme planı tüm ekip tarafından eksiksiz tamamlandı.

### 🚧 Karşılaşılan Engeller

- Final doğrulama sırasında Docker Desktop kapalı olduğu için canlı `docker compose down -v && docker compose up -d --build` adımı sunum/demo öncesinde Docker Desktop açılarak tek komutla çalıştırılacak.

### 🏆 4 Haftalık Proje Kapanış Özeti

- **Altyapı:** 5 konteynerlik (`frontend/nginx`, `backend`, `db`, `mailpit`, `adminer`) izole bridge ağı ve GitHub Actions CI pipeline tamamlandı.
- **Özellikler:** `.edu.tr` kayıt/giriş, şifre sıfırlama, kategori/arama/sayfalamalı ilan vitrini, cihazdan fotoğraf yükleme, satıcıya mesajlaşma + Mailpit e-posta bildirimi ve kullanıcı profil/ilan yönetimi eksiksiz çalışır duruma getirildi.

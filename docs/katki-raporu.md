# 📊 CampusShare — Ekip Katkı Raporu

Bu belge, **CampusShare** projesinin 4 haftalık planlı geliştirme döngüsü ve 5. hafta ek tasarım/güvenlik iyileştirme sürecinde 5 kişilik proje ekibinin gerçekleştirdiği bireysel katkıları, Git commit/branch geçmişi ve haftalık ekip raporları (`docs/raporlar/*.md`) temel alınarak şeffaf ve doğrulanabilir biçimde özetlemektedir.

---

## 1. Genel Katkı Özeti Tablosu

> **Kaynak:** `git shortlog -sn --all`, `git log --all --stat`, `git branch -a` ve `docs/raporlar/*.md` (Ekim–Aralık 2026, toplam **47 commit**, **18+ feature branch / Pull Request**).

| Ekip Üyesi | Git Yazar Kimliği | Rol | Commit Sayısı* | Feature Branch / PR | Ana Sorumluluk Alanı |
|---|---|---|:---:|:---:|---|
| **Cuma Aslan** | `Cuma Aslan` (19), `Cuma ASLAN` (9) | DevOps, Mimari & Koordinasyon | **28** *(merge + kod)* | `feature/cuma-hafta2..4`, PR #7, tüm PR inceleme & merge'leri | Docker Compose, Nginx ters proxy, GitHub Actions CI, `.env.example`, SonarQube & dokümantasyon |
| **Ali Caner Alun** | `Ali Caner ALUN` (6) | Veritabanı, Kimlik Doğrulama, Profil & Hafta 5 Animasyon | **6** | `feature/alicaner`, `feature/alicaner-hafta2..4` (PR #1, #5, #9, #13) | `db/init.sql`, `auth.js` (routes & middleware), `index.html`, `profil.html`, `animations.css` |
| **Arda Taha** | `Arda` (4), `ardataha80` (1) | Backend API & Güvenlik Katmanı | **5** | `feature/backend-skeleton`, `feature/backend-hafta2..4` (PR #3, #6) | `server.js`, `db.js`, `listings.js`, `messages.js`, `rateLimiter.js`, Mailpit SMTP, `docs/api.md` |
| **Gamzenur Kara** | `Gamzenur Kara` (4) | Frontend — İlan Vitrini | **4** | `feature/gamze-ilan-vitrini`, `feature/gamze-hafta2..4` (PR #4) | `frontend/public/ilanlar.html` (vitrin, arama, URL kategori filtresi, sayfalama UI) |
| **Fatih Tatar** | `Tigerrzs` (4) | Frontend — Detay & Mesajlaşma | **4** | `feature/fatih-detay-mesaj`, `feature/fatih-hafta2..4` (PR #2, #11) | `frontend/public/detay.html` (dinamik detay, ilan ekleme, fotoğraf yükleme, mesajlaşma) |

*\*Not: Cuma Aslan'ın commit sayısı proje iskeleti, DevOps geliştirmeleri ve ekibin açtığı feature branch / Pull Request'lerin `main` dalına incelenerek birleştirilmesi (merge commit'leri) toplamını yansıtmaktadır. Her ekip üyesi `GOREVLER.md`'de tanımlanan dosya sahipliği sınırlarına uyarak kendi `feature/` branch'i üzerinden katkı sunmuştur.*

---

## 2. Üye Bazlı Detaylı Katkı Dökümü

### 🔵 Cuma Aslan — DevOps, Altyapı & Proje Koordinasyonu
- **Rol:** DevOps Mühendisi, Repo Yöneticisi ve Dokümantasyon Koordinatörü
- **Sorumlu Olduğu Dosyalar / Modüller:**
  - `docker-compose.yml`, `docker-compose.sonar.yml`, `sonar-project.properties`
  - `nginx/nginx.conf`, `.github/workflows/ci.yml`
  - `.gitignore`, `.env.example`, `README.md`, `GOREVLER.md`
  - `docs/guvenlik-raporu.md`, `docs/katki-raporu.md`, `docs/raporlar/cuma.md`
- **Haftalık Teslimatlar:**
  - **Hafta 1:** 5 konteynerlik (`frontend`, `backend`, `db`, `mailpit`, `adminer`) Docker Compose orkestrasyonu, `campus-network` bridge ağı, `.gitignore`, klasör iskeleti ve 4 haftalık `GOREVLER.md` planı.
  - **Hafta 2:** `.env.example` ortam değişkenleri şablonu, Adminer ve tüm servisler için sağlık doğrulaması, PR #5 ve PR #6 kod incelemeleri ve merge işlemleri.
  - **Hafta 3:** `nginx/nginx.conf` ters proxy yapılandırması (`/api/*` → `backend:5000`, Gzip sıkıştırma, `client_max_body_size 10M`), Mailpit SMTP ortam değişkenleri ve iki aşamalı GitHub Actions CI pipeline (`.github/workflows/ci.yml`: `backend-test` + `docker-test`).
  - **Hafta 4:** Tüm ekibin 4. hafta PR'larının incelenmesi ve `main` dalına birleştirilmesi, `docker-compose.yml` temizliği, `index.html`/`profil.html` Nginx proxy uyumu, `node --check` doğrulamaları ve final `README.md`.
  - **Hafta 5 (Ek Kalite & Güvenlik):** Docker tabanlı SonarQube statik kod/güvenlik analizi yapılandırması (`docker-compose.sonar.yml`, `sonar-project.properties`), güvenlik raporu koordinasyonu (`docs/guvenlik-raporu.md`), ekip katkı raporu (`docs/katki-raporu.md`) ve akademik final `README.md`.
- **Git Commit / PR Özeti:**
  - `b0a09c9`, `a97bf78`, `80dab35` (Hafta 1 altyapı), `e199053` / PR #7 (Hafta 2), `295be5c` (Hafta 3 Nginx & CI), `7d814fe` (Hafta 4 final), ek entegrasyon düzeltmeleri (`3434a21`, `df36710`) ve 16+ ekip branch/PR merge işlemi.
- **Öne Çıkan Teknik Katkılar:** Konteynerler arası DNS servis keşfi (`db`, `backend`, `mailpit`), tek kapıdan trafik yönetimi (Nginx `:3000`), otomatik CI sözdizimi/build doğrulaması ve uçtan uca ekip entegrasyonu.

---

### 🟢 Arda Taha — Backend REST API & Güvenlik Katmanı
- **Rol:** Backend API Geliştiricisi
- **Sorumlu Olduğu Dosyalar / Modüller:**
  - `backend/Dockerfile`, `backend/package.json`
  - `backend/src/server.js`, `backend/src/db.js`
  - `backend/src/routes/listings.js`, `backend/src/routes/messages.js`
  - `backend/src/middleware/rateLimiter.js`
  - `docs/api.md`, `docs/raporlar/arda.md`
- **Haftalık Teslimatlar:**
  - **Hafta 1:** `node:20-alpine` tabanlı `Dockerfile`, `package.json`, Express sunucu iskeleti (`0.0.0.0:5000`), CORS, JSON parser ve `GET /api/health` sağlık kontrolü.
  - **Hafta 2:** `pg.Pool` bağlantı havuzu (`db.js`), tam İlan CRUD endpoint'leri (`GET/POST /api/listings`, `GET/DELETE /api/listings/:id`), kategori/fiyat doğrulaması, PostgreSQL foreign key (`23503`) hata yakalama ve `bcrypt` bağımlılık koordinasyonu.
  - **Hafta 3:** `messages.js` (`POST /api/messages`, `GET /api/messages/:listingId`), `nodemailer` ile Mailpit SMTP (`mailpit:1025`) HTML/metin e-posta bildirimi, profil sayfası için `GET /api/listings/user/:userId` ve Base64 fotoğraf yükleme için 10MB JSON gövde limiti.
  - **Hafta 4:** SQL `LIMIT`/`OFFSET` ve `COUNT(*)` tabanlı sayfalama (`?page=&limit=&paginate=true` + `X-Total-Count`, `X-Page`, `X-Limit`, `X-Total-Pages` başlıkları), iki kademeli `rateLimiter.js` (genel API 200 istek/15dk, hassas auth/mesaj 20 istek/15dk, `HTTP 429`), `trust proxy` ve 412 satırlık kapsamlı `docs/api.md`.
- **Git Commit / PR Özeti:**
  - `de0fea5` (PR #3 — `feature/backend-skeleton`), `cbf5259` (PR #6 — `feature/backend-hafta2`), `2468653` (`feature/backend-hafta3`), `e9c0afd` (`feature/backend-hafta4`).
- **Öne Çıkan Teknik Katkılar:** Hata toleranslı SMTP e-posta akışı (SMTP kesilse dahi mesaj DB'ye kaydedilir), kütüphane bağımsız fallback'li sliding-window rate limiter ve geriye dönük uyumlu sayfalama tasarımı.

---

### 🟡 Ali Caner Alun — Veritabanı, Kimlik Doğrulama, Profil & Tasarım Animasyonları
- **Rol:** Veritabanı Tasarımcısı, Auth/Güvenlik Geliştiricisi & Hafta 5 Animasyon Sorumlusu
- **Sorumlu Olduğu Dosyalar / Modüller:**
  - `db/init.sql`
  - `backend/src/routes/auth.js`, `backend/src/middleware/auth.js`
  - `frontend/public/index.html`, `frontend/public/profil.html`
  - `frontend/public/animations.css` *(Hafta 5)*, `docs/raporlar/alicaner.md`
- **Haftalık Teslimatlar:**
  - **Hafta 1:** PostgreSQL şeması (`users`, `listings`, `messages`), veritabanı düzeyinde `.edu.tr` `CHECK` kısıtlaması, `ON DELETE CASCADE/SET NULL` ilişkileri ve `index.html` giriş/kayıt arayüzü.
  - **Hafta 2:** `backend/src/routes/auth.js` (`POST /api/auth/register`, `POST /api/auth/login`), `bcrypt` (10 rounds) şifre hashleme, parametreli SQL sorguları (`$1`, `$2`), `sessions` tablosu ve 24 saatlik yüksek entropili (`crypto.randomBytes(32)`) oturum token üretimi.
  - **Hafta 3:** `backend/src/middleware/auth.js` (`Authorization: Bearer <token>` doğrulama, süresi dolmuş oturum temizleme), `GET /api/auth/me`, `POST /api/auth/logout`, `frontend/public/profil.html` (öğrenci kartı, yayındaki ilanlarım, onaylı silme, güvenli çıkış) ve performans indeksleri (`idx_listings_user_id`, `idx_messages_listing_id`).
  - **Hafta 4:** `password_resets` tablosu, Mailpit üzerinden 6 haneli kodla çalışan iki adımlı **Şifremi Unuttum** akışı (`forgot-password` / `reset-password`), `index.html` şifre sıfırlama arayüzü ve `db/init.sql` demo seed verileri (4 öğrenci hesabı, 6 vitrin ilanı, 2 test mesajı — `ON CONFLICT DO NOTHING`).
  - **Hafta 5 (Ek Tasarım Görevi):** `frontend/public/animations.css` oluşturma, `IntersectionObserver` tabanlı scroll-reveal ve kademeli (staggered) kart kayma animasyonlarının tüm sayfalara (`index.html`, `ilanlar.html`, `detay.html`, `profil.html`) entegrasyonu.
- **Git Commit / PR Özeti:**
  - `9896ab7` (PR #1 — `feature/alicaner`), `ae65da2` (PR #5 — `feature/alicaner-hafta2`), `91ec6c8` (PR #9 — `feature/alicaner-hafta3`), `f6b2051` (PR #13 — `feature/alicaner-hafta4`).
- **Öne Çıkan Teknik Katkılar:** Çift katmanlı `.edu.tr` doğrulama (uygulama + PostgreSQL `CHECK`), SQL injection korumalı oturum yönetimi, tek seferlik 6 haneli şifre sıfırlama kodu akışı ve kütüphanesiz GPU hızlandırmalı kayan animasyon sistemi.

---

### 🟠 Gamzenur Kara — Frontend (İlan Vitrini)
- **Rol:** İlan Vitrini Arayüz Geliştiricisi
- **Sorumlu Olduğu Dosyalar / Modüller:**
  - `frontend/public/ilanlar.html`
  - `docs/raporlar/gamze.md`
- **Haftalık Teslimatlar:**
  - **Hafta 1:** Tailwind CSS CDN ile responsive ilan vitrini (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`), 5 kategori filtre butonu (Tümü, Elektronik, Kitap, Kıyafet, Diğer) ve kart bileşeni tasarımı.
  - **Hafta 2:** `GET /api/listings` dinamik `fetch()` entegrasyonu, yüklenme animasyonu (`#loading-spinner`), backend query parametresi (`?category=...`) ile kategori filtreleme ve hata/boş liste yönetimi.
  - **Hafta 3:** `localStorage` oturum ve süre (`expires_at`) kontrolü, navbar'a **Profilim** (`profil.html`) ve **Çıkış Yap** eklenmesi, başlığa göre anlık arama çubuğu (`#arama-input`), `detay.html?id=<id>` yönlendirmesi ve kullanıcı dostu boş durum (`#empty-state`) ekranı.
  - **Hafta 4:** Mobil uyumluluk cilalaması (`flex-wrap`, `line-clamp-2`, `loading="lazy"`), URL query parametresi senkronizasyonu (`?kategori=Kitap`, `history.pushState` / `popstate`), sunucu taraflı sayfalama arayüzü (**← Önceki / Sonraki →**, sayfa boyutu seçici `3/6/9/12`), Nginx proxy (`API_BASE`) ve `HTTP 429` hata mesajı desteği.
- **Git Commit / PR Özeti:**
  - `8766a08` (PR #4 — `feature/gamze-ilan-vitrini`), `0543abd` (`feature/gamze-hafta2`), `5aef126` (`feature/gamze-hafta3`), `d69143e` (`feature/gamze-hafta4`).
- **Öne Çıkan Teknik Katkılar:** Tarayıcı geçmişiyle senkronize URL tabanlı filtreleme ve sayfalama deneyimi, Türkçe karakter uyumlu kategori normalizasyonu ve kırık görsel (`onerror`) yedekleme mekanizması.

---

### 🔴 Fatih Tatar — Frontend (İlan Detay & Mesajlaşma)
- **Rol:** İlan Detay, İlan Ekleme & Mesajlaşma Arayüz Geliştiricisi
- **Sorumlu Olduğu Dosyalar / Modüller:**
  - `frontend/public/detay.html`
  - `docs/raporlar/fatih.md`
- **Haftalık Teslimatlar:**
  - **Hafta 1:** `detay.html` sayfa iskeleti, ilan detay kartı, ilan ekleme formu, satıcıya mesaj kutusu, istemci taraflı form doğrulama ve toast bildirim mekanizması.
  - **Hafta 2:** İlan ekleme formunun `POST /api/listings` endpoint'ine bağlanması, mesaj formunun `POST /api/messages` yapısına hazırlanması, `localStorage` üzerinden kullanıcı bilgilerinin otomatik doldurulması ve oturum kontrolü.
  - **Hafta 3:** `URLSearchParams` ile `?id=` okuma ve `GET /api/listings/:id` dinamik veri yükleme, 404/boş ID hata ekranı, mesaj formunun `listing_id` ile tam bağlanması, `email_sent` durum bildirimi ve sürükle-bırak (Drag & Drop) + Base64 önizlemeli cihazdan fotoğraf yükleme.
  - **Hafta 4:** Mobil uyumluluk cilalaması, `detay.html#ilan-ekle` görünüm iyileştirmesi, ilan ekleme sonrası **"Eklenen İlanın Detayını Gör →"** hızlı yönlendirme kutusu, Mailpit (`http://localhost:8025`) doğrulama bağlantısı ve `401`/`413`/`429` durum kodları için anlaşılır kullanıcı geri bildirimleri.
- **Git Commit / PR Özeti:**
  - `0649e2e` (PR #2 — `feature/fatih-detay-mesaj`), `3e24b66` (`feature/fatih-hafta2-api-baglantisi`), `bb6e234` (PR #11 — `feature/fatih-hafta3-dinamik-detay`), `f0c0438` (`feature/fatih-hafta4-cilalama`).
- **Öne Çıkan Teknik Katkılar:** İstemci taraflı görsel tip/boyut doğrulamalı (PNG/JPG/WEBP, max 5MB) Base64 yükleyici, tek sayfada hem ilan detayı hem ilan oluşturma akışı ve kesintisiz demo deneyimi.

---

## 3. İş Akışı ve Sürüm Kontrol Disiplini

- **Dal (Branch) Stratejisi:** `main` dalına doğrudan geliştirme yapılmamış; her hafta her ekip üyesi için ayrı `feature/<uye>-<gorev>` dalı açılmıştır.
- **Dosya Sahipliği İzolasyonu:** `GOREVLER.md` belgesindeki erişim matrisi sayesinde çakışma (merge conflict) riski en aza indirilmiş, herkes kendi modülünden sorumlu olmuştur.
- **Sürekli Entegrasyon (CI):** `.github/workflows/ci.yml` ile her push/PR'da backend JS sözdizimi (`node --check`), `docker compose config` ve Dockerfile build doğrulaması otomatik çalıştırılmıştır.
- **Haftalık Raporlama:** Tüm ekip üyeleri 4 hafta boyunca ilerlemelerini, engellerini ve teknik notlarını `docs/raporlar/<isim>.md` dosyalarında belgelemiştir.

---

## 4. Yapay Zeka (Google Antigravity) Kullanım Beyanı

Akademik dürüstlük ve yazılım mühendisliği şeffaflığı ilkeleri doğrultusunda, CampusShare projesinin geliştirme, hata ayıklama, güvenlik incelemesi ve dokümantasyon süreçlerinde **Google Antigravity** yapay zeka destekli geliştirme ortamından yardımcı araç olarak faydalanılmıştır.

### Neden Google Antigravity GitHub "Collaborator" Olarak Eklenemez?
GitHub'ın erişim yönetimi mimarisi gereği, bir depoya **Collaborator (İş Birlikçi)** olarak yalnızca gerçek bir GitHub kullanıcı hesabı (kişisel hesap veya organizasyon üyesi) eklenebilir. **Google Antigravity**, bağımsız bir GitHub kullanıcı hesabına sahip bir kişi değil; geliştiricilerin yerel ortamlarında kullandığı yapay zeka destekli bir IDE/ajan aracıdır. Bu nedenle GitHub Collaborators listesinde yer alması teknik olarak mümkün değildir.

### Yapay Zeka Katkısının Şeffaf Biçimde Belgelenmesi
Bunun yerine, yapay zeka desteği endüstri ve akademi standartlarına uygun olarak üç katmanda açıkça kayıt altına alınmıştır:
1. **Git Commit Mesajları (`Co-authored-by`):** Yapay zeka yardımıyla oluşturulan veya önemli ölçüde desteklenen commit'lerde standart Git trailer formatı (`Co-authored-by: Google Antigravity <noreply@antigravity.dev>`) kullanılmaktadır.
2. **Proje Ana Dokümantasyonu (`README.md`):** `README.md` içerisinde yapay zeka araçlarının hangi kapsamda kullanıldığını açıklayan özel bir şeffaflık bölümü yer almaktadır.
3. **Katkı ve Güvenlik Raporları (`docs/katki-raporu.md`, `docs/guvenlik-raporu.md`):** İnsan ekip üyelerinin sorumluluk sınırları ile yapay zekanın yardımcı rolü açıkça ayrıştırılmıştır.

### İnsan Sorumluluğu (Human-in-the-Loop)
Mimari kararlar, veritabanı tasarımı, görev dağılımı, Pull Request incelemeleri, güvenlik doğrulamaları, Docker/API testleri ve nihai teslim sorumluluğu tamamen **Cuma Aslan, Arda Taha, Ali Caner Alun, Gamzenur Kara ve Fatih Tatar**'dan oluşan 5 kişilik proje ekibine aittir.

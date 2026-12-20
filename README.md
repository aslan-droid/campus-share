# 🎓 CampusShare — Üniversite İçi Güvenli İkinci El Paylaşım Platformu

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Docker](https://img.shields.io/badge/Docker-Compose%205%20Servis-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%2020%20%2F%20Express-339933?logo=node.js&logoColor=white)](backend/package.json)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%2015-4169E1?logo=postgresql&logoColor=white)](db/init.sql)
[![SonarQube](https://img.shields.io/badge/Security-SonarQube%20Docker-4E9BCD?logo=sonarqube&logoColor=white)](docker-compose.sonar.yml)

**CampusShare**, üniversite öğrencilerinin yalnızca `.edu.tr` uzantılı kurumsal e-posta adresleriyle kayıt olup giriş yapabildiği; kampüs içinde ders kitabı, elektronik, kıyafet ve diğer ikinci el eşyalarını güvenle ilanlayıp satıcılara doğrudan mesaj gönderebildiği tam yığın (full-stack) ve konteyner tabanlı bir web platformudur.

---

## 📑 İçindekiler

1. [Proje Amacı, Problem Tanımı ve Hedef Kitle](#-proje-amacı-problem-tanımı-ve-hedef-kitle)
2. [Temel Özellikler & Demo Akışı](#-temel-özellikler--demo-akışı)
3. [Sistem Mimarisi](#️-sistem-mimarisi)
4. [Veritabanı Şeması ve ER Diyagramı](#️-veritabanı-şeması-ve-er-diyagramı)
5. [Teknoloji Yığını ve Seçim Gerekçeleri](#️-teknoloji-yığını-ve-seçim-gerekçeleri)
6. [Güvenlik Mimarisi ve SonarQube Statik Analizi](#-güvenlik-mimarisi-ve-sonarqube-statik-analizi)
7. [Kurulum ve Ortam Değişkenleri](#-kurulum-ve-ortam-değişkenleri)
8. [Klasör Yapısı ve Dokümantasyon Bağlantıları](#-klasör-yapısı-ve-dokümantasyon-bağlantıları)
9. [Ekip, Roller ve Katkı Raporu](#-ekip-roller-ve-katkı-raporu)
10. [Yapay Zeka Araçları Kullanım Beyanı (Google Antigravity)](#-yapay-zeka-araçları-kullanım-beyanı-google-antigravity)

---

## 🎯 Proje Amacı, Problem Tanımı ve Hedef Kitle

### Problem Tanımı
Üniversite öğrencileri her dönem sonunda ders kitapları, laboratuvar kitleri, elektronik aksesuarlar ve yurt/ev eşyalarını elden çıkarmak veya uygun fiyata temin etmek istemektedir. Genel amaçlı ikinci el ilan siteleri yüksek dolandırıcılık riski, kampüs dışı kargo maliyetleri ve kimliği doğrulanmamış kullanıcılar nedeniyle öğrenciler için verimsiz kalmaktadır; sosyal medya grupları ise arama, kategori filtreleme ve ilan takibi açısından düzensizdir.

### Çözüm
**CampusShare**, yalnızca doğrulanmış `.edu.tr` kurumsal e-postalarına açık kapalı devre bir kampüs pazaryeri sunarak:
- Güvenilir öğrenci topluluğu içinde elden teslimatı kolaylaştırır,
- Kategori filtreleme, anlık arama ve sunucu taraflı sayfalama ile aranan ürüne saniyeler içinde erişim sağlar,
- Satıcıya gönderilen mesajları otomatik e-posta bildirimiyle (Mailpit SMTP) destekler,
- Docker Compose ile tek komutta her ortamda tekrarlanabilir şekilde çalışır.

### Hedef Kitle
Türkiye'deki üniversitelerde öğrenim gören, `.edu.tr` uzantılı kurumsal e-posta adresine sahip lisans ve lisansüstü öğrenciler.

---

## ✨ Temel Özellikler & Demo Akışı

### Öne Çıkan Özellikler
- **Kurumsal Kimlik Doğrulama (`index.html`, `/api/auth/*`):** Yalnızca `.edu.tr` e-postalarla kayıt/giriş (hem uygulama hem PostgreSQL `CHECK` kısıtlaması), `bcrypt` şifre hashleme, 24 saatlik oturum token yönetimi ve Mailpit üzerinden 6 haneli doğrulama kodlu **Şifremi Unuttum** akışı.
- **İlan Vitrini (`ilanlar.html`, `/api/listings`):** URL senkronizasyonlu kategori filtreleme (`?kategori=Kitap`), başlığa göre anlık arama, sunucu taraflı sayfalama (`?page=&limit=&paginate=true`), mobil uyumluluk ve kayan animasyonlar (`animations.css`).
- **İlan Detay, Ekleme & Mesajlaşma (`detay.html`, `/api/messages`):** Dinamik ilan detayları (`?id=`), cihazdan sürükle-bırak Base64 fotoğraf yükleme (max 5MB istemci / 10MB Nginx-Express sınırı) ve satıcıya mesaj gönderildiğinde Mailpit üzerinden HTML e-posta bildirimi.
- **Kullanıcı Profili (`profil.html`):** Doğrulanmış öğrenci kimlik kartı, kullanıcının yayındaki ilanları (`GET /api/listings/user/:userId`), onaylı ilan silme ve güvenli çıkış.
- **Modern Arayüz & Kayan Animasyonlar (`animations.css`):** Harici kütüphane olmadan `IntersectionObserver` tabanlı scroll-reveal ve kademeli kart animasyonları (Hafta 5 ek tasarım güncellemesi).

### Sunum & Demo Akışı
Veritabanı ilk kez ayağa kalktığında [`db/init.sql`](db/init.sql) içerisindeki **4 demo öğrenci hesabı**, **6 vitrin ilanı** ve **2 örnek mesaj** otomatik olarak yüklenir:

| Demo Alanı | Değer |
|---|---|
| **Demo E-posta** | `alicaner@itu.edu.tr` |
| **Demo Şifre** | `campus123` |
| **Diğer Seed Hesaplar** | `zeynep.demir@boun.edu.tr`, `mehmet.kaya@metu.edu.tr`, `elif.sahin@hacettepe.edu.tr` *(tümü `campus123`)* |

**Adım Adım Demo Senaryosu:**
1. **Giriş Yap:** `http://localhost:3000` adresinden demo hesabı (`alicaner@itu.edu.tr` / `campus123`) ile giriş yap veya yeni bir `.edu.tr` hesabı oluştur.
2. **İlan Vitrini & Filtreleme:** `ilanlar.html` sayfasında kategori filtrelerini (`?kategori=Kitap`), anlık arama çubuğunu ve **← Önceki / Sonraki →** sayfalama butonlarını incele.
3. **Yeni İlan Ekle:** Üst menüden **+ İlan Ekle**'ye (`detay.html#ilan-ekle`) tıkla, cihazından fotoğraf yükle ve ilanı yayınla.
4. **Detay & Satıcıya Mesaj:** İlan detay sayfasında (`detay.html?id=...`) satıcıya mesaj gönder.
5. **E-posta Doğrulama (Mailpit):** `http://localhost:8025` adresini açarak satıcıya ulaşan HTML bildirim e-postasını (veya Şifremi Unuttum 6 haneli doğrulama kodunu) doğrula.
6. **Profil Yönetimi:** **Profilim** (`profil.html`) sayfasından yayındaki ilanlarını görüntüle ve dilediğini kaldır.

---

## 🏗️ Sistem Mimarisi

Tüm servisler `campus-network` adlı izole Docker bridge ağı üzerinde çalışır. Tarayıcı tüm istekleri tek giriş noktasından (`http://localhost:3000`) Nginx'e iletir; Nginx statik HTML/CSS dosyalarını sunar ve `/api/*` isteklerini `backend:5000` servisine ters proxy (reverse proxy) olarak yönlendirir. Konteyner içi iletişimde `localhost` yerine Docker servis adları (`db`, `backend`, `mailpit`) kullanılır.

```mermaid
flowchart LR
    browser["Tarayıcı (http://localhost:3000)"]
    nginx["Frontend / Nginx (:3000 -> :80)<br/>Statik HTML+CSS & /api/* Ters Proxy"]
    backend["Backend API (Node.js / Express :5000)<br/>Auth, Listings, Messages, Rate Limiter"]
    db[("PostgreSQL 15 (db:5432)<br/>campus_db")]
    mailpit["Mailpit SMTP/Web (mailpit:1025 / :8025)<br/>E-posta Bildirim & Şifre Sıfırlama"]
    adminer["Adminer DB UI (:8080)<br/>Veritabanı Yönetim Arayüzü"]

    browser -->|"HTTP :3000"| nginx
    nginx -->|"/api/* Proxy"| backend
    backend -->|"pg.Pool (db:5432)"| db
    backend -->|"Nodemailer SMTP (mailpit:1025)"| mailpit
    adminer -->|"SQL (db:5432)"| db
```

---

## 🗄️ Veritabanı Şeması ve ER Diyagramı

Veritabanı şeması [`db/init.sql`](db/init.sql) dosyasında tanımlıdır ve 5 ilişkisel tablodan oluşur:
- **`users`**: Öğrenci hesapları (`LOWER(email) LIKE '%@%.edu.tr'` `CHECK` kısıtlaması ve `UNIQUE` e-posta).
- **`listings`**: İlanlar (`price >= 0` ve 4 sabit kategori `CHECK` kısıtlaması, `user_id` → `ON DELETE CASCADE`).
- **`messages`**: İlanlara gönderilen mesajlar (`listing_id` → `ON DELETE CASCADE`, `sender_id` → `ON DELETE SET NULL`).
- **`sessions`**: 24 saatlik oturum token'ları (`token UNIQUE`, `user_id` → `ON DELETE CASCADE`).
- **`password_resets`**: 6 haneli tek seferlik şifre sıfırlama talepleri (`email` ve `token` indeksli; `users.email` ile mantıksal olarak eşleşir).

```mermaid
erDiagram
    users {
        serial id PK
        varchar full_name "NOT NULL (100)"
        varchar email UK "NOT NULL, CHECK .edu.tr"
        varchar password_hash "NOT NULL (bcrypt)"
        timestamp created_at "DEFAULT NOW()"
    }

    listings {
        serial id PK
        int user_id FK "NOT NULL, ON DELETE CASCADE"
        varchar title "NOT NULL (200)"
        text description
        numeric price "NOT NULL, CHECK >= 0"
        varchar category "Elektronik|Kitap|Kiyafet|Diger"
        text image_url "URL veya Base64 Data URI"
        timestamp created_at "DEFAULT NOW()"
    }

    messages {
        serial id PK
        int listing_id FK "NOT NULL, ON DELETE CASCADE"
        int sender_id FK "ON DELETE SET NULL"
        varchar sender_name "NOT NULL (100)"
        varchar sender_email "NOT NULL (255)"
        text body "NOT NULL"
        timestamp created_at "DEFAULT NOW()"
    }

    sessions {
        serial id PK
        int user_id FK "NOT NULL, ON DELETE CASCADE"
        varchar token UK "NOT NULL (128)"
        timestamp expires_at "NOT NULL"
        timestamp created_at "DEFAULT NOW()"
    }

    password_resets {
        serial id PK
        varchar email "NOT NULL (indexed)"
        varchar token "NOT NULL (indexed)"
        timestamp expires_at "NOT NULL"
        timestamp created_at "DEFAULT NOW()"
    }

    users ||--o{ listings : "yayinlar"
    users ||--o{ sessions : "oturum_acar"
    users ||--o{ messages : "gonderir"
    listings ||--o{ messages : "mesaj_alir"
    users ||--o{ password_resets : "eposta_eslesmesi"
```

---

## 🛠️ Teknoloji Yığını ve Seçim Gerekçeleri

| Katman | Teknoloji | Sürüm / Yapılandırma | Seçim Gerekçesi |
|---|---|---|---|
| **Frontend** | HTML5, Vanilla JS, Tailwind CSS CDN | Harici build aracı yok + `animations.css` | Sıfır kurulum maliyeti, hızlı sayfa yükleme, ekip üyelerinin bağımsız sayfa geliştirebilmesi |
| **Ters Proxy & Web Sunucu** | Nginx | `nginx:alpine` | `/api/*` ters proxy, Gzip sıkıştırma, 10MB görsel gövde limiti ve tek port (`:3000`) erişimi |
| **Backend API** | Node.js & Express.js | `node:20-alpine`, `express ^4.21.0` | Hafif, asenkron I/O dostu REST API geliştirme ve zengin middleware ekosistemi |
| **Veritabanı** | PostgreSQL | `postgres:15-alpine`, `pg ^8.13.0` | Güçlü ACID garantisi, `CHECK`/FK kısıtlamaları, indeksleme ve parametreli sorgu güvenliği |
| **Kimlik Doğrulama** | `bcrypt` + `crypto` | `bcrypt ^5.1.1` (10 rounds) | Tuzlanmış tek yönlü şifre hashleme ve yüksek entropili (`randomBytes(32)`) oturum token'ları |
| **E-posta (SMTP)** | Nodemailer + Mailpit | `nodemailer ^6.9.15`, `axllent/mailpit` | Yerel/demo ortamında gerçek SMTP yapılandırmasına gerek kalmadan e-posta akışının görsel testi |
| **Güvenlik & Rate Limit** | `express-rate-limit` & Özel Middleware | `rateLimiter.js` (2 kademeli) | Brute-force ve spam saldırılarına karşı IP bazlı istek sınırlama (`HTTP 429`) |
| **Orkestrasyon & CI** | Docker Compose & GitHub Actions | 5 servis + `ci.yml` | Her geliştirici makinesinde birebir aynı çalışma ortamı ve otomatik PR sözdizimi/build testi |
| **Statik Kod & Güvenlik Analizi** | SonarQube Community (Docker) | `docker-compose.sonar.yml` | Kod kokuları, güvenlik açıkları ve OWASP bulgularının otomatik denetimi |

---

## 🔒 Güvenlik Mimarisi ve SonarQube Statik Analizi

CampusShare, çok katmanlı savunma (defense-in-depth) yaklaşımıyla tasarlanmıştır:
- **SQL Injection Koruması:** Tüm PostgreSQL sorguları parametreli (`$1`, `$2`, ...) şekilde çalıştırılır; ham string birleştirme yapılmaz.
- **Şifre & Oturum Güvenliği:** Parolalar `bcrypt` (cost factor: 10) ile hashlenir; oturum token'ları `crypto.randomBytes(32)` ile üretilir, 24 saat sonunda otomatik geçersiz kılınır.
- **Çift Katmanlı Kurumsal Doğrulama:** `.edu.tr` e-posta kuralı hem istemci/API seviyesinde hem de PostgreSQL `users_email_edu_tr` `CHECK` kısıtlamasında zorunlu tutulur.
- **İki Kademeli Rate Limiting:** Genel API için 15 dakikada 200 istek, hassas kimlik doğrulama ve mesajlaşma rotaları için 15 dakikada 20 istek sınırı (`HTTP 429 Too Many Requests`).
- **Ayrıntılı Güvenlik Raporu:** Yapılan güvenlik taraması, bulgular ve uygulanan iyileştirmeler için [`docs/guvenlik-raporu.md`](docs/guvenlik-raporu.md) dosyasına bakınız.

### SonarQube Docker ile Yerel Statik Kod & Güvenlik Analizi
Proje, izole bir SonarQube analiz yapılandırması ([`docker-compose.sonar.yml`](docker-compose.sonar.yml) ve [`sonar-project.properties`](sonar-project.properties)) içerir:

```bash
# 1. SonarQube sunucusunu ayağa kaldır (http://localhost:9000)
docker compose -f docker-compose.sonar.yml up -d

# 2. SonarQube arayüzünden token oluşturduktan sonra taramayı başlat
docker run --rm --network host \
  -e SONAR_HOST_URL="http://localhost:9000" \
  -e SONAR_TOKEN="<SONARQUBE_TOKEN>" \
  -v "${PWD}:/usr/src" \
  sonarsource/sonar-scanner-cli
```

---

## 🚀 Kurulum ve Ortam Değişkenleri

### Ön Koşullar
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (veya Docker Engine + Docker Compose v2) kurulu ve çalışır durumda olmalıdır.

### Adım Adım Kurulum

```bash
# 1. Repoyu klonla
git clone https://github.com/aslan-droid/campus-share.git
cd campus-share

# 2. Ortam değişkenleri şablonunu kopyala (opsiyonel — varsayılanlar docker-compose.yml'de tanımlıdır)
cp .env.example .env

# 3. Tüm konteynerleri build ederek arka planda başlat
docker compose up -d --build

# 4. Logları izle
docker compose logs -f
```

### Temiz Sıfırlama (Veritabanını Seed Verileriyle Yeniden Başlatma)

```bash
docker compose down -v && docker compose up -d --build
```

### Ortam Değişkenleri (`.env.example`)

| Değişken | Varsayılan Değer | Açıklama |
|---|---|---|
| `PORT` | `5000` | Backend Express sunucu portu |
| `NODE_ENV` | `development` | Çalışma ortamı (`development` / `production`) |
| `FRONTEND_URL` | `http://localhost:3000` | İstemci arayüz adresi |
| `DB_HOST` / `DB_PORT` | `db` / `5432` | Docker bridge PostgreSQL servis adı ve portu |
| `DB_USER` / `DB_PASSWORD` / `DB_NAME` | `postgres` / `campus_pass` / `campus_db` | PostgreSQL kimlik bilgileri |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_FROM` | `mailpit` / `1025` / `noreply@campusshare.edu.tr` | Mailpit SMTP bağlantı ayarları |
| `SESSION_SECRET` / `SESSION_HOURS` | `degistir_bunu_...` / `24` | Oturum gizli anahtarı ve geçerlilik süresi (saat) |

### Çalışan Servisler & Portlar

| Servis | Erişim Adresi | Açıklama |
|---|---|---|
| **Frontend + Nginx Proxy** | http://localhost:3000 | Statik arayüz + `/api/*` ters proxy |
| **Backend REST API** | http://localhost:5000 | Node.js / Express API ([`docs/api.md`](docs/api.md)) |
| **Mailpit (E-posta Kutusu)** | http://localhost:8025 | Satıcı mesajı ve şifre sıfırlama e-postaları |
| **Adminer (DB Arayüzü)** | http://localhost:8080 | PostgreSQL UI (`Sunucu: db`, `Kullanıcı: postgres`, `Şifre: campus_pass`, `DB: campus_db`) |
| **PostgreSQL** | `localhost:5432` | İlişkisel veritabanı (`campus_db`) |

---

## 📁 Klasör Yapısı ve Dokümantasyon Bağlantıları

```
campus-share/
├── .github/workflows/ci.yml      # GitHub Actions CI pipeline (backend-test + docker-test)
├── docker-compose.yml            # 5 servislik ana Docker orkestrasyonu
├── docker-compose.sonar.yml      # SonarQube statik analiz konteyner yapılandırması
├── sonar-project.properties      # SonarScanner proje yapılandırması
├── .env.example                  # Ortam değişkenleri şablonu
├── README.md                     # Proje kurulum, mimari ve akademik dokümantasyon
├── GOREVLER.md                   # 5 haftalık görev dağılımı ve dosya sahipliği kuralları
├── nginx/
│   └── nginx.conf                # Nginx ters proxy, Gzip ve 10MB gövde limiti
├── backend/
│   ├── Dockerfile                # node:20-alpine imajı
│   ├── package.json              # Express, pg, bcrypt, nodemailer, express-rate-limit
│   └── src/
│       ├── server.js             # Express sunucusu, CORS, Rate Limiter, hata yakalayıcı
│       ├── db.js                 # PostgreSQL bağlantı havuzu (pg.Pool)
│       ├── middleware/
│       │   ├── auth.js           # Bearer token oturum doğrulama middleware'i
│       │   └── rateLimiter.js    # İki kademeli aşırı istek koruması
│       └── routes/
│           ├── auth.js           # Register, login, me, logout, forgot/reset-password
│           ├── listings.js       # İlan CRUD, sayfalama, kullanıcı ilanları
│           └── messages.js       # Mesajlaşma ve Mailpit SMTP e-posta bildirimi
├── frontend/
│   └── public/
│       ├── animations.css        # Scroll-reveal ve kayan kart animasyonları (Hafta 5)
│       ├── index.html            # .edu.tr giriş, kayıt ve şifre sıfırlama
│       ├── ilanlar.html          # İlan vitrini, arama, URL kategori filtresi, sayfalama
│       ├── detay.html            # Dinamik ilan detayı, fotoğraf yükleme ve mesaj kutusu
│       └── profil.html           # Kullanıcı profili ve kendi ilanlarını yönetme
├── db/
│   └── init.sql                  # PostgreSQL şeması, kısıtlamalar, indeksler ve seed verileri
└── docs/
    ├── api.md                    # Kapsamlı REST API dokümantasyonu (cURL & JSON örnekleri)
    ├── guvenlik-raporu.md        # Güvenlik denetimi ve SonarQube analiz raporu
    ├── katki-raporu.md           # Ekip katkı raporu (Git geçmişi & haftalık teslimatlar)
    └── raporlar/                 # Haftalık bireysel ilerleme raporları
        ├── cuma.md
        ├── arda.md
        ├── alicaner.md
        ├── gamze.md
        └── fatih.md
```

### Temel Dokümantasyon Bağlantıları
- 📘 **REST API Dokümantasyonu:** [`docs/api.md`](docs/api.md)
- 📊 **Ekip Katkı Raporu:** [`docs/katki-raporu.md`](docs/katki-raporu.md)
- 🛡️ **Güvenlik ve SonarQube Raporu:** [`docs/guvenlik-raporu.md`](docs/guvenlik-raporu.md)
- 📋 **Görev Dağılımı & Erişim Kuralları:** [`GOREVLER.md`](GOREVLER.md)

---

## 👥 Ekip, Roller ve Katkı Raporu

| İsim | Rol | Ana Sorumluluk | Haftalık Rapor |
|---|---|---|---|
| **Cuma Aslan** | DevOps & Koordinasyon | Docker Compose, Nginx ters proxy, CI, SonarQube, dokümantasyon | [`cuma.md`](docs/raporlar/cuma.md) |
| **Arda Taha** | Backend API | Express REST API, sayfalama, Rate Limiting, Mailpit SMTP, `docs/api.md` | [`arda.md`](docs/raporlar/arda.md) |
| **Ali Caner Alun** | DB, Auth, Profil & Animasyon | PostgreSQL şeması/seed, auth middleware, şifre sıfırlama, `index.html`, `profil.html`, `animations.css` | [`alicaner.md`](docs/raporlar/alicaner.md) |
| **Gamzenur Kara** | İlan Vitrini | `ilanlar.html`, URL kategori filtreleme, anlık arama, sayfalama UI | [`gamze.md`](docs/raporlar/gamze.md) |
| **Fatih Tatar** | Detay & Mesaj | `detay.html`, dinamik ilan detayı, cihazdan fotoğraf yükleme, mesaj formu | [`fatih.md`](docs/raporlar/fatih.md) |

> Üye bazlı commit/PR istatistikleri ve ayrıntılı haftalık teslimat dökümü için [**Ekip Katkı Raporu (`docs/katki-raporu.md`)**](docs/katki-raporu.md) belgesini inceleyiniz.

---

## 🤖 Yapay Zeka Araçları Kullanım Beyanı (Google Antigravity)

Bu projenin geliştirme, kod gözden geçirme, hata ayıklama, güvenlik analizi ve dokümantasyon süreçlerinde **Google Antigravity** yapay zeka destekli geliştirme ortamından yardımcı araç olarak yararlanılmıştır.

- **Neden Collaborator Değil?** GitHub yalnızca gerçek kullanıcı hesaplarının Collaborator olarak eklenmesine izin verdiğinden, bir yapay zeka aracı olan Google Antigravity GitHub Collaborators listesine eklenememektedir.
- **Şeffaf Belgeleme:** Yapay zeka desteği, standart `Co-authored-by` commit satırları, bu bölüm ve [`docs/katki-raporu.md`](docs/katki-raporu.md) içerisindeki resmi beyan ile açıkça belgelenmiştir.
- **İnsan Denetimi:** Tüm mimari tasarım kararları, kod incelemeleri, güvenlik doğrulamaları ve testler 5 kişilik proje ekibi tarafından bizzat yürütülmüş ve onaylanmıştır.

# 🎓 CampusShare

Üniversite öğrencilerinin `.edu.tr` uzantılı kurumsal e-posta adresleriyle giriş yaparak kampüs içinde ikinci el eşya, ders kitabı ve elektronik ilanları paylaşabildiği, satıcılara mesaj gönderebildiği tam yığın (full-stack) web platformu.

---

## 📋 Proje Özeti & Özellikler

- **Kurumsal Kimlik Doğrulama:** Yalnızca `.edu.tr` uzantılı e-postalarla kayıt/giriş, `bcrypt` şifre hashleme, oturum token yönetimi ve Mailpit üzerinden **Şifremi Unuttum** akışı.
- **İlan Vitrini (`ilanlar.html`):** Kategori filtreleme (`?kategori=Kitap`), başlığa göre anlık arama, sunucu taraflı sayfalama (`?page=&limit=`) ve mobil uyumlu kart tasarımı.
- **İlan Detay, Ekleme & Mesajlaşma (`detay.html`):** Dinamik ilan detayları (`?id=`), cihazdan sürükle-bırak Base64 fotoğraf yükleme ve satıcıya mesaj gönderildiğinde Mailpit üzerinden e-posta bildirimi.
- **Kullanıcı Profili (`profil.html`):** Doğrulanmış öğrenci kartı, kullanıcının kendi yayındaki ilanları ve onaylı ilan silme.
- **Güvenlik & Altyapı:** İki kademeli Rate Limiting (`429`), Nginx ters proxy (`/api/*` → `backend:5000`), PostgreSQL 15 seed verileri ve GitHub Actions CI pipeline.

---

## 🚀 Kurulum (Tek Komutla Başlatma)

### Ön Koşullar
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) kurulu ve çalışır durumda olmalı

### Servisleri Sıfırdan Başlat

```bash
# 1. Repoyu klonla
git clone https://github.com/aslan-droid/campus-share.git
cd campus-share

# 2. (Opsiyonel) Ortam değişkenleri şablonunu incele
cp .env.example .env

# 3. Tüm konteynerleri build ederek arka planda ayağa kaldır
docker compose up -d --build

# 4. Logları izle
docker compose logs -f
```

### Temiz Yeniden Başlatma (Veritabanını Seed Verilerle Sıfırlama)

```bash
docker compose down -v && docker compose up -d --build
```

---

## 🌐 Servisler & Portlar

| Servis | URL | Açıklama |
|---|---|---|
| **Frontend + Nginx Proxy** | http://localhost:3000 | Statik HTML + `/api/*` ters proxy |
| **Backend API** | http://localhost:5000 | Node.js / Express REST API ([API Dokümantasyonu](docs/api.md)) |
| **Mailpit (E-posta)** | http://localhost:8025 | Satıcı mesajı ve şifre sıfırlama e-posta kutusu |
| **Adminer (DB UI)** | http://localhost:8080 | PostgreSQL yönetim arayüzü (`Sunucu: db`, `Kullanıcı: postgres`, `Şifre: campus_pass`, `DB: campus_db`) |
| **PostgreSQL** | `localhost:5432` | Veritabanı (`campus_db`) |

---

## 🎯 Sunum & Demo Akışı

Veritabanı ilk ayağa kalktığında `db/init.sql` içerisindeki hazır örnek kullanıcılar ve 6 adet vitrin ilanı otomatik yüklenir:

- **Demo E-posta:** `alicaner@itu.edu.tr`
- **Demo Şifre:** `campus123`

1. **Giriş Yap:** `http://localhost:3000` adresinden demo hesabı ile giriş yap (veya yeni `.edu.tr` hesabı oluştur).
2. **İlan Ekle:** Üst menüden **+ İlan Ekle**'ye tıkla, cihazından bir fotoğraf seç ve yeni ilan yayınla.
3. **Vitrin & Arama:** `ilanlar.html` sayfasında kategori filtrelerini (`?kategori=Kitap`), canlı aramayı ve **Önceki / Sonraki** sayfalama butonlarını test et.
4. **Detay & Mesaj:** Bir ilanın detayına gir (`detay.html?id=...`) ve satıcıya mesaj gönder.
5. **E-posta Doğrulama:** `http://localhost:8025` (Mailpit) panelini açıp satıcıya düşen bildirim e-postasını incele.
6. **Profil Yönetimi:** **👤 Profilim** (`profil.html`) sayfasından yayındaki ilanlarını gör ve dilediğini kaldır.

---

## 🏗️ Bridge Network & Nginx Ters Proxy Mimarisi

Tüm servisler `campus-network` adlı Docker bridge ağı üzerinden haberleşir. Tarayıcı tüm istekleri tek kapıdan (`localhost:3000`) Nginx'e gönderir; Nginx `/api/*` isteklerini `backend:5000` servisine yönlendirir:

```
Tarayıcı (http://localhost:3000)
          │
          ▼
┌───────────────────────────────────────────────────────────┐
│                   campus-network (bridge)                 │
│                                                           │
│   ┌──────────────┐   /api/*   ┌──────────┐   ┌────────┐   │
│   │   frontend   │───────────▶│ backend  │──▶│   db   │   │
│   │ Nginx :3000  │            │  :5000   │   │ :5432  │   │
│   └──────────────┘            └────┬─────┘   └────▲───┘   │
│                                    │              │       │
│                           SMTP :1025              │       │
│                                    ▼              │       │
│                              ┌──────────┐   ┌─────┴────┐  │
│                              │ mailpit  │   │ adminer  │  │
│                              │  :8025   │   │  :8080   │  │
│                              └──────────┘   └──────────┘  │
└───────────────────────────────────────────────────────────┘
```

> **Kural:** Konteyner içi iletişimde `localhost` yerine Docker servis adları (`db`, `backend`, `mailpit`) kullanılır.

---

## 📁 Klasör Yapısı

```
campus-share/
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── docker-compose.yml         # 5 servislik Docker orkestrasyonu
├── .env.example               # Ortam değişkenleri şablonu
├── README.md                  # Proje kurulum ve mimari kılavuzu
├── GOREVLER.md                # 4 haftalık görev dağılımı ve erişim kuralları
├── nginx/
│   └── nginx.conf             # Nginx ters proxy ve 10MB gövde limiti
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js          # Express sunucusu, CORS, Rate Limiter, rotalar
│       ├── db.js              # PostgreSQL bağlantı havuzu
│       ├── middleware/
│       │   ├── auth.js        # Bearer token oturum doğrulama
│       │   └── rateLimiter.js # İki kademeli aşırı istek koruması
│       └── routes/
│           ├── auth.js        # Kayıt, giriş, me, logout, şifre sıfırlama
│           ├── listings.js    # İlan CRUD, sayfalama, kullanıcı ilanları
│           └── messages.js    # Mesajlaşma ve Mailpit SMTP e-posta
├── frontend/
│   └── public/
│       ├── index.html         # .edu.tr giriş, kayıt ve şifre sıfırlama
│       ├── ilanlar.html       # İlan vitrini, arama, filtre ve sayfalama
│       ├── detay.html         # İlan detayı, fotoğraf yükleme ve mesaj kutusu
│       └── profil.html        # Kullanıcı profili ve kendi ilanlarını yönetme
├── db/
│   └── init.sql               # PostgreSQL şeması, indeksler ve seed verileri
└── docs/
    ├── api.md                 # Kapsamlı REST API dokümantasyonu
    └── raporlar/              # Haftalık ekip raporları
        ├── cuma.md
        ├── arda.md
        ├── alicaner.md
        ├── gamze.md
        └── fatih.md
```

---

## 👥 Ekip & Roller

| İsim | Rol | Sorumluluk |
|---|---|---|
| **Cuma** | DevOps | Docker Compose, Nginx ters proxy, GitHub Actions CI, dokümantasyon |
| **Arda** | Backend API | Node.js/Express REST API, sayfalama, Rate Limiting, Mailpit SMTP, `docs/api.md` |
| **Ali Caner** | DB & Auth & Profil | PostgreSQL şeması/seed verileri, auth middleware, şifre sıfırlama, `index.html`, `profil.html` |
| **Gamze** | İlan Vitrini | `ilanlar.html`, kategori filtreleme, anlık arama, sayfalama UI |
| **Fatih** | Detay & Mesaj | `detay.html`, dinamik ilan detayı, cihazdan fotoğraf yükleme, mesaj formu |

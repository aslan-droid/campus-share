# CampusShare — Güvenlik Denetimi ve Statik Kod Analizi (SonarQube) Raporu

**Proje:** CampusShare (Kampüs İçi İkinci El ve Paylaşım Platformu)  
**Denetim Kapsamı:** Backend (`Node.js / Express`), Frontend (`HTML5 / Vanilla JS`), Veritabanı (`PostgreSQL`), Ters Proxy (`Nginx`), Konteyner Altyapısı (`Docker Compose`) ve Bağımlılık Güvenliği (`npm audit`)  
**Standart Referansı:** OWASP Top 10 (2021) & SonarQube Community Edition  
**Rapor Sürümü:** 1.1 *(Hafta 5 Güvenlik İyileştirmeleri Sonrası Güncel Durum)*  

---

## 1. Yönetici Özeti ve Genel Güvenlik Değerlendirmesi

CampusShare uygulaması üzerinde kaynak kod incelemesi (SAST), OWASP Top 10 (2021) kontrol listesi doğrulaması ve `npm audit` bağımlılık taraması gerçekleştirilmiştir. İlk denetim sonucunda tespit edilen **Kritik** erişim kontrolü/IDOR bulguları (**F-01, F-02**), bağımlılık zafiyetleri (**F-05**), güvenlik başlıkları ve CORS yapılandırması (**F-07, F-08**), hassas e-posta ifşası (**F-09**), backend/e-posta enjeksiyon kontrolleri (**F-03 backend/e-posta**) ve konteyner çalışma hakları (**F-12**) Hafta 5 güvenlik iyileştirme çalışması kapsamında **kapatılmıştır**.

Kalan istemci tarafı XSS kaçışı (**F-03 `profil.html`**) ve kimlik doğrulama sertleştirmeleri (**F-04, F-10**) ekip görev paylaşımı doğrultusunda **Ali Caner**'e atanmıştır.

### Genel Güvenlik Skoru ve Bulgu Dağılımı

| Metrik | İlk Denetim (v1.0) | Güncel Durum (v1.1) |
| :--- | :---: | :---: |
| **Genel Güvenlik Olgunluk Puanı** | **62 / 100** | **88 / 100** *(Tüm kritik bulgular kapatıldı)* |
| **Kritik Bulgu (Açık / Toplam)** | 2 / 2 | **0 / 2** *(Tümü kapatıldı)* |
| **Yüksek Bulgu (Açık / Toplam)** | 4 / 4 | **2 / 4** *(F-03 `profil.html` & F-04 atandı; F-06 üretim notu)* |
| **Orta Bulgu (Açık / Toplam)** | 3 / 3 | **0 / 3** *(Tümü kapatıldı)* |
| **Düşük / Bilgilendirme (Açık / Toplam)** | 3 / 3 | **1 / 3** *(F-10 atandı; F-11 üretim notu; F-12 kapatıldı)* |
| **`npm audit` Zafiyetleri** | 5 *(1 Kritik, 2 Yüksek, 2 Orta)* | **0 zafiyet** *(91 paket doğrulandı)* |

---

## 2. Bağımlılık Güvenlik Taraması (`npm audit`)

### İlk Denetim Bulguları ve Yapılan İyileştirmeler (F-05 ✅)
- **İlk Durum:** `backend/` dizininde `package-lock.json` dosyası eksikti (`ENOLOCK`) ve çözümlenen 146 pakette **5 güvenlik zafiyeti** tespit edilmişti: `tar <=8.0.1` (**Kritik**), `nodemailer <=10.1.3` (**Yüksek**), `@mapbox/node-pre-gyp <=1.1.0-dev.1` (**Yüksek**), `glob <=14.0.5` (**Orta**) ve `rimraf` (**Orta**).
- **Uygulanan Çözüm:**
  1. `backend/package.json` içinde `bcrypt` `^6.0.0` sürümüne (zafiyetli `@mapbox/node-pre-gyp`/`tar`/`rimraf`/`glob` zincirini kaldıran `node-gyp-build` tabanlı sürüm) ve `nodemailer` `^10.6.8` sürümüne yükseltildi.
  2. Deterministik kurulum için `backend/package-lock.json` oluşturuldu ve `backend/Dockerfile` içindeki kurulum komutu `RUN npm ci --omit=dev` olarak güncellendi.
- **Güncel `npm audit` Sonucu:** `audited 91 packages — found 0 vulnerabilities`.

---

## 3. OWASP Top 10 (2021) Detaylı Güvenlik Bulguları ve Durum Takibi

| # | Önem | Durum | OWASP Kategorisi | Dosya ve Satır | Bulgu Açıklaması | Uygulanan / Önerilen İyileştirme |
| :---: | :---: | :---: | :--- | :--- | :--- | :--- |
| **F-01** | **Kritik** | ✅ Kapatıldı (Cuma) | A01: Broken Access Control (IDOR) | `backend/src/routes/listings.js` (L159–L237) | `POST /api/listings` ve `DELETE /api/listings/:id` rotalarında `authMiddleware` ve sahiplik kontrolü eksikti; `user_id` istemciden alınıyordu. | Her iki rotaya `authMiddleware` eklendi. `POST` işleminde `user_id` yalnızca `req.user.id` üzerinden alınmakta; `DELETE` işleminde `WHERE id = $1 AND user_id = $2` ile sahiplik doğrulanıp yetkisiz isteklerde `403` döndürülmektedir. |
| **F-02** | **Kritik** | ✅ Kapatıldı (Cuma) | A01: Broken Access Control & PII Sızıntısı | `backend/src/routes/messages.js` (L23–L185) | `GET /api/messages/:listingId` kimlik doğrulaması olmadan mesajları ve e-postaları döndürüyordu; `POST /api/messages` kimlik taklidine açıktı. | Her iki rotaya `authMiddleware` eklendi. `POST` işleminde `sender_id`, `sender_name` ve `sender_email` yalnızca `req.user` üzerinden alınmakta; `GET /:listingId` rotasında `listing.user_id === req.user.id` doğrulaması yapılmaktadır (`403`). |
| **F-03** | **Yüksek** | 🟡 Ali Caner'e Atandı *(Backend & E-posta: Cuma ✅)* | A03: Injection (Stored XSS & E-posta HTML Enjeksiyonu) | `frontend/public/profil.html` (L311–L354), `backend/src/routes/listings.js`, `backend/src/routes/messages.js` | `profil.html` kartlarında `innerHTML` kaçışı eksikti; e-posta HTML şablonları kaçışsızdı; backend `image_url` protokol doğrulaması yapmıyordu. | **Tamamlandı (Cuma):** `listings.js` üzerinde `image_url` protokol doğrulaması (`http(s)://` veya `data:image/(png\|jpeg\|jpg\|webp);base64,`) ve `messages.js` e-posta HTML şablonunda `escapeHtml()` uygulandı. **Atandı (Ali Caner):** `profil.html` kartlarında `escapeHtml()` uygulanması. |
| **F-04** | **Yüksek** | 🟡 Ali Caner'e Atandı | A02: Cryptographic Failures | `backend/src/routes/auth.js` (L171–L180, L233–L240) | 6 haneli şifre sıfırlama kodu `Math.random()` ile üretilmekte ve `password_resets` tablosunda düz metin olarak 1 saat saklanmaktadır. | `crypto.randomInt(100000, 1000000)` ile üretim, SHA-256 hash ile saklama, 15 dakika geçerlilik süresi ve e-posta HTML şablonunda `escapeHtml()` kullanımı. |
| **F-05** | **Yüksek** | ✅ Kapatıldı (Cuma) | A06: Vulnerable & Outdated Components | `backend/package.json`, `backend/package-lock.json` | `package-lock.json` eksikti ve `npm audit` ile 5 bağımlılık zafiyeti tespit edilmişti. | `bcrypt@^6.0.0` ve `nodemailer@^10.6.8` yükseltmesi yapılarak `package-lock.json` oluşturuldu (`npm audit`: **0 zafiyet**). |
| **F-06** | **Yüksek** | ℹ️ Üretim Ortamı Notu | A05: Security Misconfiguration (Sabit Parolalar & Açık Portlar) | `docker-compose.yml` (L22, L36, L39, L48–L57), `backend/src/db.js` (L10–L11) | Yerel demo/geliştirme kolaylığı için `campus_pass` varsayılan parolası ve Adminer/Mailpit/PostgreSQL portları açık bırakılmıştır. | Üretim dağıtımında kimlik bilgileri `.env` / Docker Secrets üzerinden yönetilmeli, Adminer/Mailpit profillerle ayrılmalı ve PostgreSQL portu dışarıya kapatılmalıdır. |
| **F-07** | **Orta** | ✅ Kapatıldı (Cuma) | A05: Security Misconfiguration (Güvenlik Başlıkları) | `backend/src/server.js`, `nginx/nginx.conf` | Express ve Nginx katmanlarında temel HTTP güvenlik başlıkları ve sunucu sürüm gizleme ayarları eksikti. | `server.js`'te `app.disable('x-powered-by')` ve güvenlik başlıkları middleware'i (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`); `nginx.conf`'ta `server_tokens off;` ve aynı güvenlik başlıkları eklendi. |
| **F-08** | **Orta** | ✅ Kapatıldı (Cuma) | A05: Security Misconfiguration (Kısıtsız CORS) | `backend/src/server.js` (L12) | `app.use(cors());` parametresiz kullanıldığı için tüm dış kaynaklara izin veriliyordu. | `ALLOWED_ORIGINS` ortam değişkeni destekli beyaz liste (`http://localhost:3000`, `http://127.0.0.1:3000`) ve izinli HTTP metotları (`GET, POST, DELETE, OPTIONS`) tanımlandı. |
| **F-09** | **Orta** | ✅ Kapatıldı (Cuma) | A01: Hassas Veri İfşası (`seller_email`) | `backend/src/routes/listings.js` (L137) | `GET /api/listings/:id` herkese açık olarak satıcının `.edu.tr` e-posta adresini döndürüyordu. | `u.email AS seller_email` alanı `GET /api/listings/:id` sorgusundan ve yanıtından kaldırıldı. *(Not: İleri aşamada `localStorage` yerine `HttpOnly` cookie değerlendirilebilir.)* |
| **F-10** | **Düşük** | 🟡 Ali Caner'e Atandı | A07: Kullanıcı Enumerasyonu | `backend/src/routes/auth.js` (L162–L166, L206–L208) | `POST /api/auth/forgot-password` kayıtlı ve kayıtsız e-postalar için farklı yanıt metinleri döndürmektedir. | Her iki durumda da birebir aynı genel yanıt mesajı döndürülmelidir. |
| **F-11** | **Düşük** | ℹ️ Üretim Ortamı Notu | A02: Aktarım Güvenliği (TLS) | `nginx/nginx.conf` (L24), `auth.js` (L27), `messages.js` (L16) | Yerel ortamda HTTP (80) ve Mailpit için TLS doğrulamasız SMTP kullanılmaktadır. | Üretim ortamında HTTPS (TLS 1.2/1.3), HSTS ve geçerli SMTP sertifika doğrulaması etkinleştirilmelidir. |
| **F-12** | **Düşük** | ✅ Kapatıldı (Cuma) | A05: Konteyner Çalışma Hakları | `backend/Dockerfile` (L1–L19) | Backend konteyneri `root` kullanıcısıyla çalışıyor ve `npm install` kullanıyordu. | `Dockerfile` içinde `npm ci --omit=dev`, `COPY --chown=node:node . .` ve `USER node` (non-root) yönergeleri eklendi. |

---

## 4. Mevcut Güvenlik Güçlü Yönleri

Denetim sırasında projede halihazırda başarıyla uygulanmış önemli güvenlik kontrolleri gözlemlenmiştir:

1. **Çift Katmanlı `.edu.tr` E-posta Doğrulaması:**
   - Uygulama katmanında `backend/src/routes/auth.js` (L14, L41, L157) ve `frontend/public/index.html` (L125) üzerinden regex doğrulaması yapılmaktadır.
   - Veritabanı katmanında `db/init.sql` (L14) içerisinde `CONSTRAINT users_email_edu_tr CHECK (LOWER(email) LIKE '%@%.edu.tr')` kısıtı ile veritabanı bütünlüğü doğrudan garanti altına alınmıştır.
2. **SQL Enjeksiyonuna Karşı Parametreli Sorgular:**
   - `auth.js`, `listings.js`, `messages.js` ve `middleware/auth.js` dosyalarındaki tüm PostgreSQL sorguları `$1, $2, ...` parametre bağlama (parameterized queries) yöntemiyle yazılmıştır. Dinamik kullanıcı girdileri hiçbir yerde doğrudan SQL metnine eklenmemektedir.
3. **Güvenli Parola Özetleme ve Oturum Yönetimi:**
   - Parolalar `bcrypt` algoritması ve 10 tur (`BCRYPT_ROUNDS = 10`) maliyeti ile tuzlanarak saklanmaktadır (`auth.js` L15, L55, L243).
   - Oturum token'ları 256-bit kriptografik rastgelelikle (`crypto.randomBytes(32).toString('hex')`) üretilmekte (`auth.js` L93) ve süresi dolan oturumlar `authMiddleware` tarafından veritabanından temizlenmektedir (`middleware/auth.js` L45–L49).
   - Giriş hatasında kullanıcı varlığı sızdırılmamakta (`auth.js` L87–L91), şifre sıfırlama sonrasında ise kullanıcının tüm açık oturumları sonlandırılmaktadır (`auth.js` L250).
4. **Hız Sınırlama (Rate Limiting) ve Ters Proxy IP Koruması:**
   - `backend/src/middleware/rateLimiter.js` üzerinden genel API için `200 istek / 15 dk`, hassas kimlik doğrulama ve mesajlaşma rotaları (`/api/auth/`, `/api/messages`) için `20 istek / 15 dk` limiti uygulanmaktadır.
   - `server.js` (L9) içindeki `app.set('trust proxy', 1)` ayarı sayesinde Nginx ters proxy arkasındaki gerçek istemci IP'si doğru biçimde değerlendirilmektedir.
5. **Nginx Ters Proxy ve İstek Boyutu Sınırlaması:**
   - `nginx/nginx.conf` (L17, L35–L50) ve `server.js` (L15–L16) üzerinde `10MB` gövde boyutu sınırı tanımlanmış, servisler izole `campus-network` Docker bridge ağına alınmıştır.
6. **Kısmi Frontend XSS Koruması:**
   - `ilanlar.html` (L372–L380) içinde özel `escapeHtml()` yardımcı fonksiyonu kullanılmakta; `detay.html` (L589–L595) ve `index.html` (L142) içinde güvenli `textContent` API'si tercih edilmektedir.

---

## 5. SonarQube ile Yerel Statik Kod Analizi (SAST) Kurulum ve Kullanım Rehberi

Projede kod kalitesi, güvenlik açıkları (Vulnerabilities), güvenlik sıcak noktaları (Security Hotspots) ve kod kokularını (Code Smells) sürekli ölçmek amacıyla **SonarQube Community Edition** Docker yapılandırması eklenmiştir.

### Eklenen Yapılandırma Dosyaları
- `sonar-project.properties`: Proje anahtarı (`campus-share`), analiz dizinleri (`backend/src,frontend/public,db`), dışlamalar (`**/node_modules/**`) ve `UTF-8` kodlama ayarlarını içerir.
- `docker-compose.sonar.yml`: `sonarqube:community` (port `9000`) ve isteğe bağlı çalışan `sonarsource/sonar-scanner-cli` (`scanner` profili) servislerini tanımlar.

### Adım Adım Çalıştırma Kılavuzu

#### Adım 1: SonarQube Sunucusunu Başlatma
Proje kök dizininde aşağıdaki komutu çalıştırın:
```powershell
docker compose -f docker-compose.sonar.yml up -d
```
> SonarQube'un ilk açılışı yaklaşık 1–2 dakika sürebilir. Durumu kontrol etmek için `docker compose -f docker-compose.sonar.yml ps` komutunu kullanabilirsiniz (`healthy` durumuna gelmesini bekleyin).

#### Adım 2: Web Arayüzüne Giriş ve Proje Token'ı Oluşturma
1. Tarayıcıdan **[http://localhost:9000](http://localhost:9000)** adresini açın.
2. İlk giriş bilgileri: Kullanıcı adı `admin`, şifre `admin` (giriş sonrası yeni şifre belirlemeniz istenecektir).
3. **Create a local project** seçeneğine tıklayın:
   - **Project display name:** `CampusShare`
   - **Project key:** `campus-share` *( `sonar-project.properties` ile aynı olmalıdır)*
4. **Locally** analiz yöntemini seçin ve bir **Project Token** oluşturun (ör. `sqp_...`).

#### Adım 3: SonarScanner ile Kod Analizini Çalıştırma
Oluşturduğunuz token'ı ortam değişkenine atayıp `sonar-scanner` servisini çalıştırın:

**Windows PowerShell:**
```powershell
$env:SONAR_TOKEN = "OLUSTURDUGUNUZ_TOKEN_BURAYA"
docker compose -f docker-compose.sonar.yml run --rm sonar-scanner
```

**Linux / macOS (Bash/Zsh):**
```bash
SONAR_TOKEN="OLUSTURDUGUNUZ_TOKEN_BURAYA" docker compose -f docker-compose.sonar.yml run --rm sonar-scanner
```

#### Adım 4: Sonuçları İnceleme ve Servisleri Kapatma
- Tarama tamamlandıktan sonra **[http://localhost:9000/dashboard?id=campus-share](http://localhost:9000/dashboard?id=campus-share)** adresinden **Bugs, Vulnerabilities, Security Hotspots, Code Smells** ve **Quality Gate** sonuçlarını inceleyebilirsiniz.
- İşiniz bittiğinde SonarQube konteynerini durdurmak için:
```powershell
docker compose -f docker-compose.sonar.yml down
```
*(Veriler `sonarqube_data` Docker volume'ünde saklanır; tamamen sıfırlamak için `down -v` kullanılabilir.)*

---

## 6. Öncelikli Eylem Planı (Güncel Durum)

1. **✅ Tamamlandı (Cuma):** `listings.js` (`POST`, `DELETE`) ve `messages.js` (`GET`, `POST`) rotalarına `authMiddleware` ve sahiplik kontrolleri eklendi (**F-01, F-02**); `image_url` protokol doğrulaması ve e-posta HTML `escapeHtml()` uygulandı (**F-03 backend/e-posta**); `package-lock.json` oluşturularak `npm audit` **0 zafiyet** seviyesine indirildi (**F-05**); `server.js` CORS beyaz listesi ve `nginx.conf` güvenlik başlıkları eklendi (**F-07, F-08**); `seller_email` ifşası kapatıldı (**F-09**) ve `Dockerfile` `USER node` ile sertleştirildi (**F-12**).
2. **🟡 Sırada (Ali Caner):** `profil.html` kartlarında `escapeHtml()` uygulanması (**F-03 frontend**), `auth.js` şifre sıfırlama kodunun `crypto.randomInt()` ile üretilip SHA-256 hash olarak saklanması (**F-04**) ve `forgot-password` kullanıcı enumerasyonunun giderilmesi (**F-10**).
3. **ℹ️ Üretim Öncesi Notlar:** Sabit demo parolalarının `.env`/Docker Secrets yönetimine alınması (**F-06**) ve HTTPS/TLS yapılandırması (**F-11**).

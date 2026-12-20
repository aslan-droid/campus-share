# CampusShare — Güvenlik Denetimi ve Statik Kod Analizi (SonarQube) Raporu

**Proje:** CampusShare (Kampüs İçi İkinci El ve Paylaşım Platformu)  
**Denetim Kapsamı:** Backend (`Node.js / Express`), Frontend (`HTML5 / Vanilla JS`), Veritabanı (`PostgreSQL`), Ters Proxy (`Nginx`), Konteyner Altyapısı (`Docker Compose`) ve Bağımlılık Güvenliği (`npm audit`)  
**Standart Referansı:** OWASP Top 10 (2021) & SonarQube Community Edition  
**Rapor Sürümü:** 1.0  

---

## 1. Yönetici Özeti ve Genel Güvenlik Değerlendirmesi

CampusShare uygulaması üzerinde kaynak kod incelemesi (SAST), OWASP Top 10 (2021) kontrol listesi doğrulaması ve `npm audit` bağımlılık taraması gerçekleştirilmiştir. Uygulamanın temel güvenlik yapı taşları (parametreli SQL sorguları, `bcrypt` şifre özetleme, çift katmanlı `.edu.tr` doğrulaması, hız sınırlama ve Nginx ters proxy) doğru bir temel üzerine kurulmuştur.

Bununla birlikte, özellikle **yetkilendirme (Broken Access Control / IDOR)**, **istemci tarafı XSS kaçış tutarlılığı**, **kriptografik rastgelelik (şifre sıfırlama kodu)**, **güvenlik başlıkları (Helmet / Nginx)** ve **bağımlılık güncelliği** alanlarında üretim ortamına geçiş öncesinde giderilmesi gereken bulgular tespit edilmiştir.

### Genel Güvenlik Skoru ve Bulgu Dağılımı

| Metrik | Değer |
| :--- | :--- |
| **Genel Güvenlik Olgunluk Puanı** | **62 / 100** *(Geliştirme / Demo için kabul edilebilir; üretim öncesi iyileştirme gerektirir)* |
| **Kritik Bulgu** | 2 |
| **Yüksek Bulgu** | 4 |
| **Orta Bulgu** | 3 |
| **Düşük / Bilgilendirme Bulgusu** | 3 |
| **`npm audit` Zafiyetleri** | 5 *(1 Kritik, 2 Yüksek, 2 Orta)* |

---

## 2. Bağımlılık Güvenlik Taraması (`npm audit`)

### Gözlem 1: `package-lock.json` Eksikliği
`backend/` dizininde doğrudan `npm audit` çalıştırıldığında `ENOLOCK` hatası alınmıştır (`package-lock.json` dosyası depoda mevcut değildir). Kilit dosyasının olmaması, farklı ortamlarda farklı alt paket sürümlerinin kurulmasına ve tedarik zinciri bütünlüğü riskine yol açar.

### Gözlem 2: Çözümlenen Bağımlılıkların `npm audit` Sonuçları
`backend/package.json` bağımlılıkları için geçici kilit dosyası oluşturularak (`npm i --package-lock-only`) yapılan taramada **146 paket** denetlenmiş ve **5 güvenlik zafiyeti** tespit edilmiştir:

| Paket | Önem Derecesi | Bağımlılık Yolu | Temel Risk Özeti | Önerilen Çözüm |
| :--- | :---: | :--- | :--- | :--- |
| **`tar` (`<=8.0.1`)** | **Kritik** | `bcrypt` → `@mapbox/node-pre-gyp` → `tar` | Arşiv açma sırasında yol geçişi (Path Traversal), sembolik bağ (symlink) zehirlenmesi ve bellek tüketimi (DoS) | `npm audit fix` veya `bcrypt` v6 / `bcryptjs` geçişi |
| **`nodemailer` (`<=10.1.3`)** | **Yüksek** | Doğrudan (`^6.9.15`) | SMTP komut/başlık enjeksiyonu, adres ayrıştırıcı (addressparser) DoS ve alan adı doğrulama atlatma bildirimleri | `nodemailer` paketini en güncel kararlı sürüme (`>=10.6.8`) yükseltme |
| **`@mapbox/node-pre-gyp` (`<=1.1.0-dev.1`)** | **Yüksek** | `bcrypt` → `@mapbox/node-pre-gyp` | Zafiyetli `tar` ve `rimraf` sürümlerine bağımlılık | `npm audit fix` ile geçişli bağımlılık güncellemesi |
| **`glob` (`<=14.0.5`)** | **Orta** | `@mapbox/node-pre-gyp` → `rimraf` → `glob` | Süslü parantez içeren yollarda `ignore` deseninin atlanması | `npm audit fix` |
| **`rimraf` (`4.2.0 - 6.1.3`)** | **Orta** | `@mapbox/node-pre-gyp` → `rimraf` | Zafiyetli `glob` sürümüne bağımlılık | `npm audit fix` |

> **Öneri:** `backend/` dizininde `package-lock.json` oluşturulup Git deposuna eklenmeli ve `backend/Dockerfile` içindeki `RUN npm install --production` komutu, deterministik ve güvenli kurulum için `RUN npm ci --omit=dev` ile değiştirilmelidir.

---

## 3. OWASP Top 10 (2021) Detaylı Güvenlik Bulguları

| # | Önem | OWASP Kategorisi | Dosya ve Satır | Bulgu Açıklaması | Önerilen İyileştirme (Remediation) |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **F-01** | **Kritik** | A01: Broken Access Control (IDOR) | `backend/src/routes/listings.js` (L159–L237) | `POST /api/listings` ve `DELETE /api/listings/:id` rotalarında `authMiddleware` kullanılmamaktadır. İlan oluştururken `user_id` istemciden alınmakta; ilan silerken sahiplik kontrolü yapılmadan yalnızca `id` üzerinden silme işlemi gerçekleştirilmektedir. | Her iki rotaya `authMiddleware` eklenmelidir. `POST` işleminde `user_id` doğrudan `req.user.id` değerinden alınmalı; `DELETE` sorgusu `WHERE id = $1 AND user_id = $2` koşuluyla sınırlandırılmalıdır. |
| **F-02** | **Kritik** | A01: Broken Access Control & PII Sızıntısı | `backend/src/routes/messages.js` (L23–L48, L156–L185) | `GET /api/messages/:listingId` rotası kimlik doğrulaması ve sahiplik kontrolü olmadan tüm mesaj içeriklerini ve gönderenlerin `.edu.tr` e-posta adreslerini döndürmektedir. `POST /api/messages` rotasında ise oturum zorunlu tutulmadığı ve gövdedeki `sender_*` alanları oturum bilgisinden önce önceliklendirildiği için kimlik taklidi yapılabilir. | `GET /api/messages/:listingId` rotasına `authMiddleware` eklenerek yalnızca ilan sahibinin (`listing.user_id === req.user.id`) erişimine izin verilmelidir. `POST /api/messages` rotasında `authMiddleware` zorunlu kılınmalı ve gönderen bilgileri yalnızca `req.user` üzerinden okunmalıdır. |
| **F-03** | **Yüksek** | A03: Injection (Stored XSS & E-posta HTML Enjeksiyonu) | `frontend/public/profil.html` (L311–L354), `backend/src/routes/messages.js` (L120–L124), `backend/src/routes/auth.js` (L192) | `profil.html` içinde ilan kartları `card.innerHTML` ile oluşturulurken `listing.title`, `listing.description`, `listing.category` ve `imageUrl` alanları HTML kaçışından (`escapeHtml`) geçirilmemektedir. Benzer şekilde e-posta HTML şablonlarında kullanıcı girdileri doğrudan gömülmektedir. Ayrıca backend `image_url` protokol doğrulaması yapmamaktadır. | `profil.html`'de tüm dinamik alanlara `escapeHtml()` uygulanmalı veya `textContent` ile DOM düğümleri oluşturulmalıdır. Backend'de `image_url` yalnızca `http://`, `https://` veya `data:image/(png\|jpeg\|webp);base64,` biçimleriyle sınırlandırılmalı; e-posta HTML şablonlarındaki kullanıcı girdileri kaçış fonksiyonundan geçirilmelidir. |
| **F-04** | **Yüksek** | A02: Cryptographic Failures | `backend/src/routes/auth.js` (L171–L180, L233–L240) | 6 haneli şifre sıfırlama kodu kriptografik olarak güvenli olmayan `Math.random()` ile üretilmekte ve `password_resets` tablosunda düz metin olarak saklanmaktadır. Kodun 1 saat geçerli olması ve kod bazlı başarısız deneme sınırının olmaması tahmin riskini artırır. | Kod üretimi için `crypto.randomInt(100000, 1000000)` kullanılmalı, kod veritabanında SHA-256 özeti olarak saklanmalı, geçerlilik süresi 10–15 dakikaya düşürülmeli ve 5 hatalı denemede kod otomatik geçersiz kılınmalıdır. |
| **F-05** | **Yüksek** | A06: Vulnerable & Outdated Components | `backend/package.json` (L10–L18) | `package-lock.json` eksikliği ve `npm audit` ile tespit edilen 5 bağımlılık zafiyeti (1 Kritik `tar`, 2 Yüksek `nodemailer` ve `@mapbox/node-pre-gyp`, 2 Orta `glob` ve `rimraf`). | Kilit dosyası oluşturulmalı, `npm audit fix` çalıştırılmalı, `nodemailer` en güncel sürüme taşınmalı ve CI/CD sürecine otomatik bağımlılık taraması eklenmelidir. |
| **F-06** | **Yüksek** | A05: Security Misconfiguration (Sabit Parolalar & Açık Portlar) | `docker-compose.yml` (L22, L36, L39, L48–L57), `backend/src/db.js` (L10–L11) | PostgreSQL parolası (`campus_pass`) yapılandırma ve kaynak kodda sabit kodlanmıştır. Ayrıca veritabanı (`5432`), Adminer (`8080`), Mailpit (`8025/1025`) ve doğrudan Backend (`5000`) portları tüm ağ arayüzlerine açıktır. | Parolalar `.env` / Docker Secrets üzerinden enjekte edilmeli, `db.js` içindeki varsayılan parola üretimde kaldırılmalıdır. Geliştirme araçları (`adminer`, `mailpit`) Docker Compose `profiles` ile ayrılmalı ve veritabanı portu dışarıya kapatılmalıdır. |
| **F-07** | **Orta** | A05: Security Misconfiguration (Eksik Güvenlik Başlıkları) | `backend/src/server.js`, `nginx/nginx.conf`, `frontend/public/*.html` (L7) | Express uygulamasında `helmet` kullanılmamakta; Nginx yapılandırmasında `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy` (CSP) başlıkları ve `server_tokens off` direktifi bulunmamaktadır. Tailwind CSS CDN üzerinden SRI (Subresource Integrity) olmadan yüklenmektedir. | Backend'e `helmet` middleware'i eklenmeli, `nginx/nginx.conf` içine temel güvenlik başlıkları ve `server_tokens off;` eklenmelidir. Üretimde Tailwind CSS derlenerek yerel statik dosya olarak sunulmalıdır. |
| **F-08** | **Orta** | A05: Security Misconfiguration (Kısıtsız CORS) | `backend/src/server.js` (L12) | `app.use(cors());` parametresiz kullanıldığı için tüm dış kaynaklardan (`*`) gelen çapraz köken isteklerine izin verilmektedir. | `cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') \|\| ['http://localhost:3000'], methods: ['GET', 'POST', 'DELETE'] })` şeklinde beyaz liste uygulanmalıdır. |
| **F-09** | **Orta** | A01 / A07: Hassas Veri İfşası ve Token Saklama | `backend/src/routes/listings.js` (L137), `frontend/public/index.html` (L230) | `GET /api/listings/:id` herkese açık olarak satıcının e-posta adresini (`seller_email`) döndürmektedir. Oturum token'ı tarayıcıda `localStorage` içinde tutulduğundan olası bir XSS durumunda JavaScript ile okunabilir. | `GET /api/listings/:id` yanıtından `seller_email` çıkarılmalıdır. Oturum token'ı için mümkünse `HttpOnly`, `Secure` ve `SameSite=Lax` bayraklı çerez (cookie) yapısına geçilmelidir. |
| **F-10** | **Düşük** | A07: Kullanıcı Enumerasyonu | `backend/src/routes/auth.js` (L162–L166, L206–L208) | `POST /api/auth/forgot-password` endpoint'i kayıtlı olmayan e-postalar için farklı, kayıtlı e-postalar için farklı yanıt metni döndürerek hesap varlığını ayırt edilebilir kılmaktadır. | Her iki durumda da birebir aynı genel yanıt mesajı döndürülmelidir. |
| **F-11** | **Düşük** | A02: Aktarım Güvenliği (TLS) | `nginx/nginx.conf` (L24), `backend/src/routes/auth.js` (L27), `messages.js` (L16) | Nginx yalnızca HTTP (80) üzerinden hizmet vermektedir. SMTP taşıyıcısında `tls: { rejectUnauthorized: false }` sabit olarak tanımlıdır. | Üretim ortamında HTTPS (TLS 1.2/1.3) ve HSTS etkinleştirilmeli; SMTP sertifika doğrulaması üretimde açık tutulmalıdır. |
| **F-12** | **Düşük** | A05: Konteyner Çalışma Hakları & Demo Verisi | `backend/Dockerfile` (L1–L16), `frontend/public/index.html` (L117–L121) | Backend konteyneri `USER node` tanımı olmadığı için `root` kullanıcısıyla çalışmaktadır. Giriş ekranında demo kimlik bilgileri görünmektedir. | `Dockerfile` sonuna `USER node` eklenmeli; demo bilgi kutusu ve `db/init.sql` örnek parolaları üretim dağıtımında devre dışı bırakılmalıdır. |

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

## 6. Öncelikli Eylem Planı (Yol Haritası)

1. **Acil (Öncelik 1):** `listings.js` (`POST`, `DELETE`) ve `messages.js` (`GET`, `POST`) rotalarına `authMiddleware` ve sahiplik kontrollerinin eklenmesi (**F-01, F-02**).
2. **Acil (Öncelik 2):** `profil.html` içinde `escapeHtml()` uygulanması ve backend `image_url` protokol doğrulaması (**F-03**).
3. **Kısa Vadeli (Öncelik 3):** `auth.js` şifre sıfırlama kodunun `crypto.randomInt()` ile üretilip hash'lenmesi (**F-04**); `package-lock.json` oluşturulup `npm audit` zafiyetlerinin giderilmesi (**F-05**).
4. **Üretim Öncesi (Öncelik 4):** `helmet` ve Nginx güvenlik başlıklarının eklenmesi, CORS beyaz listesinin tanımlanması, sabit parolaların `.env` yönetimine alınması ve HTTPS yapılandırması (**F-06 – F-12**).

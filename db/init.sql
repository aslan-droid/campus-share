-- ============================================================
-- CampusShare — PostgreSQL Veritabanı Şeması & Başlangıç Verileri
-- Hafta 1-4: users, listings, messages, sessions, password_resets
-- ============================================================

-- 1. KULLANICILAR TABLOSU
CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    -- Yalnızca .edu.tr uzantılı e-postalar kabul edilir
    CONSTRAINT users_email_edu_tr CHECK (LOWER(email) LIKE '%@%.edu.tr')
);

-- 2. İLANLAR TABLOSU
CREATE TABLE IF NOT EXISTS listings (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    description TEXT,
    price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    category    VARCHAR(50) NOT NULL
                CHECK (category IN ('Elektronik', 'Kitap', 'Kıyafet', 'Diğer')),
    image_url   TEXT,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. MESAJLAR TABLOSU
CREATE TABLE IF NOT EXISTS messages (
    id           SERIAL PRIMARY KEY,
    listing_id   INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    sender_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    sender_name  VARCHAR(100) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    body         TEXT NOT NULL,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 4. OTURUM / SESSIONS TABLOSU
CREATE TABLE IF NOT EXISTS sessions (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token      VARCHAR(128) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 5. ŞİFRE SIFIRLAMA TALEPLERİ TABLOSU (Hafta 4)
CREATE TABLE IF NOT EXISTS password_resets (
    id         SERIAL PRIMARY KEY,
    email      VARCHAR(255) NOT NULL,
    token      VARCHAR(128) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- İNDEKSLER (Performans Optimizasyonu)
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_user_id ON listings(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_listing_id ON messages(listing_id);
CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(token);
CREATE INDEX IF NOT EXISTS idx_password_resets_email ON password_resets(email);

-- ============================================================
-- DEMO & SUNUM İÇİN ÖRNEK VERİLER (SEED DATA)
-- Tüm örnek kullanıcıların demo şifresi: campus123
-- ============================================================

INSERT INTO users (id, full_name, email, password_hash, created_at)
VALUES
  (1, 'Ali Caner', 'alicaner@itu.edu.tr', '$2b$10$0Nsr5sBXIfXUeRK8Vm8a0.Rz2a6A1Aj/qeERRsFoUW86hrm38PJbm', NOW() - INTERVAL '10 days'),
  (2, 'Zeynep Demir', 'zeynep.demir@boun.edu.tr', '$2b$10$0Nsr5sBXIfXUeRK8Vm8a0.Rz2a6A1Aj/qeERRsFoUW86hrm38PJbm', NOW() - INTERVAL '8 days'),
  (3, 'Mehmet Kaya', 'mehmet.kaya@metu.edu.tr', '$2b$10$0Nsr5sBXIfXUeRK8Vm8a0.Rz2a6A1Aj/qeERRsFoUW86hrm38PJbm', NOW() - INTERVAL '6 days'),
  (4, 'Elif Şahin', 'elif.sahin@hacettepe.edu.tr', '$2b$10$0Nsr5sBXIfXUeRK8Vm8a0.Rz2a6A1Aj/qeERRsFoUW86hrm38PJbm', NOW() - INTERVAL '4 days')
ON CONFLICT (id) DO NOTHING;

-- SERIAL dizisini güncelle
SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 1) FROM users));

INSERT INTO listings (id, user_id, title, description, price, category, image_url, created_at)
VALUES
  (1, 1, 'Calculus: Early Transcendentals (Stewart 8. Baskı)', 'İTÜ MAT103/104 için kullanıldı. Sayfalarında eksik veya yırtık yoktur, temiz durumda.', 350.00, 'Kitap', 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80', NOW() - INTERVAL '7 days'),
  (2, 2, 'Logitech MX Master 3S Kablosuz Mouse', 'Çok az kullanıldı, çizik veya deformasyon yok. Orijinal kutusu ve alıcısı ile teslim edilecektir.', 2200.00, 'Elektronik', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&auto=format&fit=crop&q=80', NOW() - INTERVAL '5 days'),
  (3, 3, 'ODTÜ Kapüşonlu Sweatshirt (L Beden - Lacivert)', 'Sıfır ayarında, sadece 2 kez giyildi. Orijinal kampüs mağazasından alınmıştır.', 450.00, 'Kıyafet', 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&auto=format&fit=crop&q=80', NOW() - INTERVAL '4 days'),
  (4, 1, 'Arduino Uno R3 Başlangıç & Sensör Geliştirme Seti', 'Robotik dersi projesi için kullanıldı. Breadboard, jumper kablolar, sensörler ve kutusu eksiksiz.', 650.00, 'Elektronik', 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=600&auto=format&fit=crop&q=80', NOW() - INTERVAL '3 days'),
  (5, 4, 'Fizik 1 & Fizik 2 Vize-Final Çözümlü Notlar', 'Tüm konuları kapsayan el yazısı özet ve çıkmış soru çözümleri içeren spiral ciltli not seti.', 180.00, 'Kitap', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&auto=format&fit=crop&q=80', NOW() - INTERVAL '2 days'),
  (6, 2, 'IKEA Forsa Çalışma Masası Lambası (LED Dahil)', 'Masa lambası, metal gövde, ayarlanabilir kol. Temiz durumda ve ampulü üzerindedir.', 280.00, 'Diğer', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

SELECT setval('listings_id_seq', (SELECT COALESCE(MAX(id), 1) FROM listings));

INSERT INTO messages (id, listing_id, sender_id, sender_name, sender_email, body, created_at)
VALUES
  (1, 1, 2, 'Zeynep Demir', 'zeynep.demir@boun.edu.tr', 'Merhaba Ali Bey, Calculus kitabı için pazarlık payı var mıdır? Ayazağa kampüsünden elden teslim alabilirim.', NOW() - INTERVAL '2 days'),
  (2, 2, 3, 'Mehmet Kaya', 'mehmet.kaya@metu.edu.tr', 'Selamlar Zeynep Hanım, MX Master 3S mouse için kargo yapıyor musunuz yoksa sadece elden mi teslim?', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

SELECT setval('messages_id_seq', (SELECT COALESCE(MAX(id), 1) FROM messages));

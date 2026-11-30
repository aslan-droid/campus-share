/**
 * CampusShare — Rate Limiting Middleware (Hafta 4)
 * Aşırı istek (brute-force, DoS ve spam) koruması sağlar.
 * Hem 'express-rate-limit' kütüphanesini destekler hem de kütüphanesiz ortamlarda
 * bağımsız çalışan bellek içi (in-memory) kayan pencere fallback mekanizmasına sahiptir.
 */

let expressRateLimit;
try {
  expressRateLimit = require('express-rate-limit');
} catch (e) {
  expressRateLimit = null;
}

// ──────────────────────────────────────
// Fallback In-Memory Rate Limiter
// ──────────────────────────────────────
function createMemoryLimiter(options) {
  const windowMs = options.windowMs || 15 * 60 * 1000;
  const max = options.max || 100;
  const message = options.message || { error: 'Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin.' };
  const requests = new Map();

  // Bellek temizleme periyodu (5 dakikada bir süresi geçmiş IP'leri temizle)
  setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of requests.entries()) {
      if (now > data.resetTime) {
        requests.delete(ip);
      }
    }
  }, 5 * 60 * 1000).unref();

  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    let clientData = requests.get(ip);
    if (!clientData || now > clientData.resetTime) {
      clientData = { count: 0, resetTime: now + windowMs };
      requests.set(ip, clientData);
    }

    clientData.count++;
    const remaining = Math.max(0, max - clientData.count);
    const resetSeconds = Math.ceil((clientData.resetTime - now) / 1000);

    res.setHeader('RateLimit-Limit', max);
    res.setHeader('RateLimit-Remaining', remaining);
    res.setHeader('RateLimit-Reset', resetSeconds);

    if (clientData.count > max) {
      res.setHeader('Retry-After', resetSeconds);
      return res.status(429).json(typeof message === 'string' ? { error: message } : message);
    }

    next();
  };
}

// ──────────────────────────────────────
// Genel API Rate Limiter: 15 dakikada en fazla 200 istek
// ──────────────────────────────────────
const apiLimiter = expressRateLimit
  ? expressRateLimit({
      windowMs: 15 * 60 * 1000,
      max: 200,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        error: 'Aşırı istek algılandı. Lütfen 15 dakika sonra tekrar deneyin.',
        statusCode: 429
      }
    })
  : createMemoryLimiter({
      windowMs: 15 * 60 * 1000,
      max: 200,
      message: {
        error: 'Aşırı istek algılandı. Lütfen 15 dakika sonra tekrar deneyin.',
        statusCode: 429
      }
    });

// ──────────────────────────────────────
// Hassas Endpoint'ler İçin Rate Limiter (Auth & Mesajlaşma)
// 15 dakikada en fazla 20 deneme (Brute-force ve Spam koruması)
// ──────────────────────────────────────
const authLimiter = expressRateLimit
  ? expressRateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        error: 'Güvenlik uyarısı: Çok fazla başarısız veya ardışık işlem denemesi yapıldı. Lütfen 15 dakika sonra tekrar deneyiniz.',
        statusCode: 429
      }
    })
  : createMemoryLimiter({
      windowMs: 15 * 60 * 1000,
      max: 20,
      message: {
        error: 'Güvenlik uyarısı: Çok fazla başarısız veya ardışık işlem denemesi yapıldı. Lütfen 15 dakika sonra tekrar deneyiniz.',
        statusCode: 429
      }
    });

module.exports = {
  apiLimiter,
  authLimiter
};

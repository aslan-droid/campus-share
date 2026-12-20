FROM node:20-alpine

WORKDIR /app

# Bağımlılıkları önce kopyala (Docker cache optimizasyonu)
COPY package*.json ./
RUN npm ci --omit=dev

# Uygulama kaynak kodunu kopyala (F-12: non-root sahiplik)
COPY --chown=node:node . .

# Kök olmayan (non-root) kullanıcı ile çalıştır (F-12)
USER node

# Backend portu
EXPOSE 5000

# Uygulamayı başlat
CMD ["node", "src/server.js"]

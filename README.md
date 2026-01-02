# 🎓 Online O'qitish Platformasi - NestJS Backend

Bu loyiha NestJS, TypeORM va PostgreSQL yordamida yaratilgan to'liq funktsional onlayn o'qitish platformasi backend API hisoblanadi.

## 🚀 Texnologiyalar

- **NestJS 10** - Progressive Node.js framework
- **TypeORM** - Powerful ORM
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **Google OAuth 2.0** - Google login
- **Google Calendar API** - Dars uchun Google Meet yaratish
- **Swagger/OpenAPI** - API documentation
- **Passport** - Authentication middleware
- **bcrypt** - Password hashing
- **class-validator** - DTO validation
- **class-transformer** - Object transformation

## 📋 Asosiy Funksiyalar

### 👨‍💼 Admin
- ✅ Login va autentifikatsiya
- ✅ O'qituvchilarni boshqarish (CRUD)
- ✅ O'quvchilarni boshqarish (CRUD)
- ✅ Darslarni ko'rish va boshqarish
- ✅ To'lovlarni boshqarish
- ✅ Tranzaksiyalarni ko'rish
- ✅ O'qituvchilarni bloklash/qayta tiklash

### 👨‍🏫 O'qituvchi
- ✅ Google orqali ro'yxatdan o'tish/kirish
- ✅ Email/Password bilan ro'yxatdan o'tish
- ✅ Profil ma'lumotlarini yangilash
- ✅ Darslarni yaratish va boshqarish
- ✅ Google Meet link avtomatik yaratish
- ✅ O'z darslarini ko'rish
- ✅ O'z to'lovlarini ko'rish

### 👨‍🎓 O'quvchi
- ✅ Ro'yxatdan o'tish
- ✅ Darslarni ko'rish
- ✅ O'z darslariga yozilish
- ✅ Tranzaksiyalar tarixi
- ✅ Xabarnomalar olish

## 🗂️ Loyiha Strukturasi

```
online-teaching-platform/
├── src/
│   ├── entities/              # TypeORM entities
│   │   ├── admin.entity.ts
│   │   ├── teacher.entity.ts
│   │   ├── student.entity.ts
│   │   ├── lesson.entity.ts
│   │   ├── transaction.entity.ts
│   │   └── ...
│   ├── dtos/                  # Data Transfer Objects
│   │   ├── auth.dto.ts
│   │   ├── teacher.dto.ts
│   │   ├── student.dto.ts
│   │   └── ...
│   ├── modules/               # Feature modules
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── google.strategy.ts
│   │   │   ├── guards/
│   │   │   └── decorators/
│   │   ├── teacher/
│   │   ├── student/
│   │   ├── lesson/
│   │   ├── payment/
│   │   ├── transaction/
│   │   └── notification/
│   ├── config/                # Configuration files
│   ├── main.ts               # Entry point
│   └── app.module.ts         # Root module
├── .env                      # Environment variables
├── .env.example             # Example env file
├── package.json
├── tsconfig.json
└── README.md
```

## ⚙️ O'rnatish va Ishga Tushirish

### 1. Talablar
- Node.js 18+ (yoki 20+)
- PostgreSQL 14+
- npm yoki yarn

### 2. Loyihani Klonlash

```bash
git clone <repository-url>
cd online-teaching-platform
```

### 3. Dependencies O'rnatish

```bash
npm install
# yoki
yarn install
```

### 4. PostgreSQL Sozlash

#### Windows:
1. [PostgreSQL](https://www.postgresql.org/download/windows/) ni yuklab oling
2. O'rnating va parolni kiriting
3. pgAdmin ochib yangi database yarating:
   - Right click "Databases" > Create > Database
   - Name: `online_teaching`

#### macOS:
```bash
brew install postgresql@14
brew services start postgresql@14
createdb online_teaching
```

#### Linux:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb online_teaching
```

### 5. Environment Variables Sozlash

`.env` fayl yarating:

```bash
cp .env.example .env
```

`.env` ni tahrirlang:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=online_teaching
DB_SYNC=true

# JWT
JWT_SECRET=o'zingizning-super-secret-key-ni-kiriting-kamida-32-belgi

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

### 6. Google OAuth Sozlash

1. [Google Cloud Console](https://console.cloud.google.com/) ga kiring
2. Yangi project yarating
3. "APIs & Services" > "Credentials" ga o'ting
4. "OAuth consent screen" ni sozlang
5. "Create Credentials" > "OAuth 2.0 Client ID"
6. Application type: "Web application"
7. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/google/callback`
8. Client ID va Secret ni `.env` ga qo'shing

### 7. Loyihani Ishga Tushirish

#### Development Mode:
```bash
npm run start:dev
```

#### Production Mode:
```bash
npm run build
npm run start:prod
```

### 8. Swagger UI

Brauzerda ochish:
```
http://localhost:3000
```

## 📝 API Endpoints

### Authentication
```
POST   /api/auth/login          # Admin login
POST   /api/auth/register       # O'qituvchi ro'yxatdan o'tish
POST   /api/auth/google         # Google login
```

### Teachers
```
GET    /api/teacher             # Barcha o'qituvchilar
GET    /api/teacher/active      # Faol o'qituvchilar
GET    /api/teacher/:id         # ID bo'yicha
POST   /api/teacher             # Yaratish (Admin)
PUT    /api/teacher/:id         # Yangilash
DELETE /api/teacher/:id         # O'chirish (Admin)
POST   /api/teacher/:id/restore # Qayta tiklash (Admin)
```

### Students
```
GET    /api/student             # Barcha o'quvchilar
GET    /api/student/:id         # ID bo'yicha
POST   /api/student             # Yaratish
PUT    /api/student/:id         # Yangilash
POST   /api/student/:id/block   # Bloklash (Admin)
POST   /api/student/:id/unblock # Blokdan chiqarish (Admin)
```

### Lessons
```
GET    /api/lesson                      # Barcha darslar
GET    /api/lesson/:id                  # ID bo'yicha
GET    /api/lesson/teacher/:teacherId   # O'qituvchi darslari
GET    /api/lesson/student/:studentId   # O'quvchi darslari
POST   /api/lesson                      # Yaratish
PUT    /api/lesson/:id                  # Yangilash
POST   /api/lesson/:id/cancel           # Bekor qilish
POST   /api/lesson/:id/complete         # Yakunlash
```

### Payments
```
GET    /api/payment/:id                 # ID bo'yicha
GET    /api/payment/teacher/:teacherId  # O'qituvchi to'lovlari
POST   /api/payment                     # Yaratish
POST   /api/payment/:id/complete        # To'lovni amalga oshirish
POST   /api/payment/:id/cancel          # Bekor qilish
```

### Transactions
```
GET    /api/transaction                      # Barcha tranzaksiyalar
GET    /api/transaction/:id                  # ID bo'yicha
GET    /api/transaction/student/:studentId   # O'quvchi tranzaksiyalari
GET    /api/transaction/lesson/:lessonId     # Dars tranzaksiyalari
```

## 🔐 Autentifikatsiya

### 1. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin123!"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Muvaffaqiyatli login qilindi",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "username": "admin",
      "role": "admin"
    }
  }
}
```

### 2. Token Ishlatish

Header ga qo'shing:
```
Authorization: Bearer <your-token>
```

Swagger UI da:
1. "Authorize" tugmasini bosing
2. Token ni kiriting
3. "Authorize" > "Close"

## 🛠️ Development

### Loyihani Build Qilish
```bash
npm run build
```

### Testlarni Ishga Tushirish
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Linting
```bash
npm run lint
```

### Format Code
```bash
npm run format
```

## 📊 Database Migrations

TypeORM migrations:

```bash
# Migration yaratish
npm run typeorm migration:generate -- -n MigrationName

# Migration'larni ishga tushirish
npm run typeorm migration:run

# Oxirgi migration'ni qaytarish
npm run typeorm migration:revert
```

## 🔧 Muhim Commandlar

```bash
# Development mode
npm run start:dev

# Debug mode
npm run start:debug

# Production build
npm run build

# Production mode
npm run start:prod

# Database sync (development only!)
# DB_SYNC=true .env da

# Barcha dependencies ni yangilash
npm update

# Security audit
npm audit

# Fix security issues
npm audit fix
```

## 🐛 Troubleshooting

### PostgreSQL Connection Error
```bash
# PostgreSQL ishlab turganini tekshiring
# Windows:
services.msc > PostgreSQL

# macOS/Linux:
sudo systemctl status postgresql
# yoki
brew services list
```

### Port allaqachon band
`.env` da portni o'zgartiring:
```env
PORT=3001
```

### TypeORM Sync Xatolari
Development da:
```env
DB_SYNC=true
```

Production da:
```env
DB_SYNC=false
```
Va migration'lardan foydalaning.

## 📦 Production Deploy

### Docker bilan

`Dockerfile` yarating:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/main"]
```

```bash
docker build -t online-teaching-api .
docker run -p 3000:3000 online-teaching-api
```

### Heroku ga Deploy

```bash
# Heroku CLI o'rnatish
npm install -g heroku

# Login
heroku login

# App yaratish
heroku create your-app-name

# PostgreSQL qo'shish
heroku addons:create heroku-postgresql:hobby-dev

# Environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set GOOGLE_CLIENT_ID=your-client-id

# Deploy
git push heroku main
```

### Railway ga Deploy

1. [Railway.app](https://railway.app) ga kiring
2. "New Project" > "Deploy from GitHub"
3. Repository'ni tanlang
4. PostgreSQL qo'shing
5. Environment variables sozlang

## 📚 Qo'shimcha Resurslar

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Passport.js Documentation](http://www.passportjs.org/)

## 🤝 Contributing

1. Fork qiling
2. Feature branch yarating (`git checkout -b feature/AmazingFeature`)
3. Commit qiling (`git commit -m 'Add some AmazingFeature'`)
4. Push qiling (`git push origin feature/AmazingFeature`)
5. Pull Request oching

## 📄 License

MIT License

---

**Muallif**: Claude AI Assistant  
**Sana**: 2024  
**Versiya**: 1.0.0  
**Framework**: NestJS 10 + TypeORM + PostgreSQL
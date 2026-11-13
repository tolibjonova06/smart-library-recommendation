# Smart Library Management & Recommendation System

**Aqlli kutubxonani boshqarish va tavsiya berish tizimi**

Kutubxona fondini boshqarish, kitoblarni ijaraga berish va o'quvchilarga ularning qiziqishlariga mos kitoblarni tavsiya qilish uchun veb-tizim.

## Hal qilinadigan muammo
Kutubxonada kitoblar hisobi qo'lda yuritiladi, ijara va qaytarish muddatlarini kuzatish qiyin, o'quvchi esa o'ziga mos kitobni topishda qiynaladi. Tizim shu jarayonlarni avtomatlashtiradi va tavsiya beradi.

## Asosiy imkoniyatlar
- Ro'yxatdan o'tish va kirish (parol shifrlangan, JWT token)
- Rollar: talaba, o'qituvchi, administrator
- Kitoblar katalogi, qidiruv va kategoriya bo'yicha saralash
- Kitobni ijaraga olish va qaytarish (talaba 14 kun, o'qituvchi 30 kun)
- Muddati o'tgan ijaralar ro'yxati va statistika (administrator uchun)
- Kitoblarga baho va sharh
- Tavsiya tizimi

## Tavsiya tizimi
Har bir kitobga quyidagi signallar asosida ball hisoblanadi:
1. O'quvchi olgan kitoblar kategoriyasi bilan mosligi
2. O'quvchi olgan kitoblar muallifining boshqa kitoblari
3. Shu kitobni olgan boshqa o'quvchilar nimani olgani
4. Kitobning ommabopligi (ijaralar soni)
5. O'rtacha baho

Eng yuqori ballli, hali olinmagan 5 ta kitob tavsiya qilinadi.

## Texnologiyalar
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Ma'lumotlar bazasi: PostgreSQL
- Joylash: Google Cloud Platform

## Loyiha tuzilishi
- `backend/`  - REST API
- `frontend/` - foydalanuvchi interfeysi
- `database/` - baza sxemasi (`schema.sql`)
- `docs/`     - diagrammalar va hujjatlar

## Ishga tushirish (lokal)
1. PostgreSQL'da `smart_library` bazasini yarating va `database/schema.sql` ni ishga tushiring.
2. `backend/.env.example` faylidan nusxa olib `backend/.env` yarating va qiymatlarni to'ldiring.
3. Backend:
4. Frontend:

## Asosiy API manzillari
| Usul | Manzil | Tavsif |
|---|---|---|
| POST | /api/auth/register | Ro'yxatdan o'tish |
| POST | /api/auth/login | Kirish |
| GET | /api/books | Kitoblar ro'yxati (?q=, ?category=) |
| POST | /api/books | Kitob qo'shish (admin) |
| POST | /api/loans | Kitobni ijaraga olish |
| POST | /api/loans/:id/return | Kitobni qaytarish |
| GET | /api/loans/my | Mening ijaralarim |
| GET | /api/loans/overdue | Muddati o'tganlar (admin) |
| GET | /api/stats | Statistika (admin) |
| GET | /api/recommendations | Tavsiyalar |

import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Book, User, Rental } from './types/index';
import { calculateDueDate, checkIsOverdue } from './services/rentalService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware'lar
app.use(cors());
app.use(express.json());

// Vaqtinchalik xotiradagi ma'lumotlar bazasi
const books: Book[] = [
  {
    id: '1',
    title: 'TypeScript va JavaScript asoslari',
    author: 'Tolibjonova Shaxlo',
    isbn: '978-9943-00-111-2',
    genre: 'Dasturlash',
    publishedYear: 2026,
    totalCopies: 5,
    availableCopies: 4,
    isDigitalAvailable: true,
    location: 'A-12'
  }
];

const users: User[] = [
  {
    id: 'u1',
    fullName: 'Alisher Navoiy',
    email: 'alisher@uni.uz',
    role: 'STUDENT',
    departmentOrGroup: 'Kompyuter injiniringi, 3-bosqich',
    phone: '+998901234567',
    createdAt: new Date()
  }
];

const rentals: Rental[] = [];

// Asosiy sahifa route'i
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Smart Library API ishlayapti!',
    author: 'Tolibjonova Shaxlo (Andijon Davlat Universiteti)',
    status: 'success'
  });
});

// 1. Barcha kitoblarni olish
app.get('/api/books', (req: Request, res: Response) => {
  res.json(books);
});

// 2. Yangi kitob qo'shish
app.post('/api/books', (req: Request, res: Response) => {
  const newBook: Book = {
    id: Date.now().toString(),
    ...req.body
  };
  books.push(newBook);
  res.status(201).json({ message: 'Kitob muvaffaqiyatli qo\'shildi!', book: newBook });
});

// Serverni ishga tushirish
app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} portida ishga tushdi!`);
});
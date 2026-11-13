// Foydalanuvchilar rollari
export type UserRole = 'STUDENT' | 'TEACHER' | 'LIBRARIAN';

// Foydalanuvchi interfeysi
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  departmentOrGroup?: string; // Masalan: KI-3-bosqich yoki "Axborot texnologiyalari kafedrasi"
  phone: string;
  createdAt: Date;
}

// Kitob interfeysi
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  totalCopies: number;
  availableCopies: number;
  isDigitalAvailable: boolean; // PDF/ePub bor yoki yo'qligi
  digitalFileUrl?: string;     // Elektron shakli bo'lsa havola
  coverImageUrl?: string;
  location: string;            // Kutubxonadagi javon (masalan: "A-12")
}

// Ijara holati
export type RentalStatus = 'ACTIVE' | 'RETURNED' | 'OVERDUE';

// Kitob ijara tarixi va jarayoni interfeysi
export interface Rental {
  id: string;
  bookId: string;
  userId: string;
  borrowDate: Date;
  dueDate: Date;            // Qaytarish kerak bo'lgan sana
  returnDate?: Date | null;  // Amalda qaytarilgan sana
  status: RentalStatus;
  maxDaysAllowed: number;    // Talabalar uchun 14 kun, o'qituvchilar uchun 30 kun
}
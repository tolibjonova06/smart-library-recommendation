import React, { useState } from 'react';

const girihPattern = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cpath d='M0 0 L50 10 L100 0 L90 50 L100 100 L50 90 L0 100 L10 50 Z' fill='%2364748b' fill-opacity='0.03'/%3E%3Cpath d='M50 0 L55 35 L90 10 L65 40 L100 50 L65 60 L90 90 L55 65 L50 100 L45 65 L10 90 L35 60 L0 50 L35 40 L10 10 L45 35 Z' fill='%2364748b' fill-opacity='0.05'/%3E%3C/svg%3E`;

interface Review {
  id: number;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  publishYear: number;
  available: boolean;
  totalCopies: number;
  location: string;
  description: string;
  pages: number;
  pdfUrl: string;
  reviews: Review[];
}

interface BorrowedBook {
  book: Book;
  userName: string;
  userRole: 'student' | 'teacher';
  borrowDate: string;
  returnDate: string;
}

interface UserProfile {
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
}

const initialBooksData: Book[] = [
  {
    id: 1,
    title: 'Atom Odatlar',
    author: 'Jeyms Klir',
    category: 'Badiiy adabiyot',
    publishYear: 2023,
    available: true,
    totalCopies: 5,
    location: 'D-01',
    description: 'Kichik o\'zgarishlar orqali hayotda va faoliyatda ulkan natijalarga erishish hamda foydali odatlarni shakllantirish bo\'yicha dunyo bestselleri.',
    pages: 320,
    pdfUrl: '/atom_odatlar.pdf',
    reviews: [{ id: 1, user: 'Ali', rating: 5, comment: 'Juda zo\'r kitob, tavsiya qilaman!', date: '20.10.2026' }]
  },
  {
    id: 2,
    title: 'Jinoyat va jazo',
    author: 'Fedor Dostoyevskiy',
    category: 'Badiiy adabiyot',
    publishYear: 2022,
    available: true,
    totalCopies: 4,
    location: 'D-02',
    description: 'Inson ruhiyati, vijdon azobi va axloqiy tanlovlar haqidagi jahon adabiyotining durdona asari.',
    pages: 550,
    pdfUrl: '/jinoyat_va_jazo.pdf',
    reviews: []
  },
  {
    id: 3,
    title: 'C++ Dasturlash tilini o\'rganish',
    author: 'Tolibjonova Shaxlo',
    category: 'Dasturlash',
    publishYear: 2026,
    available: true,
    totalCopies: 4,
    location: 'A-10',
    description: 'C++ tilining sintaksisi, obyektga yo\'naltirilgan dasturlash (OOP) tamoyillari va amaliy topsiriqlar.',
    pages: 280,
    pdfUrl: '/C++_dasturlash_tilini_organish.pdf',
    reviews: [{ id: 1, user: 'Vali', rating: 5, comment: 'Dasturlashni o\'rganish uchun juda tushunarli darslik.', date: '21.10.2026' }]
  },
  {
    id: 4,
    title: 'C++ Dasturlash tajribalari',
    author: 'A. Rahimov',
    category: 'Dasturlash',
    publishYear: 2025,
    available: true,
    totalCopies: 3,
    location: 'A-11',
    description: 'C++ tilida murakkab masalalarni yechish, algoritmlar va koding amaliyoti bo\'yicha laborotoriya qo\'llanmasi.',
    pages: 210,
    pdfUrl: '/C++_dasturlash_tajribalari.pdf',
    reviews: []
  },
  {
    id: 5,
    title: 'Oliy matematika (1-jild)',
    author: 'Ё. У. Соатов',
    category: 'Matematika',
    publishYear: 1992,
    available: true,
    totalCopies: 4,
    location: 'B-01',
    description: 'Oliy o\'quv yurtlari talabalari uchun oliy matematika kursi, analitik geometriya va vektorlar algebra asoslari.',
    pages: 360,
    pdfUrl: '/A1_Ё_У_Соатов_Олий_математика_1.pdf',
    reviews: []
  },
  {
    id: 6,
    title: 'Oliy matematika (3-jild)',
    author: 'Ё. У. Соатов',
    category: 'Matematika',
    publishYear: 1996,
    available: true,
    totalCopies: 3,
    location: 'B-03',
    description: 'Differensial tenglamalar, qatorlar va oliy matematikaning maxsus bo\'limlari bo\'yicha fundamental darslik.',
    pages: 320,
    pdfUrl: '/A3_Ё_У_Соатов_Олий_математика_3.pdf',
    reviews: []
  },
  {
    id: 7,
    title: 'Chiziqli algebra',
    author: 'Sh. Ayupov',
    category: 'Matematika',
    publishYear: 2024,
    available: true,
    totalCopies: 3,
    location: 'B-05',
    description: 'Matritsalar, determinantlar, chiziqli tenglamalar sistemasi va vektor fazolar nazariyasi.',
    pages: 290,
    pdfUrl: '/Chiziqli_algebra_Sh_Ayupov.pdf',
    reviews: []
  },
  {
    id: 8,
    title: 'Tarixi Muhammadiy',
    author: 'Alixontura Sog\'uniy',
    category: 'Tarix',
    publishYear: 2024,
    available: true,
    totalCopies: 5,
    location: 'C-01',
    description: 'Islom tarixi, payg\'ambarlar hayoti va sharq tamadduniga oid muhim tarixiy-ma\'rifiy manba.',
    pages: 480,
    pdfUrl: '/Tarixi_Muhammadiy.pdf',
    reviews: []
  },
  {
    id: 9,
    title: 'Avf et Allohim',
    author: 'Badiiy nashr',
    category: 'Badiiy adabiyot',
    publishYear: 2023,
    available: true,
    totalCopies: 2,
    location: 'D-05',
    description: 'Ma\'naviy-ruhiy tarbiya va insoniy qadriyatlarga bag\'ishlangan tasalli beruvchi asar.',
    pages: 240,
    pdfUrl: '/avf_et_allohim.pdf',
    reviews: []
  }
];

function App() {
  const categories = ['Barchasi', 'Dasturlash', 'Matematika', 'Tarix', 'Badiiy adabiyot'];
  const [books, setBooks] = useState<Book[]>(initialBooksData);
  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');

  // Tungi rejim
  const [darkMode, setDarkMode] = useState(false);

  // Tanlanganlar
  const [favorites, setFavorites] = useState<number[]>([]);

  // Auth / Login
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState<'student' | 'teacher' | 'admin'>('student');

  // Navigatsiya
  const [activeTab, setActiveTab] = useState<'catalog' | 'myBooks' | 'favorites' | 'admin'>('catalog');

  // Admin yangi kitob
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');
  const [newBookCategory, setNewBookCategory] = useState('Dasturlash');
  const [newBookCopies, setNewBookCopies] = useState(3);
  const [newBookPdfUrl, setNewBookPdfUrl] = useState('');
  const [newBookDesc, setNewBookDesc] = useState('');

  const [myBorrowedBooks, setMyBorrowedBooks] = useState<BorrowedBook[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<'student' | 'teacher'>('student');
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [viewPdfBook, setViewPdfBook] = useState<Book | null>(null);

  // Sharhlar
  const [reviewBook, setReviewBook] = useState<Book | null>(null);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewerName, setReviewerName] = useState('');

  const toggleFavorite = (id: number) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(favId => favId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'login') {
      const nameFromEmail = authEmail.split('@')[0];
      const roleToSet = authEmail.includes('admin') ? 'admin' : authRole;
      setCurrentUser({
        name: nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1),
        email: authEmail,
        role: roleToSet
      });
      setUserName(nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1));
    } else {
      setCurrentUser({
        name: authName,
        email: authEmail,
        role: authRole
      });
      setUserName(authName);
    }
    setShowAuthModal(false);
    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserName('');
    if (activeTab === 'admin') setActiveTab('catalog');
  };

  const handleAddBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookTitle || !newBookAuthor) return;

    const newBook: Book = {
      id: Date.now(),
      title: newBookTitle,
      author: newBookAuthor,
      category: newBookCategory,
      publishYear: new Date().getFullYear(),
      available: true,
      totalCopies: Number(newBookCopies),
      location: 'A-01',
      description: newBookDesc || 'Yangi qo\'shilgan kitob.',
      pages: 200,
      pdfUrl: newBookPdfUrl.startsWith('/') ? newBookPdfUrl : `/${newBookPdfUrl}`,
      reviews: []
    };

    setBooks([newBook, ...books]);
    setNewBookTitle('');
    setNewBookAuthor('');
    setNewBookCopies(3);
    setNewBookPdfUrl('');
    setNewBookDesc('');
    alert('Yangi kitob muvaffaqiyatli qo\'shildi!');
  };

  const handleDeleteBook = (id: number) => {
    if (window.confirm('Haqiqatdan ham ushbu kitobni o\'chirmoqchimisiz?')) {
      setBooks(books.filter(b => b.id !== id));
    }
  };

  // Hisobotni chop etish (Print / PDF)
  const handlePrintReport = () => {
    window.print();
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBook || !newComment) return;

    const author = currentUser ? currentUser.name : reviewerName || 'Anonim';

    const newRev: Review = {
      id: Date.now(),
      user: author,
      rating: newRating,
      comment: newComment,
      date: new Date().toLocaleDateString('uz-UZ')
    };

    setBooks(prevBooks =>
      prevBooks.map(book => {
        if (book.id === reviewBook.id) {
          return {
            ...book,
            reviews: [newRev, ...book.reviews]
          };
        }
        return book;
      })
    );

    setReviewerName('');
    setNewComment('');
    setNewRating(5);
    setReviewBook(null);
  };

  const filteredBooks = books.filter(book => {
    const matchesCategory = selectedCategory === 'Barchasi' || book.category === selectedCategory;
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          book.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'favorites') {
      return favorites.includes(book.id) && matchesCategory && matchesSearch;
    }
    return matchesCategory && matchesSearch;
  });

  const getReturnDate = () => {
    const days = userRole === 'student' ? 14 : 30;
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUserName = currentUser ? currentUser.name : userName;
    if (!selectedBook || !finalUserName) return;

    const returnDateStr = getReturnDate();
    const todayStr = new Date().toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });

    setBooks(prevBooks => 
      prevBooks.map(book => {
        if (book.id === selectedBook.id) {
          const updatedCopies = book.totalCopies - 1;
          return {
            ...book,
            totalCopies: updatedCopies,
            available: updatedCopies > 0
          };
        }
        return book;
      })
    );

    const newBorrowedBook: BorrowedBook = {
      book: selectedBook,
      userName: finalUserName,
      userRole,
      borrowDate: todayStr,
      returnDate: returnDateStr
    };

    setMyBorrowedBooks(prev => [newBorrowedBook, ...prev]);
    setOrderSuccess(true);

    setTimeout(() => {
      setOrderSuccess(false);
      setSelectedBook(null);
      setActiveTab('myBooks');
    }, 1500);
  };

  const calculateAvgRating = (reviews: Review[]) => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`} style={{ backgroundImage: `url("${girihPattern}")` }}>
      {/* Header */}
      <header className={`${darkMode ? 'bg-slate-800 border-b border-slate-700' : 'bg-sky-700'} text-white shadow-lg sticky top-0 z-40 transition-colors`}>
        <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 rounded-xl">
              <span className="text-2xl">📚</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Smart Library</h1>
              <p className="text-xs md:text-sm opacity-90 mt-0.5">Ilmiy, o'quv va badiiy elektron kitoblar bazasi</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Navigatsiya tugmalari */}
            <div className="flex bg-white/10 p-1.5 rounded-2xl border border-white/20">
              <button 
                onClick={() => setActiveTab('catalog')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'catalog' ? 'bg-white text-sky-800 shadow-md' : 'text-white hover:bg-white/10'}`}
              >
                📚 Katalog
              </button>
              <button 
                onClick={() => setActiveTab('favorites')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'favorites' ? 'bg-white text-rose-600 shadow-md' : 'text-white hover:bg-white/10'}`}
              >
                ❤️ Tanlanganlar ({favorites.length})
              </button>
              <button 
                onClick={() => setActiveTab('myBooks')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'myBooks' ? 'bg-white text-sky-800 shadow-md' : 'text-white hover:bg-white/10'}`}
              >
                📥 Olinganlar 
                {myBorrowedBooks.length > 0 && (
                  <span className="bg-emerald-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {myBorrowedBooks.length}
                  </span>
                )}
              </button>

              {currentUser?.role === 'admin' && (
                <button 
                  onClick={() => setActiveTab('admin')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === 'admin' ? 'bg-amber-400 text-slate-900 shadow-md' : 'text-amber-300 hover:bg-white/10'}`}
                >
                  ⚡ Admin Panel
                </button>
              )}
            </div>

            {/* Profile section */}
            {currentUser ? (
              <div className="flex items-center gap-2 bg-white/10 p-1.5 px-3 rounded-2xl border border-white/20 text-xs">
                <span>👤 <strong>{currentUser.name}</strong> ({currentUser.role === 'admin' ? 'Admin' : currentUser.role === 'student' ? 'Talaba' : 'O\'qituvchi'})</span>
                <button 
                  onClick={handleLogout}
                  className="ml-2 px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition"
                >
                  Chiqish
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setShowAuthModal(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-2xl transition border border-emerald-400 shadow-md"
              >
                🔐 Kirish / Ro'yxatdan o'tish
              </button>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-2xl bg-white/10 border border-white/20 hover:bg-white/20 transition text-lg"
              title={darkMode ? "Yorug' rejimga o'tish" : "Tungi rejimga o'tish"}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {(activeTab === 'catalog' || activeTab === 'favorites') && (
          <>
            {/* Qidiruv va Filtr */}
            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between border relative overflow-hidden transition-colors`}>
              <div className="relative w-full md:w-1/2 z-10">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Kitob nomi, muallif yoki mazmuni..." 
                  className={`w-full px-5 py-3.5 rounded-full text-sm border outline-none transition ${darkMode ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-sky-400' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-sky-400'}`} 
                />
              </div>

              <div className="flex gap-2 flex-wrap justify-center z-10">
                {categories.map(category => (
                  <button 
                    key={category} 
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold transition-all ${
                      selectedCategory === category 
                      ? 'bg-sky-700 text-white shadow-md' 
                      : darkMode ? 'bg-slate-700 text-slate-200 hover:bg-slate-600 border border-slate-600' : 'bg-slate-50 text-slate-800 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'favorites' && (
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span>❤️</span> Tanlangan kitoblar ro'yxati
              </h2>
            )}

            {filteredBooks.length === 0 ? (
              <div className={`text-center py-12 rounded-3xl border ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-slate-100 text-slate-500'}`}>
                {activeTab === 'favorites' ? "Siz hali hech qanday kitobni tanlanganlarga qo'shmadingiz." : "Kitoblar topilmadi."}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBooks.map(book => {
                  const isFav = favorites.includes(book.id);
                  const avgRating = calculateAvgRating(book.reviews);

                  return (
                    <div key={book.id} className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-3xl shadow-sm border hover:shadow-lg transition-all p-6 flex flex-col justify-between relative`}>
                      
                      <button 
                        onClick={() => toggleFavorite(book.id)}
                        className="absolute top-5 right-5 text-xl p-1.5 rounded-full hover:scale-110 transition"
                        title={isFav ? "Tanlanganlardan o'chirish" : "Tanlanganlarga qo'shish"}
                      >
                        {isFav ? '❤️' : '🤍'}
                      </button>

                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-sky-50 text-sky-800">{book.category}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${book.available ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
                            {book.available ? `Mavjud: ${book.totalCopies} ta` : 'Mavjud emas'}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold mb-1 pr-6">{book.title}</h3>
                        <p className="text-xs opacity-75 mb-2">Muallif: <span className="font-semibold">{book.author}</span></p>
                        
                        <div className="flex items-center gap-2 mb-3 text-xs">
                          <span className="text-amber-500 font-bold flex items-center gap-1">
                            ⭐ {avgRating > 0 ? avgRating : "Yangi"}
                          </span>
                          <button 
                            onClick={() => setReviewBook(book)} 
                            className="text-sky-500 hover:underline text-[11px]"
                          >
                            ({book.reviews.length} sharhlar)
                          </button>
                        </div>

                        <p className="text-xs opacity-70 line-clamp-3 mb-5">{book.description}</p>
                      </div>

                      <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-200/40">
                        <button
                          onClick={() => setViewPdfBook(book)}
                          className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 flex items-center justify-center gap-2 transition"
                        >
                          📄 PDF ni o'qish / ko'rish
                        </button>

                        <button 
                          onClick={() => setSelectedBook(book)}
                          disabled={!book.available}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold transition shadow-md ${
                            book.available 
                            ? 'bg-sky-700 text-white hover:bg-sky-800' 
                            : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {book.available ? "Buyurtma berish" : "Mavjud emas"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ADMIN PANEL */}
        {activeTab === 'admin' && currentUser?.role === 'admin' && (
          <div className="max-w-5xl mx-auto flex flex-col gap-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">⚡ Administrator Paneli</h2>
              <button 
                onClick={handlePrintReport}
                className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-2"
              >
                🖨 Hisobotni chop etish / PDF
              </button>
            </div>

            {/* Statistikalar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
                <p className="text-xs opacity-70">Jami kitoblar</p>
                <h3 className="text-3xl font-extrabold text-sky-600 mt-2">{books.length} ta</h3>
              </div>
              <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
                <p className="text-xs opacity-70">Olingan kitoblar</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 mt-2">{myBorrowedBooks.length} ta</h3>
              </div>
              <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
                <p className="text-xs opacity-70">Tanlanganlar soni</p>
                <h3 className="text-3xl font-extrabold text-rose-500 mt-2">{favorites.length} ta</h3>
              </div>
            </div>

            {/* Yangi kitob qo'shish formasi */}
            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
              <h3 className="font-bold text-lg mb-4">➕ Yangi kitob qo'shish</h3>
              <form onSubmit={handleAddBookSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  required 
                  placeholder="Kitob nomi" 
                  value={newBookTitle} 
                  onChange={(e) => setNewBookTitle(e.target.value)} 
                  className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`} 
                />
                <input 
                  type="text" 
                  required 
                  placeholder="Muallifi" 
                  value={newBookAuthor} 
                  onChange={(e) => setNewBookAuthor(e.target.value)} 
                  className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`} 
                />
                <select 
                  value={newBookCategory} 
                  onChange={(e) => setNewBookCategory(e.target.value)}
                  className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}
                >
                  {categories.filter(c => c !== 'Barchasi').map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input 
                  type="number" 
                  required 
                  placeholder="Nusxalar soni" 
                  value={newBookCopies} 
                  onChange={(e) => setNewBookCopies(Number(e.target.value))} 
                  className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`} 
                />
                <input 
                  type="text" 
                  required 
                  placeholder="PDF fayl nomi (masalan: kitob_nomi.pdf)" 
                  value={newBookPdfUrl} 
                  onChange={(e) => setNewBookPdfUrl(e.target.value)} 
                  className={`px-4 py-3 border rounded-xl text-xs outline-none md:col-span-2 ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`} 
                />
                <textarea 
                  placeholder="Kitob tavsifi (qisqacha mazmuni)..." 
                  value={newBookDesc} 
                  onChange={(e) => setNewBookDesc(e.target.value)} 
                  className={`px-4 py-3 border rounded-xl text-xs outline-none md:col-span-2 ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`} 
                  rows={3}
                />
                <button type="submit" className="md:col-span-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition">
                  Kitobni bazaga qo'shish
                </button>
              </form>
            </div>

            {/* Kitoblarni boshqarish ro'yxati */}
            <div className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-6 rounded-3xl border shadow-sm`}>
              <h3 className="font-bold text-lg mb-4">⚙️ Bazadagi kitoblarni boshqarish</h3>
              <div className="flex flex-col gap-3">
                {books.map(b => (
                  <div key={b.id} className={`p-4 rounded-2xl border flex justify-between items-center ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                    <div>
                      <h4 className="font-bold text-sm">{b.title}</h4>
                      <p className="text-xs opacity-70">{b.author} | {b.category} | Nusxa: {b.totalCopies} ta</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteBook(b.id)}
                      className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition"
                    >
                      🗑 O'chirish
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'myBooks' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl font-bold mb-6">Mening olingan kitoblarim</h2>
            {myBorrowedBooks.length === 0 ? (
              <p className={`text-center py-12 rounded-2xl border ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-slate-100 text-slate-500'}`}>
                Sizda hali olingan kitoblar yo'q.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {myBorrowedBooks.map((item, idx) => (
                  <div key={idx} className={`${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row justify-between items-center gap-4`}>
                    <div>
                      <h3 className="font-bold text-base">{item.book.title}</h3>
                      <p className="text-xs opacity-75 mt-1">Kitobxon: <strong>{item.userName}</strong> ({item.userRole === 'student' ? 'Talaba' : 'O\'qituvchi'})</p>
                      <p className="text-xs opacity-75 mt-0.5">Qaytarish muddati: <strong className="text-sky-500">{item.returnDate}</strong></p>
                    </div>
                    <button 
                      onClick={() => setViewPdfBook(item.book)}
                      className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition"
                    >
                      📄 Kitobni ochish
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* AUTH (LOGIN / REGISTER) MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className={`${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} w-full max-w-md rounded-3xl p-6 shadow-2xl`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">
                {authMode === 'login' ? 'Tizimga kirish' : 'Ro\'yxatdan o\'tish'}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="text-xl">✕</button>
            </div>

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
              {authMode === 'register' && (
                <input 
                  type="text" 
                  required 
                  placeholder="Ism va familiyangiz" 
                  value={authName} 
                  onChange={(e) => setAuthName(e.target.value)} 
                  className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'}`} 
                />
              )}

              <input 
                type="email" 
                required 
                placeholder="Email (admin kirishi uchun: 'admin@gmail.com')" 
                value={authEmail} 
                onChange={(e) => setAuthEmail(e.target.value)} 
                className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'}`} 
              />

              <input 
                type="password" 
                required 
                placeholder="Parolingiz" 
                value={authPassword} 
                onChange={(e) => setAuthPassword(e.target.value)} 
                className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'}`} 
              />

              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setAuthRole('student')} 
                  className={`flex-1 py-2 text-xs rounded-xl border font-bold ${authRole === 'student' ? 'bg-sky-700 text-white' : darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}
                >
                  Talaba
                </button>
                <button 
                  type="button" 
                  onClick={() => setAuthRole('teacher')} 
                  className={`flex-1 py-2 text-xs rounded-xl border font-bold ${authRole === 'teacher' ? 'bg-sky-700 text-white' : darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}
                >
                  O'qituvchi
                </button>
              </div>

              <button type="submit" className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-md mt-2">
                {authMode === 'login' ? 'Kirish' : 'Ro\'yxatdan o\'tish'}
              </button>
            </form>

            <div className="mt-4 text-center">
              <button 
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                className="text-xs text-sky-500 hover:underline"
              >
                {authMode === 'login' ? 'Hisobingiz yo\'qmi? Ro\'yxatdan o\'ting' : 'Hisobingiz bormi? Tizimga kiring'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BUYURTMA MODAL */}
      {selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className={`${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} w-full max-w-md rounded-3xl p-6 shadow-2xl`}>
            <h3 className="text-lg font-bold mb-4">Kitobga buyurtma berish</h3>
            {orderSuccess ? (
              <div className="text-center py-6 text-emerald-500 font-bold">✓ Buyurtma muvaffaqiyatli qabul qilindi!</div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="flex flex-col gap-4">
                <p className="text-sm font-semibold text-sky-500">{selectedBook.title}</p>
                
                {!currentUser && (
                  <input 
                    type="text" 
                    required 
                    value={userName} 
                    onChange={(e) => setUserName(e.target.value)} 
                    placeholder="Ismingiz va familiyangiz" 
                    className={`px-4 py-3 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'}`} 
                  />
                )}

                {currentUser && (
                  <p className="text-xs">Foydalanuvchi: <strong>{currentUser.name}</strong></p>
                )}

                <div className="flex gap-2">
                  <button type="button" onClick={() => setUserRole('student')} className={`flex-1 py-2 text-xs rounded-xl border font-bold ${userRole === 'student' ? 'bg-sky-700 text-white' : darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>Talaba (14 kun)</button>
                  <button type="button" onClick={() => setUserRole('teacher')} className={`flex-1 py-2 text-xs rounded-xl border font-bold ${userRole === 'teacher' ? 'bg-sky-700 text-white' : darkMode ? 'bg-slate-700' : 'bg-slate-50'}`}>O'qituvchi (30 kun)</button>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <button type="button" onClick={() => setSelectedBook(null)} className="px-4 py-2 text-xs opacity-75">Bekor qilish</button>
                  <button type="submit" className="px-6 py-2 text-xs bg-sky-700 text-white rounded-xl font-bold">Tasdiqlash</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SHARHLAR MODAL */}
      {reviewBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className={`${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'} w-full max-w-lg rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">{reviewBook.title} - Sharhlar</h3>
              <button onClick={() => setReviewBook(null)} className="text-xl">✕</button>
            </div>

            <form onSubmit={handleAddReview} className="mb-6 p-4 rounded-2xl bg-sky-50/50 border border-sky-100 flex flex-col gap-3">
              <h4 className="text-xs font-bold text-sky-700">Fikr va baho qoldiring:</h4>
              {!currentUser && (
                <input 
                  type="text" 
                  required 
                  placeholder="Ismingiz" 
                  value={reviewerName} 
                  onChange={(e) => setReviewerName(e.target.value)} 
                  className={`px-3 py-2 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200'}`}
                />
              )}
              {currentUser && (
                <p className="text-xs text-slate-700 font-semibold">Muallif: {currentUser.name}</p>
              )}
              <div className="flex items-center gap-2">
                <span className="text-xs">Baho:</span>
                {[1, 2, 3, 4, 5].map(star => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => setNewRating(star)} 
                    className={`text-lg ${star <= newRating ? 'text-amber-400' : 'text-slate-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea 
                required 
                placeholder="Kitob haqida fikringiz..." 
                value={newComment} 
                onChange={(e) => setNewComment(e.target.value)} 
                className={`px-3 py-2 border rounded-xl text-xs outline-none ${darkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200'}`}
                rows={2}
              />
              <button type="submit" className="py-2 bg-sky-700 text-white text-xs font-bold rounded-xl hover:bg-sky-800">Sharhni saqlash</button>
            </form>

            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold opacity-80">Mavjud sharhlar ({reviewBook.reviews.length}):</h4>
              {reviewBook.reviews.length === 0 ? (
                <p className="text-xs opacity-60 text-center py-4">Hali hech kim sharh qoldirmagan.</p>
              ) : (
                reviewBook.reviews.map(rev => (
                  <div key={rev.id} className={`p-3 rounded-xl border text-xs ${darkMode ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold">{rev.user}</span>
                      <span className="text-amber-400 font-bold">{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p className="opacity-80 mb-1">{rev.comment}</p>
                    <span className="text-[10px] opacity-50">{rev.date}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PDF KO'RISH MODAL */}
      {viewPdfBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
            <div className="bg-sky-700 text-white p-4 px-6 flex justify-between items-center">
              <h3 className="font-bold text-base">{viewPdfBook.title}</h3>
              <div className="flex items-center gap-3">
                <a 
                  href={viewPdfBook.pdfUrl} 
                  download 
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition"
                >
                  ⬇ Yuklab olish
                </a>
                <button onClick={() => setViewPdfBook(null)} className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center">✕</button>
              </div>
            </div>
            
            <div className="flex-1 bg-slate-100 relative">
              <iframe 
                src={viewPdfBook.pdfUrl} 
                className="w-full h-full border-0" 
                title={viewPdfBook.title}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
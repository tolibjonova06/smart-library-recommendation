import React, { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, setToken } from './api';
import type { ApiBook, ApiLoan, ApiRecommendation, ApiUser } from './api';

type Tab = 'catalog' | 'myBooks' | 'recommend' | 'admin';
type Stats = Awaited<ReturnType<typeof api.stats>>;

const CATEGORIES = ['Barchasi', 'Dasturlash', 'Matematika', 'Tarix', 'Badiiy adabiyot'];

function loadUser(): ApiUser | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as ApiUser) : null;
  } catch {
    return null;
  }
}

function saveUser(u: ApiUser | null) {
  try {
    if (u) localStorage.setItem('user', JSON.stringify(u));
    else localStorage.removeItem('user');
  } catch {
    /* ignore */
  }
}

function roleName(r: string) {
  return r === 'admin' ? 'Admin' : r === 'teacher' ? "O'qituvchi" : 'Talaba';
}

function statusName(s: string) {
  return s === 'returned' ? 'Qaytarilgan' : s === 'overdue' ? "Muddati o'tgan" : 'Faol';
}

function errText(e: unknown): string {
  const m = e instanceof Error ? e.message : 'Xato';
  return m === 'Failed to fetch' ? "Serverga ulanib bo'lmadi. Backend ishlayaptimi?" : m;
}

export default function App() {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState<Tab>('catalog');
  const [user, setUser] = useState<ApiUser | null>(loadUser);
  const [books, setBooks] = useState<ApiBook[]>([]);
  const [category, setCategory] = useState('Barchasi');
  const [search, setSearch] = useState('');
  const [loans, setLoans] = useState<ApiLoan[]>([]);
  const [recs, setRecs] = useState<ApiRecommendation[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  // Auth oynasi
  const [showAuth, setShowAuth] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fName, setFName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [authError, setAuthError] = useState('');

  // Baho oynasi va PDF oynasi
  const [rateBook, setRateBook] = useState<ApiBook | null>(null);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  const [pdfBook, setPdfBook] = useState<ApiBook | null>(null);

  // Admin formasi
  const [aTitle, setATitle] = useState('');
  const [aAuthor, setAAuthor] = useState('');
  const [aCategory, setACategory] = useState('Dasturlash');
  const [aCopies, setACopies] = useState(3);
  const [aPdf, setAPdf] = useState('');
  const [aDesc, setADesc] = useState('');

  const notify = (text: string, ok = true) => {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3500);
  };

  const logout = () => {
    setToken(null);
    saveUser(null);
    setUser(null);
    setTab('catalog');
  };

  const handleError = (e: unknown) => {
    const text = errText(e);
    notify(text, false);
    if (text.includes('Tizimga kirish')) logout();
  };

  const loadBooks = async () => {
    try {
      setBooks(await api.books(search, category));
    } catch (e) {
      handleError(e);
    }
  };

  const loadPrivate = async () => {
    if (!user) {
      setLoans([]);
      setRecs([]);
      setStats(null);
      return;
    }
    try {
      setLoans(await api.myLoans());
      setRecs(await api.recommendations());
      if (user.role === 'admin') setStats(await api.stats());
    } catch (e) {
      handleError(e);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [search, category]);

  useEffect(() => {
    loadPrivate();
  }, [user]);

  const submitAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(fName, email, password, role);
      setToken(res.token);
      saveUser(res.user);
      setUser(res.user);
      setShowAuth(false);
      setPassword('');
    } catch (err) {
      setAuthError(errText(err));
    }
  };

  const borrow = async (id: number, title: string) => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    try {
      const loan = await api.borrow(id);
      notify(`"${title}" olindi. Qaytarish muddati: ${loan.due_date}`);
      await loadBooks();
      await loadPrivate();
    } catch (e) {
      handleError(e);
    }
  };

  const returnBook = async (loanId: number) => {
    try {
      await api.returnLoan(loanId);
      notify('Kitob qaytarildi');
      await loadBooks();
      await loadPrivate();
    } catch (e) {
      handleError(e);
    }
  };

  const submitRating = async (e: FormEvent) => {
    e.preventDefault();
    if (!rateBook) return;
    if (!user) {
      setRateBook(null);
      setShowAuth(true);
      return;
    }
    try {
      await api.rate(rateBook.id, score, comment);
      notify('Bahoyingiz saqlandi');
      setRateBook(null);
      setComment('');
      setScore(5);
      await loadBooks();
      await loadPrivate();
    } catch (err) {
      handleError(err);
    }
  };

  const submitBook = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.addBook({
        title: aTitle,
        author: aAuthor,
        category: aCategory,
        total_copies: aCopies,
        description: aDesc,
        pdf_url: aPdf || undefined,
      });
      notify("Kitob qo'shildi");
      setATitle('');
      setAAuthor('');
      setAPdf('');
      setADesc('');
      await loadBooks();
      await loadPrivate();
    } catch (err) {
      handleError(err);
    }
  };

  const removeBook = async (b: ApiBook) => {
    if (!window.confirm(`"${b.title}" kitobini o'chirasizmi?`)) return;
    try {
      await api.deleteBook(b.id);
      notify("Kitob o'chirildi");
      await loadBooks();
      await loadPrivate();
    } catch (err) {
      handleError(err);
    }
  };

  const card = dark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200';
  const input = `px-4 py-3 border rounded-xl text-sm outline-none w-full ${
    dark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'
  }`;
  const modalBg = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60';
  const modalBox = `w-full max-w-md rounded-3xl p-6 shadow-2xl ${
    dark ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'
  }`;

  const tabBtn = (t: Tab, label: string) => (
    <button
      key={t}
      onClick={() => setTab(t)}
      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
        tab === t ? 'bg-white text-sky-800 shadow-md' : 'text-white hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className={`min-h-screen ${dark ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`${dark ? 'bg-slate-800' : 'bg-sky-700'} text-white shadow-lg sticky top-0 z-40`}>
        <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">📚 Smart Library</h1>
            <p className="text-xs opacity-90">Aqlli kutubxonani boshqarish va tavsiya berish tizimi</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {tabBtn('catalog', '📚 Katalog')}
            {user && tabBtn('recommend', '✨ Tavsiyalar')}
            {user && tabBtn('myBooks', `📥 Olinganlar (${loans.filter((l) => !l.return_date).length})`)}
            {user?.role === 'admin' && tabBtn('admin', '⚡ Admin')}
            {user ? (
              <span className="text-xs bg-white/10 px-3 py-1.5 rounded-2xl">
                👤 <b>{user.full_name}</b> ({roleName(user.role)})
                <button onClick={logout} className="ml-2 px-2.5 py-1 bg-rose-500 hover:bg-rose-600 rounded-xl font-bold">
                  Chiqish
                </button>
              </span>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-xs font-bold rounded-2xl"
              >
                🔐 Kirish / Ro'yxatdan o'tish
              </button>
            )}
            <button onClick={() => setDark(!dark)} className="p-2 rounded-2xl bg-white/10 text-lg">
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {msg && (
        <div
          className={`fixed top-24 right-6 z-50 px-4 py-3 rounded-xl text-sm font-semibold shadow-lg ${
            msg.ok ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
          }`}
        >
          {msg.text}
        </div>
      )}

      <main className="container mx-auto px-6 py-8">
        {tab === 'catalog' && (
          <>
            <div className={`${card} p-6 rounded-3xl border shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between`}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Kitob nomi yoki muallif..."
                className={`${input} md:w-1/2`}
              />
              <div className="flex gap-2 flex-wrap justify-center">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                      category === c
                        ? 'bg-sky-700 text-white border-sky-700'
                        : dark
                        ? 'bg-slate-700 border-slate-600'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {books.length === 0 ? (
              <p className={`${card} text-center py-12 rounded-3xl border opacity-80`}>Kitoblar topilmadi.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((b) => (
                  <div key={b.id} className={`${card} rounded-3xl border shadow-sm p-6 flex flex-col justify-between`}>
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-sky-50 text-sky-800">
                          {b.category}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            b.available_copies > 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                          }`}
                        >
                          {b.available_copies > 0 ? `Mavjud: ${b.available_copies} ta` : 'Mavjud emas'}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold mb-1">{b.title}</h3>
                      <p className="text-xs opacity-75 mb-2">
                        Muallif: <b>{b.author}</b>
                      </p>
                      <div className="text-xs mb-3">
                        <span className="text-amber-500 font-bold">⭐ {b.avg_rating > 0 ? b.avg_rating : 'Yangi'}</span>{' '}
                        <button onClick={() => setRateBook(b)} className="text-sky-500 hover:underline">
                          ({b.reviews_count} baho) · baho berish
                        </button>
                      </div>
                      <p className="text-xs opacity-70 line-clamp-3 mb-5">{b.description}</p>
                    </div>
                    <div className="flex flex-col gap-2 pt-4 border-t border-slate-200/40">
                      <button
                        onClick={() => setPdfBook(b)}
                        disabled={!b.pdf_url}
                        className="w-full py-2.5 rounded-xl text-xs font-bold border bg-emerald-50 text-emerald-800 border-emerald-200 disabled:opacity-40"
                      >
                        📄 PDF ni o'qish
                      </button>
                      <button
                        onClick={() => borrow(b.id, b.title)}
                        disabled={b.available_copies < 1}
                        className="w-full py-2.5 rounded-xl text-xs font-bold bg-sky-700 text-white hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-500"
                      >
                        {b.available_copies > 0 ? 'Kitobni olish' : 'Mavjud emas'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'recommend' && user && (
          <div className="max-w-3xl mx-auto">
            <h2 className="text-xl font-bold mb-2">✨ Siz uchun tavsiyalar</h2>
            <p className="text-xs opacity-70 mb-6">
              Olgan kitoblaringiz, boshqa o'quvchilarning tanlovi, ommabopligi va baholar asosida hisoblangan.
            </p>
            <div className="flex flex-col gap-4">
              {recs.map((r) => (
                <div key={r.id} className={`${card} p-5 rounded-2xl border flex justify-between items-center gap-4`}>
                  <div>
                    <h3 className="font-bold">{r.title}</h3>
                    <p className="text-xs opacity-75">
                      {r.author} · {r.category} · Ball: <b>{r.score}</b>
                    </p>
                  </div>
                  <button
                    onClick={() => borrow(r.id, r.title)}
                    disabled={r.available_copies < 1}
                    className="px-4 py-2 bg-sky-700 text-white text-xs font-bold rounded-xl disabled:bg-slate-300"
                  >
                    Olish
                  </button>
                </div>
              ))}
              {recs.length === 0 && <p className="opacity-70">Hozircha tavsiya yo'q.</p>}
            </div>
          </div>
        )}

        {tab === 'myBooks' && user && (
          <div className="max-w-3xl mx-auto">
            <h2 className="text-xl font-bold mb-6">Mening kitoblarim</h2>
            <div className="flex flex-col gap-4">
              {loans.map((l) => (
                <div key={l.id} className={`${card} p-5 rounded-2xl border flex justify-between items-center gap-4`}>
                  <div>
                    <h3 className="font-bold">{l.title}</h3>
                    <p className="text-xs opacity-75">
                      Olingan: {l.borrow_date} · Muddati: <b>{l.due_date}</b> · Holati: <b>{statusName(l.status)}</b>
                    </p>
                  </div>
                  {!l.return_date && (
                    <button
                      onClick={() => returnBook(l.id)}
                      className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                    >
                      Qaytarish
                    </button>
                  )}
                </div>
              ))}
              {loans.length === 0 && <p className="opacity-70">Sizda hali olingan kitoblar yo'q.</p>}
            </div>
          </div>
        )}

        {tab === 'admin' && user?.role === 'admin' && (
          <div className="max-w-5xl mx-auto flex flex-col gap-8">
            <h2 className="text-2xl font-bold">⚡ Administrator paneli</h2>
            {stats && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    ['Kitoblar', stats.books],
                    ['Foydalanuvchilar', stats.users],
                    ['Faol ijaralar', stats.active_loans],
                    ["Muddati o'tgan", stats.overdue_loans],
                  ].map(([label, value]) => (
                    <div key={String(label)} className={`${card} p-5 rounded-2xl border`}>
                      <p className="text-xs opacity-70">{label}</p>
                      <p className="text-3xl font-extrabold text-sky-600 mt-1">{value}</p>
                    </div>
                  ))}
                </div>
                <div className={`${card} p-5 rounded-2xl border`}>
                  <h3 className="font-bold mb-2">Eng ko'p olingan kitoblar</h3>
                  {stats.top_books.length === 0 && <p className="text-xs opacity-70">Hozircha ma'lumot yo'q.</p>}
                  {stats.top_books.map((t) => (
                    <p key={t.title} className="text-sm">
                      {t.title}: <b>{t.borrow_count}</b> marta
                    </p>
                  ))}
                </div>
              </>
            )}

            <div className={`${card} p-6 rounded-3xl border`}>
              <h3 className="font-bold text-lg mb-4">➕ Yangi kitob qo'shish</h3>
              <form onSubmit={submitBook} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input required placeholder="Kitob nomi" value={aTitle} onChange={(e) => setATitle(e.target.value)} className={input} />
                <input required placeholder="Muallifi" value={aAuthor} onChange={(e) => setAAuthor(e.target.value)} className={input} />
                <select value={aCategory} onChange={(e) => setACategory(e.target.value)} className={input}>
                  {CATEGORIES.filter((c) => c !== 'Barchasi').map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input type="number" min={1} required value={aCopies} onChange={(e) => setACopies(Number(e.target.value))} className={input} />
                <input placeholder="PDF manzili (ixtiyoriy)" value={aPdf} onChange={(e) => setAPdf(e.target.value)} className={`${input} md:col-span-2`} />
                <textarea placeholder="Qisqacha tavsif" value={aDesc} onChange={(e) => setADesc(e.target.value)} className={`${input} md:col-span-2`} rows={3} />
                <button type="submit" className="md:col-span-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl">
                  Kitobni qo'shish
                </button>
              </form>
            </div>

            <div className={`${card} p-6 rounded-3xl border`}>
              <h3 className="font-bold text-lg mb-4">⚙️ Kitoblarni boshqarish</h3>
              <div className="flex flex-col gap-3">
                {books.map((b) => (
                  <div key={b.id} className="flex justify-between items-center gap-3 p-3 rounded-2xl border border-slate-200/50">
                    <div>
                      <p className="font-bold text-sm">{b.title}</p>
                      <p className="text-xs opacity-70">
                        {b.author} · {b.category} · {b.available_copies}/{b.total_copies}
                      </p>
                    </div>
                    <button onClick={() => removeBook(b)} className="px-3 py-1.5 bg-rose-500 text-white text-xs font-bold rounded-xl">
                      🗑 O'chirish
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {showAuth && (
        <div className={modalBg}>
          <div className={modalBox}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">{mode === 'login' ? 'Tizimga kirish' : "Ro'yxatdan o'tish"}</h3>
              <button onClick={() => setShowAuth(false)} className="text-xl">✕</button>
            </div>
            <form onSubmit={submitAuth} className="flex flex-col gap-3">
              {mode === 'register' && (
                <input required placeholder="Ism va familiya" value={fName} onChange={(e) => setFName(e.target.value)} className={input} />
              )}
              <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
              <input type="password" required placeholder="Parol (kamida 6 belgi)" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
              {mode === 'register' && (
                <div className="flex gap-2">
                  {(['student', 'teacher'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 py-2 text-xs rounded-xl border font-bold ${role === r ? 'bg-sky-700 text-white' : ''}`}
                    >
                      {roleName(r)}
                    </button>
                  ))}
                </div>
              )}
              {authError && <p className="text-xs text-rose-500 font-semibold">{authError}</p>}
              <button type="submit" className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl">
                {mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}
              </button>
            </form>
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setAuthError('');
              }}
              className="mt-4 text-xs text-sky-500 hover:underline"
            >
              {mode === 'login' ? "Hisobingiz yo'qmi? Ro'yxatdan o'ting" : 'Hisobingiz bormi? Kiring'}
            </button>
          </div>
        </div>
      )}

      {rateBook && (
        <div className={modalBg}>
          <div className={modalBox}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">{rateBook.title}: baho berish</h3>
              <button onClick={() => setRateBook(null)} className="text-xl">✕</button>
            </div>
            <form onSubmit={submitRating} className="flex flex-col gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScore(s)}
                    className={`text-2xl ${s <= score ? 'text-amber-400' : 'text-slate-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea placeholder="Fikringiz (ixtiyoriy)" value={comment} onChange={(e) => setComment(e.target.value)} className={input} rows={3} />
              <button type="submit" className="py-3 bg-sky-700 text-white text-sm font-bold rounded-xl">
                Saqlash
              </button>
            </form>
          </div>
        </div>
      )}

       {pdfBook && pdfBook.pdf_url && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-3xl overflow-hidden flex flex-col">
            <div className="bg-sky-700 text-white p-4 px-6 flex justify-between items-center">
              <h3 className="font-bold">{pdfBook.title}</h3>
              <button onClick={() => setPdfBook(null)} className="text-2xl leading-none">×</button>
            </div>
            <iframe src={pdfBook.pdf_url} title={pdfBook.title} className="flex-1 w-full" />
          </div>
        </div>
      )}
    </div>
  );
}
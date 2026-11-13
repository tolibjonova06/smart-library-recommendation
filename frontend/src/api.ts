const BASE = ((import.meta as any).env?.VITE_API_URL as string) || 'http://localhost:5000';

export function getToken(): string | null {
  try { return localStorage.getItem('token'); } catch { return null; }
}
export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  } catch { /* ignore */ }
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).error || 'Server xatosi');
  return data as T;
}

export interface ApiUser { id: number; full_name: string; email: string; role: 'student' | 'teacher' | 'admin' }
export interface ApiBook {
  id: number; title: string; author: string; category: string;
  published_year: number | null; description: string | null; pages: number | null;
  total_copies: number; available_copies: number; location: string | null;
  pdf_url: string | null; avg_rating: number; reviews_count: number;
}
export interface ApiLoan {
  id: number; book_id: number; title: string;
  borrow_date: string; due_date: string; return_date: string | null;
  status: 'active' | 'returned' | 'overdue';
}
export interface ApiRecommendation {
  id: number; title: string; author: string; category: string; available_copies: number; score: number;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ user: ApiUser; token: string }>('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (full_name: string, email: string, password: string, role: string) =>
    request<{ user: ApiUser; token: string }>('/api/auth/register', { method: 'POST', body: { full_name, email, password, role } }),
  books: (q?: string, category?: string) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (category && category !== 'Barchasi') p.set('category', category);
    const qs = p.toString();
    return request<ApiBook[]>(`/api/books${qs ? `?${qs}` : ''}`);
  },
  addBook: (book: Record<string, unknown>) => request<ApiBook>('/api/books', { method: 'POST', body: book }),
  deleteBook: (id: number) => request<{ message: string }>(`/api/books/${id}`, { method: 'DELETE' }),
  rate: (bookId: number, score: number, comment: string) =>
    request(`/api/books/${bookId}/ratings`, { method: 'POST', body: { score, comment } }),
  borrow: (book_id: number) => request<ApiLoan>('/api/loans', { method: 'POST', body: { book_id } }),
  returnLoan: (id: number) => request<{ message: string }>(`/api/loans/${id}/return`, { method: 'POST' }),
  myLoans: () => request<ApiLoan[]>('/api/loans/my'),
  recommendations: () => request<ApiRecommendation[]>('/api/recommendations'),
  stats: () => request<{ books: number; users: number; active_loans: number; overdue_loans: number; top_books: { title: string; borrow_count: number }[] }>('/api/stats'),
};
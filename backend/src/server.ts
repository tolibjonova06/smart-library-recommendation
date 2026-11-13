import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { pool } from './db';
import { AuthRequest, requireAuth, requireRole, signToken } from './auth';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Smart Library API ishlayapti!', status: 'success' });
});

// ===================== AUTH =====================

app.post('/api/auth/register', async (req: Request, res: Response) => {
  const { full_name, email, password, role } = req.body;
  if (!full_name || !email || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Ism, email va kamida 6 belgili parol kerak' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const userRole = role === 'teacher' ? 'teacher' : 'student'; // admin o'zi ro'yxatdan o'ta olmaydi

  const exists = await pool.query('SELECT 1 FROM users WHERE email = $1', [cleanEmail]);
  if (exists.rowCount) {
    return res.status(409).json({ error: 'Bu email allaqachon ro\'yxatdan o\'tgan' });
  }

  const hash = await bcrypt.hash(String(password), 10);
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, role`,
    [String(full_name).trim(), cleanEmail, hash, userRole]
  );
  const user = result.rows[0];
  res.status(201).json({ user, token: signToken({ id: user.id, role: user.role }) });
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email va parol kerak' });
  }
  const result = await pool.query(
    'SELECT id, full_name, email, role, password_hash FROM users WHERE email = $1',
    [String(email).trim().toLowerCase()]
  );
  const u = result.rows[0];
  if (!u || !(await bcrypt.compare(String(password), u.password_hash))) {
    return res.status(401).json({ error: 'Email yoki parol noto\'g\'ri' });
  }
  res.json({
    user: { id: u.id, full_name: u.full_name, email: u.email, role: u.role },
    token: signToken({ id: u.id, role: u.role }),
  });
});

// ===================== KITOBLAR =====================

app.get('/api/books', async (req: Request, res: Response) => {
  const category = req.query.category ? String(req.query.category) : null;
  const q = req.query.q ? String(req.query.q) : null;
  const result = await pool.query(
    `SELECT b.id, b.title, a.full_name AS author, c.name AS category,
            b.published_year, b.description, b.pages, b.total_copies,
            b.available_copies, b.location, b.pdf_url,
            COALESCE(ROUND(AVG(r.score), 1), 0)::float AS avg_rating,
            COUNT(r.id)::int AS reviews_count
     FROM books b
     JOIN authors a ON a.id = b.author_id
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN ratings r ON r.book_id = b.id
     WHERE ($1::text IS NULL OR c.name = $1)
       AND ($2::text IS NULL OR b.title ILIKE '%' || $2 || '%'
                              OR a.full_name ILIKE '%' || $2 || '%')
     GROUP BY b.id, a.full_name, c.name
     ORDER BY b.title`,
    [category, q]
  );
  res.json(result.rows);
});

app.post('/api/books', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response) => {
  const { title, author, category, total_copies, description, pdf_url, published_year, pages, location } = req.body;
  const copies = Number(total_copies);
  if (!title || !author || !category || !Number.isInteger(copies) || copies < 1) {
    return res.status(400).json({ error: 'Nomi, muallif, kategoriya va nusxalar soni (>=1) kerak' });
  }
  const a = await pool.query(
    `INSERT INTO authors (full_name) VALUES ($1)
     ON CONFLICT (full_name) DO UPDATE SET full_name = EXCLUDED.full_name RETURNING id`,
    [String(author).trim()]
  );
  const c = await pool.query(
    `INSERT INTO categories (name) VALUES ($1)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
    [String(category).trim()]
  );
  const result = await pool.query(
    `INSERT INTO books (title, author_id, category_id, published_year, description, pages,
                        total_copies, available_copies, location, pdf_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9) RETURNING *`,
    [String(title).trim(), a.rows[0].id, c.rows[0].id, published_year || null,
     description || null, pages || null, copies, location || null, pdf_url || null]
  );
  res.status(201).json(result.rows[0]);
});

app.delete('/api/books/:id', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response) => {
  const result = await pool.query('DELETE FROM books WHERE id = $1', [Number(req.params.id)]);
  if (!result.rowCount) return res.status(404).json({ error: 'Kitob topilmadi' });
  res.json({ message: 'Kitob o\'chirildi' });
});

// ===================== BAHOLAR =====================

app.post('/api/books/:id/ratings', requireAuth, async (req: AuthRequest, res: Response) => {
  const score = Number(req.body.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: 'Baho 1 dan 5 gacha bo\'lishi kerak' });
  }
  const result = await pool.query(
    `INSERT INTO ratings (user_id, book_id, score, comment)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, book_id)
     DO UPDATE SET score = EXCLUDED.score, comment = EXCLUDED.comment
     RETURNING *`,
    [req.user!.id, Number(req.params.id), score, req.body.comment || null]
  );
  res.status(201).json(result.rows[0]);
});

// ===================== IJARA =====================

app.post('/api/loans', requireAuth, async (req: AuthRequest, res: Response) => {
  const bookId = Number(req.body.book_id);
  if (!Number.isInteger(bookId)) {
    return res.status(400).json({ error: 'book_id kerak' });
  }
  const userId = req.user!.id;
  const days = req.user!.role === 'teacher' ? 30 : 14;

  const dup = await pool.query(
    'SELECT 1 FROM loans WHERE user_id = $1 AND book_id = $2 AND return_date IS NULL',
    [userId, bookId]
  );
  if (dup.rowCount) {
    return res.status(400).json({ error: 'Bu kitob sizda allaqachon bor' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const upd = await client.query(
      `UPDATE books SET available_copies = available_copies - 1
       WHERE id = $1 AND available_copies > 0 RETURNING id`,
      [bookId]
    );
    if (!upd.rowCount) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Kitob topilmadi yoki hozir mavjud emas' });
    }
    const loan = await client.query(
      `INSERT INTO loans (user_id, book_id, due_date)
       VALUES ($1, $2, CURRENT_DATE + $3::int)
       RETURNING id, book_id, borrow_date::text, due_date::text, status`,
      [userId, bookId, days]
    );
    await client.query('COMMIT');
    res.status(201).json(loan.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

app.post('/api/loans/:id/return', requireAuth, async (req: AuthRequest, res: Response) => {
  const loanId = Number(req.params.id);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT * FROM loans WHERE id = $1 FOR UPDATE', [loanId]);
    const loan = found.rows[0];
    if (!loan) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Ijara topilmadi' });
    }
    if (loan.user_id !== req.user!.id && req.user!.role !== 'admin') {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Bu ijara sizniki emas' });
    }
    if (loan.return_date) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Kitob allaqachon qaytarilgan' });
    }
    await client.query(
      `UPDATE loans SET return_date = CURRENT_DATE, status = 'returned' WHERE id = $1`,
      [loanId]
    );
    await client.query(
      'UPDATE books SET available_copies = available_copies + 1 WHERE id = $1',
      [loan.book_id]
    );
    await client.query('COMMIT');
    res.json({ message: 'Kitob qaytarildi' });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

app.get('/api/loans/my', requireAuth, async (req: AuthRequest, res: Response) => {
  const result = await pool.query(
    `SELECT l.id, l.book_id, b.title, l.borrow_date::text, l.due_date::text, l.return_date::text,
            CASE WHEN l.return_date IS NOT NULL THEN 'returned'
                 WHEN l.due_date < CURRENT_DATE THEN 'overdue'
                 ELSE 'active' END AS status
     FROM loans l JOIN books b ON b.id = l.book_id
     WHERE l.user_id = $1
     ORDER BY l.borrow_date DESC, l.id DESC`,
    [req.user!.id]
  );
  res.json(result.rows);
});

app.get('/api/loans/overdue', requireAuth, requireRole('admin'), async (_req: AuthRequest, res: Response) => {
  const result = await pool.query(
    `SELECT l.id, u.full_name, u.email, b.title, l.due_date::text,
            (CURRENT_DATE - l.due_date) AS days_late
     FROM loans l
     JOIN users u ON u.id = l.user_id
     JOIN books b ON b.id = l.book_id
     WHERE l.return_date IS NULL AND l.due_date < CURRENT_DATE
     ORDER BY l.due_date`
  );
  res.json(result.rows);
});

// ===================== STATISTIKA =====================

app.get('/api/stats', requireAuth, requireRole('admin'), async (_req: AuthRequest, res: Response) => {
  const totals = await pool.query(
    `SELECT (SELECT COUNT(*) FROM books)::int AS books,
            (SELECT COUNT(*) FROM users)::int AS users,
            (SELECT COUNT(*) FROM loans WHERE return_date IS NULL)::int AS active_loans,
            (SELECT COUNT(*) FROM loans WHERE return_date IS NULL AND due_date < CURRENT_DATE)::int AS overdue_loans`
  );
  const top = await pool.query(
    `SELECT b.title, COUNT(l.id)::int AS borrow_count
     FROM books b JOIN loans l ON l.book_id = b.id
     GROUP BY b.id ORDER BY borrow_count DESC LIMIT 5`
  );
  res.json({ ...totals.rows[0], top_books: top.rows });
});

// ===================== TAVSIYA TIZIMI =====================

app.get('/api/recommendations', requireAuth, async (req: AuthRequest, res: Response) => {
  const result = await pool.query(
    `WITH my_loans AS (
       SELECT DISTINCT book_id FROM loans WHERE user_id = $1
     ),
     my_cats AS (
       SELECT b.category_id, COUNT(*) AS cnt
       FROM loans l JOIN books b ON b.id = l.book_id
       WHERE l.user_id = $1 GROUP BY b.category_id
     ),
     my_authors AS (
       SELECT b.author_id, COUNT(*) AS cnt
       FROM loans l JOIN books b ON b.id = l.book_id
       WHERE l.user_id = $1 GROUP BY b.author_id
     ),
     similar_users AS (
       SELECT DISTINCT l2.user_id
       FROM loans l1 JOIN loans l2 ON l2.book_id = l1.book_id AND l2.user_id <> $1
       WHERE l1.user_id = $1
     ),
     co AS (
       SELECT book_id, COUNT(DISTINCT user_id) AS cnt
       FROM loans WHERE user_id IN (SELECT user_id FROM similar_users)
       GROUP BY book_id
     ),
     pop AS (SELECT book_id, COUNT(*) AS cnt FROM loans GROUP BY book_id),
     rat AS (SELECT book_id, AVG(score) AS avg FROM ratings GROUP BY book_id)
     SELECT b.id, b.title, a.full_name AS author, c.name AS category,
            b.available_copies,
            ROUND((COALESCE(mc.cnt, 0) * 3 + COALESCE(ma.cnt, 0) * 2
                 + COALESCE(co.cnt, 0) * 2 + COALESCE(pop.cnt, 0) * 0.5
                 + COALESCE(rat.avg, 0))::numeric, 2)::float AS score
     FROM books b
     JOIN authors a ON a.id = b.author_id
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN my_cats mc ON mc.category_id = b.category_id
     LEFT JOIN my_authors ma ON ma.author_id = b.author_id
     LEFT JOIN co ON co.book_id = b.id
     LEFT JOIN pop ON pop.book_id = b.id
     LEFT JOIN rat ON rat.book_id = b.id
     WHERE b.id NOT IN (SELECT book_id FROM my_loans)
     ORDER BY score DESC, b.title
     LIMIT 5`,
    [req.user!.id]
  );
  res.json(result.rows);
});// ===================== XATOLARNI USHLASH =====================

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Server xatosi' });
});

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT} portida ishga tushdi!`);
});
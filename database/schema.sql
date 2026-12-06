-- Smart Library: ma'lumotlar bazasi sxemasi (PostgreSQL)

CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'student'
                  CHECK (role IN ('student', 'teacher', 'admin')),
    phone         VARCHAR(30),
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE authors (
    id        SERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE books (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(200) NOT NULL,
    author_id        INT NOT NULL REFERENCES authors(id),
    category_id      INT NOT NULL REFERENCES categories(id),
    isbn             VARCHAR(30),
    published_year   INT,
    description      TEXT,
    pages            INT,
    total_copies     INT NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
    available_copies INT NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
    location         VARCHAR(20),
    pdf_url          VARCHAR(300),
    cover_url        VARCHAR(300),
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    CHECK (available_copies <= total_copies)
);

CREATE TABLE loans (
    id          SERIAL PRIMARY KEY,
    user_id     INT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id     INT  NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    borrow_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date    DATE NOT NULL,
    return_date DATE,
    status      VARCHAR(20) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'returned', 'overdue'))
);

CREATE TABLE reservations (
    id          SERIAL PRIMARY KEY,
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id     INT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    reserved_at TIMESTAMP NOT NULL DEFAULT NOW(),
    status      VARCHAR(20) NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'fulfilled', 'cancelled'))
);

CREATE TABLE ratings (
    id         SERIAL PRIMARY KEY,
    user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id    INT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    score      INT NOT NULL CHECK (score BETWEEN 1 AND 5),
    comment    TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, book_id)
);

CREATE TABLE favorites (
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id INT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, book_id)
);

CREATE INDEX idx_books_category ON books(category_id);
CREATE INDEX idx_loans_user     ON loans(user_id);
CREATE INDEX idx_loans_book     ON loans(book_id);
CREATE INDEX idx_ratings_book   ON ratings(book_id);

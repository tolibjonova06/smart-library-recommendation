INSERT INTO categories (name) VALUES ('Dasturlash'), ('Matematika'), ('Tarix'), ('Badiiy adabiyot');

INSERT INTO authors (full_name) VALUES
 ('Jeyms Klir'), ('Fedor Dostoyevskiy'), ('Tolibjonova Shaxlo'),
 ('A. Rahimov'), ('Ё. У. Соатов'), ('Sh. Ayupov'),
 ('Alixontura Sog''uniy'), ('Badiiy nashr');

INSERT INTO books (title, author_id, category_id, published_year, description, pages, total_copies, available_copies, location)
SELECT v.title, a.id, c.id, v.yr, v.descr, v.pg, v.cp, v.cp, v.loc
FROM (VALUES
 ('Atom Odatlar', 'Jeyms Klir', 'Badiiy adabiyot', 2023, 'Kichik o''zgarishlar orqali foydali odatlarni shakllantirish haqidagi bestseller.', 320, 5, 'D-01'),
 ('Jinoyat va jazo', 'Fedor Dostoyevskiy', 'Badiiy adabiyot', 2022, 'Inson ruhiyati, vijdon azobi va axloqiy tanlov haqidagi asar.', 550, 4, 'D-02'),
 ('C++ Dasturlash tilini o''rganish', 'Tolibjonova Shaxlo', 'Dasturlash', 2026, 'C++ sintaksisi va OOP tamoyillari.', 280, 4, 'A-10'),
 ('C++ Dasturlash tajribalari', 'A. Rahimov', 'Dasturlash', 2025, 'C++ da masalalar yechish bo''yicha laboratoriya qo''llanmasi.', 210, 3, 'A-11'),
 ('Oliy matematika (1-jild)', 'Ё. У. Соатов', 'Matematika', 1992, 'Analitik geometriya va vektorlar algebrasi asoslari.', 360, 4, 'B-01'),
 ('Oliy matematika (3-jild)', 'Ё. У. Соатов', 'Matematika', 1996, 'Differensial tenglamalar va qatorlar.', 320, 3, 'B-03'),
 ('Chiziqli algebra', 'Sh. Ayupov', 'Matematika', 2024, 'Matritsalar, determinantlar, vektor fazolar.', 290, 3, 'B-05'),
 ('Tarixi Muhammadiy', 'Alixontura Sog''uniy', 'Tarix', 2024, 'Islom tarixiga oid tarixiy-ma''rifiy manba.', 480, 5, 'C-01'),
 ('Avf et Allohim', 'Badiiy nashr', 'Badiiy adabiyot', 2023, 'Ma''naviy-ruhiy tarbiyaga bag''ishlangan asar.', 240, 2, 'D-05')
) AS v(title, author, category, yr, descr, pg, cp, loc)
JOIN authors a    ON a.full_name = v.author
JOIN categories c ON c.name = v.category;
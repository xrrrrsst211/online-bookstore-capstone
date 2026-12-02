
CREATE VIRTUAL TABLE books_fts USING fts5(
    title,
    author,
    content = 'books',
    content_rowid = 'id'
);

CREATE TRIGGER books_fts_ai
AFTER INSERT ON books
BEGIN
    INSERT INTO books_fts(rowid, title, author)
    VALUES (new.id, new.title, new.author);
END;

CREATE TRIGGER books_fts_ad
AFTER DELETE ON books
BEGIN
    INSERT INTO books_fts(
        books_fts, rowid, title, author
    )
    VALUES (
        'delete', old.id, old.title, old.author
    );
END;

CREATE TRIGGER books_fts_au
AFTER UPDATE OF id, title, author ON books
BEGIN
    INSERT INTO books_fts(
        books_fts, rowid, title, author
    )
    VALUES (
        'delete', old.id, old.title, old.author
    );

    INSERT INTO books_fts(rowid, title, author)
    VALUES (new.id, new.title, new.author);
END;

INSERT INTO books_fts(books_fts)
VALUES ('rebuild');

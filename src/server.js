const express = require('express');
const { nanoid } = require('nanoid');

const app = express();
const PORT = 9000;

app.use(express.json());

// In-memory book storage
const books = [];

// Route: POST /books - Add a new book
app.post('/books', (request, response) => {
    const {
        name,
        year,
        author,
        summary,
        publisher,
        pageCount,
        readPage,
        reading
    } = request.body;

    // Validation: name is required
    if (!name) {
        return response.status(400).json({
            status: 'fail',
            message: 'Gagal menambahkan buku. Mohon isi nama buku'
        });
    }

    // Validation: readPage cannot be greater than pageCount
    if (readPage > pageCount) {
        return response.status(400).json({
            status: 'fail',
            message: 'Gagal menambahkan buku. readPage tidak boleh lebih besar dari pageCount'
        });
    }

    const id = nanoid(16);
    const insertedAt = new Date().toISOString();
    const updatedAt = insertedAt;
    const finished = pageCount === readPage;

    const newBook = {
        id,
        name,
        year,
        author,
        summary,
        publisher,
        pageCount,
        readPage,
        finished,
        reading,
        insertedAt,
        updatedAt
    };

    books.push(newBook);

    return response.status(201).json({
        status: 'success',
        message: 'Buku berhasil ditambahkan',
        data: {
            bookId: newBook.id
        }
    });
});

// Route: GET /books - Get all books
app.get('/books', (request, response) => {
    const { name, reading, finished } = request.query;

    let filteredBooks = books;

    // Filter by name (case-insensitive)
    if (name) {
        filteredBooks = filteredBooks.filter(book => 
            book.name.toLowerCase().includes(name.toLowerCase())
        );
    }

    // Filter by reading status
    if (reading !== undefined) {
        const readingBool = reading === '1';
        filteredBooks = filteredBooks.filter(book => book.reading === readingBool);
    }

    // Filter by finished status
    if (finished !== undefined) {
        const finishedBool = finished === '1';
        filteredBooks = filteredBooks.filter(book => book.finished === finishedBool);
    }

    return response.json({
        status: 'success',
        data: {
            books: filteredBooks.map(book => ({
                id: book.id,
                name: book.name,
                publisher: book.publisher
            }))
        }
    });
});

// Route: GET /books/{bookId} - Get book by ID
app.get('/books/:bookId', (request, response) => {
    const { bookId } = request.params;

    const book = books.find(b => b.id === bookId);

    if (!book) {
        return response.status(404).json({
            status: 'fail',
            message: 'Buku tidak ditemukan'
        });
    }

    return response.json({
        status: 'success',
        data: {
            book
        }
    });
});

// Route: PUT /books/{bookId} - Update book
app.put('/books/:bookId', (request, response) => {
    const { bookId } = request.params;
    const {
        name,
        year,
        author,
        summary,
        publisher,
        pageCount,
        readPage,
        reading
    } = request.body;

    // Validation: name is required
    if (!name) {
        return response.status(400).json({
            status: 'fail',
            message: 'Gagal memperbarui buku. Mohon isi nama buku'
        });
    }

    // Validation: readPage cannot be greater than pageCount
    if (readPage > pageCount) {
        return response.status(400).json({
            status: 'fail',
            message: 'Gagal memperbarui buku. readPage tidak boleh lebih besar dari pageCount'
        });
    }

    const index = books.findIndex(b => b.id === bookId);

    if (index === -1) {
        return response.status(404).json({
            status: 'fail',
            message: 'Gagal memperbarui buku. Id tidak ditemukan'
        });
    }

    const updatedAt = new Date().toISOString();
    const finished = pageCount === readPage;

    books[index] = {
        ...books[index],
        name,
        year,
        author,
        summary,
        publisher,
        pageCount,
        readPage,
        reading,
        finished,
        updatedAt
    };

    return response.json({
        status: 'success',
        message: 'Buku berhasil diperbarui'
    });
});

// Route: DELETE /books/{bookId} - Delete book
app.delete('/books/:bookId', (request, response) => {
    const { bookId } = request.params;

    const index = books.findIndex(b => b.id === bookId);

    if (index === -1) {
        return response.status(404).json({
            status: 'fail',
            message: 'Buku gagal dihapus. Id tidak ditemukan'
        });
    }

    books.splice(index, 1);

    return response.json({
        status: 'success',
        message: 'Buku berhasil dihapus'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;

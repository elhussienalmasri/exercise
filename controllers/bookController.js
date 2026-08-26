import db from '../database.js';

export const getBookTitles = async (req, res) => {
  try {
    const books = db.prepare('SELECT title FROM books ORDER BY id').all();
    return res.status(200).json({ success: true, books: books.map((book) => book.title) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

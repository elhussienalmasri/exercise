import { getBooks } from "../services/book.service.js";

export async function fetchBooks(req, res) {
  try {
    const books = await getBooks();

    res.status(200).json({
      success: true,
      count: books.length,
      data: books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

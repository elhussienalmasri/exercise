import Book from "../models/book.model.js";
import { scrapeBooks } from "../scrapers/book.scraper.js";
import { isDatabaseConnected } from "../utils/database-status.js";

export async function getBooks() {
  let books = [];

  // Use MongoDB only if available
  if (isDatabaseConnected()) {
    books = await Book.find();
  }

  // Return cached books
  if (books.length > 0) {
    return books;
  }

  // Scrape books from website
  const scrapedBooks = await scrapeBooks();

  // Save only if MongoDB is available
  if (isDatabaseConnected()) {
    await Book.insertMany(scrapedBooks);

    console.log("Books saved to database");
  } else {
    console.log("MongoDB unavailable. Books were not saved.");
  }

  return scrapedBooks;
}

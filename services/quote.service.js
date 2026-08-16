import Quote from "../models/quote.model.js";
import { scrapeQuotes } from "../scrapers/quote.scraper.js";
import { isDatabaseConnected } from "../utils/database-status.js";

export async function getQuotes() {
  let quotes = [];

  // Use MongoDB only if it is connected
  if (isDatabaseConnected()) {
    quotes = await Quote.find();
  }

  // Return cached quotes
  if (quotes.length > 0) {
    return quotes;
  }

  // Scrape quotes from website
  const scrapedQuotes = await scrapeQuotes();

  // Save only if MongoDB is available
  if (isDatabaseConnected()) {
    await Quote.insertMany(scrapedQuotes);

    console.log("Quotes saved to database");
  } else {
    console.log("MongoDB unavailable. Quotes were not saved.");
  }

  return scrapedQuotes;
}

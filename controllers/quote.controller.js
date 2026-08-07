import { getQuotes } from "../services/quote.service.js";

export async function fetchQuotes(req, res) {
  try {
    const quotes = await getQuotes();

    res.status(200).json({
      success: true,
      count: quotes.length,
      data: quotes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

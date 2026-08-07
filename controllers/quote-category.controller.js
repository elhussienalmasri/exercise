import { getQuotesByTag } from "../services/quote-category.service.js";

export async function getTagQuotes(req, res) {
  try {
    const { tag } = req.params;

    const quotes = await getQuotesByTag(tag);

    if (!quotes) {
      return res.status(404).json({
        success: false,
        message: "No quotes found for this tag.",
      });
    }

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

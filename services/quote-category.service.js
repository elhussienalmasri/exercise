import Tag from "../models/tag.model.js";
import QuoteCategory from "../models/quote-category.model.js";
import AllTag from "../models/allTag.model.js";

import { scrapeQuoteCategory } from "../scrapers/quote-category.scraper.js";
import { isDatabaseConnected } from "../utils/database-status.js";

export async function getQuotesByTag(tagName) {
  let allTags = [];

  // Check available tags only if database exists
  if (isDatabaseConnected()) {
    allTags = await AllTag.find({}, "name");
  }

  // If database has no tags, initialize from scraper
  if (allTags.length === 0) {
    const scrapedTags = await scrapeQuoteCategory(tagName);

    if (scrapedTags?.error) {
      return scrapedTags;
    }
  }

  // Validate tag if tags exist
  if (allTags.length > 0) {
    const tagExists = allTags.some((tag) => tag.name === tagName);

    if (!tagExists) {
      return {
        error: true,

        message: "Invalid tag name",

        availableTags: allTags.map((tag) => tag.name),
      };
    }
  }

  // Use cached quotes only when database exists
  if (isDatabaseConnected()) {
    const existingTag = await Tag.findOne({
      name: tagName,
    });

    if (existingTag) {
      const quotes = await QuoteCategory.find({
        tag: existingTag._id,
      });

      if (quotes.length > 0) {
        return quotes;
      }
    }
  }

  // Scrape quotes
  const result = await scrapeQuoteCategory(tagName);

  if (!result || result.length === 0) {
    return null;
  }

  // Save only if database exists
  if (isDatabaseConnected()) {
    const tag = await Tag.findOneAndUpdate(
      {
        name: tagName,
      },

      {
        name: tagName,
        url: `/tag/${tagName}/`,
      },

      {
        upsert: true,
        new: true,
      },
    );

    const savedQuotes = [];

    for (const item of result) {
      const quote = await QuoteCategory.findOneAndUpdate(
        {
          text: item.text,
        },

        {
          text: item.text,

          author: item.author,

          authorProfile: item.authorProfile,

          tag: tag._id,
        },

        {
          upsert: true,
          new: true,
        },
      );

      savedQuotes.push(quote);
    }

    return savedQuotes;
  }

  // Return scraped data when MongoDB is unavailable
  return result;
}

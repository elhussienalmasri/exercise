import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { select } from "@inquirer/prompts";

import AllTag from "../models/allTag.model.js";
import { connectDB } from "../lib/db.js";
import { isDatabaseConnected } from "../utils/database-status.js";
import mongoose from "mongoose";

export async function getAllTags() {
  let existingTags = [];

  // Use database only if it is connected
  if (isDatabaseConnected()) {
    existingTags = await AllTag.find();
  }

  if (existingTags.length > 0) {
    console.log("Loading tags from database...");

    return existingTags;
  }

  console.log("No tags found. Scraping tags from website...");

  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  await page.goto("https://quotes.toscrape.com/", {
    waitUntil: "networkidle",
  });

  const allTags = await page.locator(".tags-box .tag").evaluateAll((elements) =>
    elements.map((tag) => ({
      name: tag.textContent.trim(),
      url: tag.getAttribute("href"),
    })),
  );

  await browser.close();

  // Save tags only when MongoDB is available
  if (isDatabaseConnected()) {
    await AllTag.insertMany(allTags);

    console.log(`Saved ${allTags.length} tags to database`);
  } else {
    console.log("MongoDB unavailable. Tags were not saved.");
  }

  return allTags;
}

export const scrapeQuoteCategory = async (tagName) => {
  // Load tags from database or website
  const allTags = await getAllTags();

  // Validate tag only if tags exist
  if (allTags.length > 0) {
    const tagExists = allTags.some((tag) => tag.name === tagName);

    if (!tagExists) {
      return {
        error: true,

        message: "Tag does not exist",

        availableTags: allTags.map((tag) => tag.name),
      };
    }
  }

  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  const allQuotes = [];

  let currentPage = 1;

  while (true) {
    const url = `https://quotes.toscrape.com/tag/${tagName}/page/${currentPage}/`;

    console.log(`Scraping URL: ${url}`);

    await page.goto(url, {
      waitUntil: "networkidle",
    });

    const quotes = await page.locator(".quote").evaluateAll((elements) =>
      elements.map((quote) => {
        const text = quote.querySelector(".text");

        const author = quote.querySelector(".author");

        const authorLink = quote.querySelector(".author + a");

        const tags = quote.querySelectorAll(".tag");

        return {
          text: text?.textContent.trim() || "",

          author: author?.textContent.trim() || "",

          authorProfile: authorLink?.getAttribute("href") || "",

          tags: Array.from(tags).map((tag) => tag.textContent.trim()),
        };
      }),
    );

    if (quotes.length === 0) {
      console.log("No more quotes found");

      break;
    }

    allQuotes.push(...quotes);

    console.log(`Found ${quotes.length} quotes`);

    const nextButton = await page.locator(".next a").count();

    if (!nextButton) {
      break;
    }

    currentPage++;
  }

  const fileName = `quotes-${tagName}.json`;

  await writeFile(fileName, JSON.stringify(allQuotes, null, 2));

  console.log(`Saved ${allQuotes.length} quotes to ${fileName}`);

  await browser.close();

  return allQuotes;
};

// Run manually
// node scrapers/quote-category.scraper.js

const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    await connectDB();

    const allTags = await getAllTags();

    const selectedTag = await select({
      message: "Choose a tag:",

      choices: allTags.map((tag) => ({
        name: tag.name,

        value: tag.name,
      })),
    });

    const quotes = await scrapeQuoteCategory(selectedTag);

    if (quotes.error) {
      console.log(quotes.message);

      console.log("Available tags:", quotes.availableTags);

      process.exit(0);
    }

    console.log(`Scraped ${quotes.length} quotes successfully`);
    await mongoose.connection.close();
  } catch (error) {
    console.error("Scraper failed:", error.message);

    process.exit(1);
  }
}

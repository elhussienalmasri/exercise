import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const scrapeQuotes = async () => {
  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  const allQuotes = [];

  let currentPage = 1;

  while (true) {
    const url = `https://quotes.toscrape.com/page/${currentPage}/`;

    console.log(`Scraping page ${currentPage}`);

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

  await writeFile("quotes.json", JSON.stringify(allQuotes, null, 2));

  console.log(`Saved ${allQuotes.length} quotes to quotes.json`);

  await browser.close();

  return allQuotes;
};

// Run manually with:
// node scrapers/quote.scraper.js
const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  scrapeQuotes()
    .then((quotes) => {
      console.log(`Scraped ${quotes.length} quotes`);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

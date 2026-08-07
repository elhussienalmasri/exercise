import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const scrapeBooks = async () => {
  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  const allBooks = [];
  const maxPages = 10;

  for (let currentPage = 1; currentPage <= maxPages; currentPage++) {
    const url = `https://books.toscrape.com/catalogue/page-${currentPage}.html`;

    console.log(`Scraping page ${currentPage}`);

    await page.goto(url, {
      waitUntil: "networkidle",
    });

    const books = await page.locator(".product_pod").evaluateAll((elements) =>
      elements.map((book) => {
        const title = book.querySelector("h3 a");
        const price = book.querySelector(".price_color");
        const stock = book.querySelector(".instock.availability");
        const rating = book.querySelector(".star-rating");

        return {
          title: title?.getAttribute("title") || "",
          price: price?.textContent.trim() || "",
          stock: stock ? "In Stock" : "Out Of Stock",
          rating: rating?.className.split(" ")[1] || "",
          link: title?.getAttribute("href") || "",
        };
      }),
    );

    allBooks.push(...books);

    console.log(`Found ${books.length} books`);
  }

  await writeFile("books.json", JSON.stringify(allBooks, null, 2));

  console.log(`Saved ${allBooks.length} books to books.json`);

  await browser.close();

  return allBooks;
};

// Run manually with:
// node scrapers/book.scraper.js
const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  scrapeBooks()
    .then((books) => {
      console.log(`Scraped ${books.length} books`);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

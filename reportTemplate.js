function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateInventoryReportHTML(data) {
  const { totalBooks, avgPrice, top5, ratings, allBooks } = data;
  
  const top5Rows = top5.map(b => `<tr><td>${escapeHtml(b.title)}</td><td>£${b.price.toFixed(2)}</td></tr>`).join('');
  const ratingRows = ratings.map(r => `<tr><td>${r.rating}</td><td>${r.count}</td></tr>`).join('');
  const allBookRows = allBooks.map(b => `<tr><td>${escapeHtml(b.title)}</td><td>£${b.price.toFixed(2)}</td><td>${escapeHtml(b.rating)}</td></tr>`).join('');
  
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @page { size: A4; margin: 18mm 15mm 20mm; @bottom-center { content: "Bookstore report - page " counter(page) " of " counter(pages); color: #64748b; font-size: 9px; } }
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #172033; }
      h1 { color: #153e75; border-bottom: 3px solid #21a179; padding-bottom: 10px; margin: 0; }
      h2 { color: #153e75; margin-top: 30px; }
      .brand { color: #21a179; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
      
      .summary-card {
        background-color: #eff7f5;
        border-left: 5px solid #21a179;
        border-radius: 6px;
        padding: 15px;
        margin-bottom: 20px;
        font-size: 1.1em;
      }
      
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 0.95em; }
      th, td { border: 1px solid #dee2e6; padding: 10px; text-align: left; }
      th { background-color: #153e75; color: white; font-weight: bold; }
      .footer { position: fixed; bottom: -12mm; left: 0; right: 0; color: #64748b; font-size: 9px; text-align: center; }
      
      /* PDF Page break fix for printing */
      tr { break-inside: avoid; page-break-inside: avoid; }
      thead { display: table-header-group; }
    </style>
  </head>
  <body>
    <div class="brand">Bookstore Analytics</div>
    <h1>Bookstore Inventory Report</h1>
    
    <div class="summary-card">
      <p><strong>Date Generated:</strong> ${new Date().toLocaleDateString()}</p>
      <p><strong>Total Books in Stock:</strong> ${totalBooks}</p>
      <p><strong>Average Price:</strong> £${avgPrice.toFixed(2)}</p>
    </div>
    
    <h2>Top 5 Most Expensive Books</h2>
    <table>
      <thead>
        <tr><th>Title</th><th>Price</th></tr>
      </thead>
      <tbody>
        ${top5Rows}
      </tbody>
    </table>

    <h2>Inventory by Rating</h2>
    <table>
      <thead>
        <tr><th>Star Rating</th><th>Count</th></tr>
      </thead>
      <tbody>
        ${ratingRows}
      </tbody>
    </table>
    
    <h2>Full Inventory Details</h2>
    <table>
      <thead>
        <tr><th>Title</th><th>Price</th><th>Rating</th></tr>
      </thead>
      <tbody>
        ${allBookRows}
      </tbody>
    </table>
    <div class="footer">Bookstore Inventory Report</div>
  </body>
  </html>
  `;
}

export function generateBookReportHTML(book) {
  return `<!DOCTYPE html><html><head><style>
    @page { size: A4; margin: 22mm 18mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #172033; }
    h1 { color: #153e75; border-bottom: 3px solid #21a179; padding-bottom: 10px; }
    .card { margin-top: 28px; background: #eff7f5; border-left: 5px solid #21a179; border-radius: 6px; padding: 24px; }
    dt { color: #64748b; font-size: 12px; font-weight: 700; margin-top: 16px; text-transform: uppercase; }
    dd { margin: 4px 0 0; font-size: 16px; overflow-wrap: anywhere; } a { color: #153e75; }
  </style></head><body><h1>Book Report</h1><div class="card"><dl>
    <dt>Book ID</dt><dd>${book.id}</dd><dt>Title</dt><dd>${escapeHtml(book.title)}</dd>
    <dt>Price</dt><dd>£${book.price.toFixed(2)}</dd><dt>Rating</dt><dd>${escapeHtml(book.rating)}</dd>
    <dt>Source Link</dt><dd><a href="${escapeHtml(book.sourceUrl)}">${escapeHtml(book.sourceUrl)}</a></dd>
  </dl></div></body></html>`;
}

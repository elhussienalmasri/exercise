# 🔄 Background Job API

This API creates reports, processes slow work in the background, and lets clients check report status while processing continues.

This is a demo app that shows a background-job pattern used in real applications.

## ⚙️ Features and Workflows
When you submit a report request, you can optionally provide `fileSize` ("small", "medium", or "large") and `uploadedFilePath`.
*(Note: `uploadedFilePath` is just any string in this app, as it is just a demo path!)*

- **Large File:** Uses `step.sleep()` to wait 10 seconds.
- **Medium File:** Uses `step.sleep()` to wait 5 seconds.
- **Small File:** Uses `step.sleep()` to wait 1 second.
- **No File:** Processed instantly with zero sleeping.

Both of these fields (`fileSize`, `uploadedFilePath`) are optional, but if `fileSize` is chosen, `uploadedFilePath` must be provided. Invalid values return a clear `400` response; common typos such as `medum` receive a suggested correction.

### 📁 File locations

`uploadedFilePath` identifies the source file supplied with a report request.

`filePath` identifies the generated report file after background processing finishes.

`outbox/` stores the generated report files created by the background workflow.

## ▶️ Installation and Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the API Server:**
   ```bash
   npm start
   ```
   During development, you can use `npm run dev` instead to restart the API automatically when source files change.

3. **Start the Inngest Dev Server:** (In a separate terminal)
   ```bash
   npm run inngest
   ```

4. **Optional MongoDB configuration:**
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/reportdb
   ```
   The API uses this local URL by default. If MongoDB is unavailable, report data is stored in memory until the API restarts.


| Test | Method | URL | JSON body | Expected result |
| --- | --- | --- | --- | --- |
| Health check | `GET` | `http://localhost:3000/health` | None | `200` and `{ "status": "ok" }`. |
| List reports | `GET` | `http://localhost:3000/reports` | None | `200` and an array of reports. |
| Create a no-file report | `POST` | `http://localhost:3000/reports` | `{ "topic": "checkout", "notes": "Test report" }` | `202`, an `id`, and `pending`. |
| Create a large-file report | `POST` | `http://localhost:3000/reports` | `{ "topic": "large test", "notes": "Test report", "fileSize": "large", "uploadedFilePath": "uploads/test.json" }` | `202`; the API terminal later prints `process large file`. |
| Test retry behavior | `POST` | `http://localhost:3000/reports` | `{ "topic": "fail", "notes": "Test retries" }` | `202`; `make-report` retries and fails in the dashboard. |
| Test a file-size typo | `POST` | `http://localhost:3000/reports` | `{ "topic": "test", "notes": "Test validation", "fileSize": "medum", "uploadedFilePath": "uploads/test.txt" }` | `400` with a suggestion for `medium`. |
| Test an unknown field | `POST` | `http://localhost:3000/reports` | `{ "topic": "test", "notes": "Test validation", "pdf": "test.pdf" }` | `400` with the allowed input fields. |
| Poll one report | `GET` | `http://localhost:3000/reports/REPORT_ID` | None | Starts as `pending` or `processing`, then becomes `done`. |
| Unknown report | `GET` | `http://localhost:3000/reports/not-a-real-id` | None | `404` and `Report not found`. |

Copy `REPORT_ID` from a successful `POST /reports` response. Only `topic`, `notes`, `fileSize`, and `uploadedFilePath` may be sent to `POST /reports`.

## 🌱 Seed demo data

`npm run seed` creates the following data and sends the event-driven background-function tests.

| Demo data | Purpose | Background function tested |
| --- | --- | --- |
| No-file report | Tests report generation without an uploaded file. | `make-report` |
| Small-file report | Tests the one-second file-processing path. | `make-report` |
| Medium-file report | Tests the five-second file-processing path. | `make-report` |
| Large-file report | Tests the ten-second file-processing path and its API-terminal log. | `make-report` |
| Failure report (`topic: "fail"`) | Tests retries and the final failed status. | `make-report` |
| Expired completed report | Creates an old output file that scheduled cleanup can remove. | `cleanup-reports` |

Before running the seed, start `npm start` or `npm run dev` and `npm run inngest` in separate terminals. Then run `npm run seed` in a third terminal. The seed terminal exits after queuing the events; watch the API terminal for your report-processing `console.log` output, the `npm run inngest` terminal for Dev Server activity, and `http://localhost:8288` for individual Inngest runs and steps.

The seed also sends `test/hello` to run `say-hello`. It queues `make-report` work, but the API process executes that work, so file-processing logs appear in the `npm start` terminal rather than the seed terminal.

## 🔗 Related project

You can find another app built with Inngest [here](https://github.com/elhussienalmasri/exercise/tree/ai-exam-workflow).

## 🧪 Background-function testing

Open `http://localhost:8288/functions` and use **Invoke** to run a function immediately. Cron functions can also be tested by leaving the Dev Server running for their normal schedule.

| Function | Trigger | Test data or body | Expected result |
| --- | --- | --- | --- |
| `say-hello` | Seed event or **Invoke** | `{}` | A completed greeting run appears in the dashboard. |
| `make-report` | `POST /reports` or seed event | Use any successful report request above. | The dashboard shows its steps and the report becomes `done`. |
| `heartbeat` | **Invoke** or every minute | No body; seeded reports provide the status data. | The API terminal prints a pending/processing/done/failed summary. |
| `cleanup-reports` | **Invoke** or every hour | No body; seed creates the expired report and output file. | The expired report and its `outbox/` file are removed. |

## 🗂️ Project structure

```text
background-job/
├── src/
│   ├── app.js                   
│   ├── seed.js                   # Demo data and background-job test events
│   ├── controllers/
│   │   └── report.controller.js 
│   ├── inngest/
│   │   ├── client.js             
│   │   └── functions.js          
│   ├── lib/
│   │   └── mongoose.js           # MongoDB connection and availability check
│   ├── models/
│   │   └── report.model.js       
│   ├── routes/
│   │   └── report.routes.js      # Report API routes
│   └── services/
│       └── report.service.js     
├── outbox/                       # Generated report files
├── package.json                  
└── README.md                     
```


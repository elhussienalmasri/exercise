# 📝 Tasks App

A simple full-stack Tasks Application built with SQLite, Express.js, React.js, and Node.js. The application allows users to create, manage, search, and organize tasks using tags, with task data stored locally in a lightweight SQLite database.

## 🚀 Features

- ✨ Create a new task
- 📄 View all tasks
- ✏️ Update/Edit existing tasks
- 🗑️ Delete tasks
- 🏷️ Assign a tag to each task
- 🕒 Automatically store the task creation time
- 🔍 Search tasks

---

## 🛠️ Tech Stack

### Frontend

- React.js

### Backend

- Node.js
- Express.js

### Database

- SQLite
- better-sqlite3

---

## 📖 API Documentation

This project includes interactive API documentation powered by **Swagger UI**.

After starting the backend server, open the following URL in your browser:

```text
http://localhost:3000/api-docs
```

Using the Swagger UI, you can:

- Browse all available API endpoints.
- View request and response schemas.
- Try API requests directly from your browser.
- Explore example requests and responses.

## Database Initialization

When you start the backend server:

```bash
cd server
npm run dev
```

The application automatically creates a SQLite database named **`task.db`** (if it does not already exist).

### Initial Seed Data

After the database is created, the application checks whether the **`task`** table contains any records.

- If the table is **empty**, a set of initial tasks is automatically inserted.
- If tasks already exist, no additional seed data is added.

Each seeded task includes:

- `created_at` – Automatically set to the current date and time.
- `updated_at` – Automatically set to the current date and time.

### Example

The screenshot below shows the automatically seeded tasks in the database after the first application startup:

![Initial Tasks](images/initial-tasks.png)

## 📂 Project Structure

```
TaskApp
├── README.md
├── client
│   ├── README.md
│   ├── package-lock.json
│   ├── package.json
│   ├── public
│   │   ├── favicon.ico
│   │   ├── index.html
│   │   ├── logo192.png
│   │   ├── logo512.png
│   │   └── manifest.json
│   └── src
│       ├── App.css
│       ├── App.js
│       ├── components
│       ├── context
│       ├── index.css
│       ├── index.js
│       └── logo.svg
├── images
│   └── initial-tasks.png
└── server
    ├── controllers
    │   └── task.controller.js
    ├── database
    │   └── schema.js
    ├── index.js
    ├── lib
    │   ├── db.js
    │   └── swagger.js
    ├── package-lock.json
    ├── package.json
    ├── routes
    │   └── task.route.js
    └── task.db
```

---

## 📌 Task Table

The `task` table contains the following fields:

| Field       | Description                                       |
| ------------| ------------------------------------------------- |
| ID          | Unique identifier for the task                    |
| Title       | Task title                                        |
| Description | Detailed description of the task                  |
| Tag         | Category or label assigned to the task            |
| Done        | Indicates whether the task is completed           |
| Created At  | Automatically generated creation timestamp        |
| Updated At  | Automatically updated timestamp of the last change |

---

## ⚙️ Installation

### Clone the repository

```bash
git clone <repository-url>
cd <project-folder>
```
---

### Install Dependencies

Install the frontend dependencies:

```bash
cd client
npm install
```

Install the backend dependencies:

```bash
cd server
npm install
```

---

## ▶️ Running the Project

### Start the Backend

```bash
cd server
npm run dev
```

### Start the Frontend

```bash
cd client
npm start
```

The React application will start on:

```
http://localhost:3000
```

The Express server will run on the configured port (commonly `5000`).

---

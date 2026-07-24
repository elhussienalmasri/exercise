# 📝 Tasks App

A simple full-stack Tasks Application built with the PERN stack (PostgreSQL, Express.js, React.js, and Node.js). The application allows users to create, manage, search, and organize tasks using tags, with task data stored in a PostgreSQL database accessed through node-postgres (pg).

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

### 🎨 Frontend

- ⚛️ React.js

### ⚙️ Backend

- 🟢 Node.js
- 🚀 Express.js

### 🗄️ Database

- 🐘 PostgreSQL
- 📦 node-postgres (`pg`)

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

---

## 📂 Project Structure

```
TaskApp
├── README.md
├── client
│   ├── Dockerfile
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
│       ├── api
│       ├── components
│       ├── context
│       ├── index.css
│       ├── index.js
│       └── logo.svg
├── docker-compose.yml
├── images
│   └── initial-tasks.png
└── server
    ├── Dockerfile
    ├── controllers
    │   └── task.controller.js
    ├── database
    │   ├── schema.js
    │   └── seed.js
    ├── index.js
    ├── lib
    │   ├── db.js
    │   └── swagger.js
    ├── package-lock.json
    ├── package.json
    └── routes
        └── task.route.js
```

---



## ⚙️ Installation

You can run the application using **Docker Compose** (recommended) or install and run it manually using your preferred package manager (**npm**, **pnpm**, or **Bun**). The examples below use **npm**.

---

# 🐳 Option 1: Docker Compose (Recommended)

### Clone the Repository

```bash
git clone <repository-url>
cd <project-folder>
```

### Configure Environment Variables

Create a `.env` file in the project root:

```env
DB_USER=
DB_PASSWORD=
DB_NAME=

DB_HOST=
DB_PORT=

API_URL=
```

> **Note:** `API_URL` defaults to `http://localhost:5000`.

## ▶️ Running the Project

Build and start the application:

```bash
docker compose up --build
```

This command builds the Docker images (if necessary) and starts the frontend, backend, and PostgreSQL containers.

---

# 📦 Option 2: Package Manager

### Clone the Repository

```bash
git clone <repository-url>
cd <project-folder>
```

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

> **Note:** You can replace `npm` with `pnpm` or `bun` if you prefer.

### Configure the Backend

Create a `.env` file inside the `./server` directory:

```env
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=
DB_NAME=
PORT=
```

> **Note:** `PORT` defaults to `5000`.

### Configure the Frontend

Create a `.env` file inside the `./client` directory:

```env
REACT_APP_API_URL=http://localhost:5000
```

> **Note:** `REACT_APP_API_URL` defaults to `http://localhost:5000`.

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

The React application will be available at:

```text
http://localhost:3000
```

The Express API will be available at:

```text
http://localhost:5000
```

(or on the port specified by the `PORT` environment variable).


## 🗄️ Database Initialization

When you start the backend server:

```bash
cd server
npm run dev
```

The application automatically connects to the configured **PostgreSQL** database and creates the required **`task`** table if it does not already exist.

> **Note:** The PostgreSQL database specified by `DB_NAME` must already exist before starting the application.

### Initial Seed Data

After the `task` table is created, the application checks whether it contains any records.

- If the table is **empty**, a set of initial tasks is automatically inserted.
- If tasks already exist, no additional seed data is added.

Each seeded task includes:

- `created_at` – Automatically set to the current date and time.
- `updated_at` – Automatically set to the current date and time.

### Example

The screenshot below shows the automatically seeded tasks in the `task` table after the first application startup.

![Initial Tasks](images/initial-tasks.png)

---

## 📌 Task Table

The `task` table contains the following fields:

| Field | Description |
| ------ | ----------- |
| ID | Unique identifier for the task (`SERIAL PRIMARY KEY`) |
| Title | Task title |
| Description | Detailed description of the task |
| Tag | Category or label assigned to the task (`Todo` by default) |
| Done | Indicates whether the task is completed (`false` by default) |
| Created At | Automatically generated creation timestamp |
| Updated At | Automatically generated timestamp of the last update |

---

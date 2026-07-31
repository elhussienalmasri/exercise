# 📝 Tasks App

A simple full-stack Tasks Application built with the PERN stack (PostgreSQL, Express.js, React.js, and Node.js). The application allows users to securely create, manage, search, and organize tasks using tags. Task data is stored in a PostgreSQL database accessed through node-postgres (`pg`).

The application includes authentication powered by **Supabase Auth**, allowing users to securely sign up, log in, and manage their own tasks. Each authenticated user receives a JWT access token from Supabase, which is used to access protected API endpoints.

Users can only create, update, and delete tasks that belong to their account. Task ownership is enforced by matching the authenticated Supabase user's ID (`req.user.id`) with the task's `user_id` stored in the database.

## 🚀 Features

- 🔐 User authentication
- ✨ Create tasks for the authenticated user
- 📄 View tasks
- ✏️ Update/Edit existing tasks (owner only)
- 🗑️ Delete tasks (owner only)
- 🏷️ Assign a tag to each task
- 🕒 Automatically store the task creation time
- 🔍 Search tasks
- 🔒 Secure API endpoints using authentication tokens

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

### 🔐 Authentication

- 🔑 Supabase Auth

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
- Authenticate using the login endpoint and use the returned JWT access token for protected endpoints.

### 🔐 Authentication

Most task operations require authentication.

To access protected endpoints:

1. Open the Swagger UI documentation.
2. Use the `/api/auth/login` endpoint to log in.
3. Copy the returned `access_token` from the response.
4. Click the **Authorize** button in Swagger UI.
5. Enter the JWT access token to authenticate your requests.

### 🔒 Task Permissions

- Users must be authenticated to create tasks.
- Users must be authenticated and the owner of the task to update tasks.
- Users must be authenticated and the owner of the task to delete tasks.
- Users cannot update or delete tasks that belong to another user.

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
    │   ├── auth.controller.js
    │   └── task.controller.js
    ├── database
    │   ├── schema.js
    │   └── seed.js
    ├── index.js
    ├── lib
    │   ├── db.js
    │   ├── supabase.js
    │   └── swagger.js
    ├── middleware
    │   └── auth.js
    ├── package-lock.json
    ├── package.json
    └── routes
        ├── auth.route.js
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

SUPABASE_URL=
SUPABASE_SECRET_KEY=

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
SUPABASE_URL=
SUPABASE_SECRET_KEY=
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

- `user_id` – A fake user ID used for development seed data only.
- `created_at` – Automatically set to the current date and time.
- `updated_at` – Automatically set to the current date and time.

> **Note:** Seed tasks are created with a fake `user_id` for development purposes. Real tasks created by users will use the authenticated Supabase user's ID (`req.user.id`).

Since task ownership is enforced, seeded tasks cannot be edited or deleted by regular authenticated users unless their authenticated user ID matches the task's `user_id`. This prevents users from modifying or deleting tasks that do not belong to them.

### Example

The screenshot below shows the automatically seeded tasks in the `task` table after the first application startup.

![Initial Tasks](images/initial-tasks.png)

---

## 📌 Task Table

The `task` table contains the following fields:

| Field       | Description                                                  |
| ----------- | ------------------------------------------------------------ |
| id          | Unique identifier for the task (`SERIAL PRIMARY KEY`)        |
| title       | Task title                                                   |
| description | Detailed description of the task                             |
| tag         | Category or label assigned to the task (`Todo` by default)   |
| done        | Indicates whether the task is completed (`false` by default) |
| user_id     | Identifier of the user who owns the task (`UUID NOT NULL`)   |
| created_at  | Automatically generated creation timestamp                   |
| updated_at  | Automatically generated timestamp of the last update         |

---

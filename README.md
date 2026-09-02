# 📝 Tasks App

A simple full-stack Tasks Application built with the PERN stack (PostgreSQL, Express.js, React.js, and Node.js). The application allows users to securely create, manage, search, and organize tasks using tags. Task data is stored in a PostgreSQL database accessed through node-postgres (`pg`).

The application embeds Widget Platform signup and login widgets. Widget Platform manages visitor accounts and issues the tokens used to access tasks.

Users can only view, create, update, delete, and search tasks that belong to their account. Task ownership is enforced by matching the verified Widget Platform visitor ID (`req.visitor.id`) with the task's `user_id` stored in the database.
### Task Route Security

Before TASKBOOK creates, updates, or deletes a task, the task route runs `requireVisitor` middleware. The middleware forwards the visitor token and widget ID to Widget Platform’s `/widgets/:id/me` endpoint, receives the verified visitor ID, and sets `req.visitor.id`.

Task queries use that ID as `task.user_id`, so a visitor can create tasks only for their own ID and can update or delete only tasks that belong to that ID.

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

- 🔑 Widget Platform embedded authentication

---

## Widget Platform Authentication Flow

The TaskApp signup and login pages embed linked [Widget Platform](https://github.com/elhussienalmasri/flyrank-capstone-widget-platform) widgets, so a visitor can create and verify an account before using the same credentials to log in.

### 1. Configure email-verified signup

![Signup widget email verification settings](images/signup-widget-email-verification-settings.png)

The checked **Email verification** option requires visitors to verify their email address before their signup account is created.

### 2. Create the linked login widget

The login widget authenticates visitors against accounts created through the verified signup widget.

![Login widget for verified signup](images/login-widget-for-verified-signup.png)

### 3. Use both generated widget scripts

Widget Platform automatically generates a signup or login script snippet when each widget is created; TaskApp uses the two generated script URLs to embed both widgets.

![Signup and login widget scripts](images/signup-and-login-widgets-scripts.png)

### 4. Sign up on the TaskApp site

The visitor enters their account details through the embedded signup widget on the TaskApp site.

![Visitor signup verification widget](images/customer-signup-verification-widget.png)

### 5. Verify the email address

The visitor receives an email verification code and enters it on the verification screen to complete signup; after successful verification, the widget creates the account and signs the visitor in automatically.

![Signup widget verification-code email](images/signup-widget-verification-code-email.png)

![Signup email verification code entered](images/signup-email-verification-code-entered-screen.png)

After the visitor account is created, the Widget Platform account owner can find it on the Widget Platform `/visitors` page.

### 6. Use TaskApp after verified signup

The verified visitor can access TaskApp and create tasks after the automatic sign-in completes.

![TaskApp after email-verified signup](images/task-app-after-email-verified-signup.png)

### 7. Log out and log in again

After logging out, the visitor can use the linked login widget with their verified email address and password to sign in again.

![Visitor login widget](images/customer-login-widget.png)

### 8. Create and manage tasks

The signed-in visitor can add and edit tasks in TaskApp after completing the verified signup and login flow.

![TaskApp after verified user created tasks](images/task-app-after-verified-user-created-tasks.png)

---

## 📖 API Documentation

This project includes interactive API documentation powered by **Swagger UI**.

After starting the backend server, open the following URL in your browser:

```text
http://localhost:5000/api-docs
```

Using the Swagger UI, you can:

- Browse all available API endpoints.
- View request and response schemas.
- Try API requests directly from your browser.
- Explore example requests and responses.
- Send a real Widget Platform visitor token to protected endpoints.

### 🔐 Authentication

Most task operations require authentication.

To access protected endpoints:

For normal TASKBOOK use, visitors sign up and sign in through the embedded Widget Platform widgets. After registration, TASKBOOK saves the visitor ID and email in its `visitor` database table. On later login, TASKBOOK checks that visitor ID and updates the visitor `last_login_at` value. Widget Platform stores the real token under `widget_visitor_token_<widget-id>` in browser storage, and the TASKBOOK frontend sends that token automatically with task requests; you can also copy it when you need to test a real token manually.

For Swagger testing (`NODE_ENV=development`):

1. Open Swagger UI at `/api-docs`.
2. Choose one authentication method:
   - Sign in through the embedded Widget Platform login widget, then copy the real token from `widget_visitor_token_<widget-id>` in browser storage.
   - Or call `POST /api/mock/login` to create a temporary mock visitor session, then copy its returned `token`.
3. Click **Authorize** and paste the selected token as the bearer token.
4. Test protected task routes.

> Swagger mock authentication is for local development only. Swagger UI and `/api/mock/login` do not exist when `NODE_ENV=production`.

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
│       ├── logo.svg
│       └── utils
├── docker-compose.yml
├── images
│   ├── customer-login-widget.png
│   ├── customer-signup-verification-widget.png
│   ├── initial-tasks.png
│   ├── login-widget-for-verified-signup.png
│   ├── signup-and-login-widgets-scripts.png
│   ├── signup-email-verification-code-entered-screen.png
│   ├── signup-widget-email-verification-settings.png
│   ├── signup-widget-verification-code-email.png
│   ├── signup-widget-with-email-verification.png
│   ├── task-app-after-email-verified-signup.png
│   └── task-app-after-verified-user-created-tasks.png
└── server
    ├── Dockerfile
    ├── controllers
    │   ├── mockAuth.controller.js
    │   ├── task.controller.js
    │   └── visitor.controller.js
    ├── database
    │   ├── schema.js
    │   └── seed.js
    ├── index.js
    ├── lib
    │   ├── db.js
    │   ├── mockAuth.js
    │   └── swagger.js
    ├── middleware
    │   └── auth.js
    ├── package-lock.json
    ├── package.json
    └── routes
        ├── mockAuth.route.js
        ├── task.route.js
        └── visitor.route.js
```

---

## ⚙️ Installation

You can run the application using **Docker Compose** (recommended) or install and run it manually using your preferred package manager (**npm**, **pnpm**, or **Bun**). The examples below use **npm**.

---

# 📦 Option 1: Package Manager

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

Create a `.env` file in `/server`:

```env
DB_USER=
DB_PASSWORD=
DB_HOST=
DB_PORT=
DB_NAME=
PORT=

# Local
# Extracted with new URL(WIDGET_PLATFORM_URL).origin
WIDGET_PLATFORM_URL=http://localhost:4000/widget.js?id=your-widget-id

# Deployed
# WIDGET_PLATFORM_URL=https://your-widget-platform.example.com/widget.js?id=your-widget-id
```

> **Note:** `PORT` defaults to `5000`.

### Configure the Frontend

Create a `.env` file in `/client`:

```env
# Local
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SIGNUP_WIDGET_SCRIPT_URL=http://localhost:4000/widget.js?id=your-signup-widget-id
REACT_APP_LOGIN_WIDGET_SCRIPT_URL=http://localhost:4000/widget.js?id=your-login-widget-id

# Deployed
# REACT_APP_SIGNUP_WIDGET_SCRIPT_URL=https://your-widget-platform.example.com/widget.js?id=your-signup-widget-id
# REACT_APP_LOGIN_WIDGET_SCRIPT_URL=https://your-widget-platform.example.com/widget.js?id=your-login-widget-id
```

> **Note:** `REACT_APP_API_URL` defaults to `http://localhost:5000`. For a deployed Widget Platform, replace `http://localhost:4000` with its public URL, for example `https://widgets.example.com/widget.js?id=your-widget-id`.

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

# 🐳 Option 2: Docker Compose

### Clone the Repository

```bash
git clone <repository-url>
cd <project-folder>
```

### Configure Environment Variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
DB_USER=postgres
DB_PASSWORD=your-postgres-password
DB_NAME=taskapp
DB_HOST=postgres
DB_PORT=5432
PORT=5000

# Local
# Extracted with new URL(WIDGET_PLATFORM_URL).origin
WIDGET_PLATFORM_URL=http://host.docker.internal:4000/widget.js?id=your-widget-id
SIGNUP_WIDGET_SCRIPT_URL=http://localhost:4000/widget.js?id=your-signup-widget-id
LOGIN_WIDGET_SCRIPT_URL=http://localhost:4000/widget.js?id=your-login-widget-id
API_URL=http://localhost:5000

# Deployed
# WIDGET_PLATFORM_URL=https://your-widget-platform.example.com/widget.js?id=your-widget-id
# SIGNUP_WIDGET_SCRIPT_URL=https://your-widget-platform.example.com/widget.js?id=your-signup-widget-id
# LOGIN_WIDGET_SCRIPT_URL=https://your-widget-platform.example.com/widget.js?id=your-login-widget-id
```

> **Important:** Authorization happens in Widget Platform.

## ▶️ Running the Project

Build and start the application:

```bash
docker compose up --build
```

This command builds the Docker images (if necessary) and starts the frontend, backend, and PostgreSQL containers.

---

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

> **Note:** Tasks are scoped to the verified Widget Platform visitor ID (`req.visitor.id`).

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

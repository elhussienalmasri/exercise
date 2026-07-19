# 📝 Tasks App

A simple full-stack Tasks Application built with the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. The application allows users to create, manage, search, and organize tasks using tags.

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

- MongoDB
- Mongoose

---

## 📂 Project Structure

```
TaskApp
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
└── server
    ├── READMe.md
    ├── controllers
    │   └── task.controller.js
    ├── index.js
    ├── lib
    │   └── db.js
    ├── models
    │   └── task.model.js
    ├── package-lock.json
    ├── package.json
    └── routes
        └── task.route.js
```

---

## 📌 Task Model

Each task contains:

| Field      | Description                                |
| ---------- | ------------------------------------------ |
| Title      | Task title                                 |
| Content    | Task content                               |
| Tag        | Category or label assigned to the task     |
| Created At | Automatically generated creation timestamp |

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Configure Environment Variables

Inside the `server` directory, create a `.env` file and add your MongoDB connection string:

```env
MONGODB_URI=your_mongodb_connection_string
```

---

### 3. Install Dependencies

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

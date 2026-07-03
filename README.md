# Task Manager API

A beginner-friendly RESTful API built with **Node.js**, **Express**, and **SQLite**.

📄 Full documentation with request/response examples: see `Task-Manager-API-Documentation.pdf` (in the folder you got this project from).

## Requirements

- Node.js **v22.5.0 or newer** (this project uses Node's built-in SQLite support, so there is nothing extra to install for the database).
  Check your version with: `node -v`

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) copy the example env file
cp .env.example .env

# 3. Start the server
npm start
```

Then open your browser to:
```
http://localhost:3000
```

That loads a small built-in frontend (a dark, terminal-style checklist) where you can add, complete, and delete tasks — it's just static HTML/CSS/JS in the `public/` folder calling the API underneath. If you only want the raw JSON API, call `http://localhost:3000/api/tasks` directly.

The database file `tasks.db` is created automatically the first time you run the server — no setup required.

## Project Structure

```
task-manager-api/
├── public/
│   ├── index.html            # Frontend page
│   ├── style.css              # Frontend styles
│   └── app.js                  # Frontend logic (calls the API with fetch)
├── controllers/
│   └── tasksController.js   # CRUD logic (talks to the database)
├── db/
│   └── database.js          # SQLite connection + table creation
├── routes/
│   └── tasks.js              # URL routes -> controller functions
├── server.js                 # App entry point
├── package.json
├── .env.example
└── .gitignore
```

## API Endpoints

| Method | Endpoint          | Description        |
|--------|-------------------|---------------------|
| GET    | /api/tasks        | Get all tasks       |
| GET    | /api/tasks/:id    | Get a single task   |
| POST   | /api/tasks        | Create a new task   |
| PUT    | /api/tasks/:id    | Update a task       |
| DELETE | /api/tasks/:id    | Delete a task        |

See the PDF documentation for full request/response examples.

## License

MIT — free to use for learning and building on top of.

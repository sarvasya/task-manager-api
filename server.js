// server.js
// -----------------------------------------------------------------------
// This is the entry point of the application. Running "npm start" (or
// "node server.js") launches this file, which:
//   1. Loads environment variables from .env
//   2. Sets up the Express app and middleware
//   3. Connects to the SQLite database
//   4. Mounts the /api/tasks routes
//   5. Starts listening for requests
// -----------------------------------------------------------------------

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const { initializeDatabase } = require("./db/database");
const taskRoutes = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 3000;

// ----- Middleware -----
app.use(cors());            // Allows requests from other origins (e.g. a frontend app)
app.use(express.json());    // Parses incoming JSON request bodies into req.body

// ----- Frontend (static files) -----
// Anything in the "public" folder (index.html, style.css, app.js) is
// served directly. Visiting http://localhost:3000 loads public/index.html.
app.use(express.static(path.join(__dirname, "public")));

// ----- API routes -----
app.use("/api/tasks", taskRoutes);

// ----- 404 handler (runs when no route matches) -----
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ----- Generic error handler -----
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Something went wrong on the server" });
});

// ----- Start the server only after the database is ready -----
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
      console.log(`🖥️  Frontend: http://localhost:${PORT}`);
      console.log(`📘 API:      http://localhost:${PORT}/api/tasks`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

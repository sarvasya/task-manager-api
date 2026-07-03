// public/app.js
// -----------------------------------------------------------------------
// This is plain, framework-free JavaScript that runs in the browser.
// It talks to our own backend using the fetch() function, which is how
// browser JavaScript makes HTTP requests to an API.
//
// Every function below matches one of the API endpoints:
//   loadTasks()    -> GET    /api/tasks
//   addTask()      -> POST   /api/tasks
//   toggleTask()   -> PUT    /api/tasks/:id
//   deleteTask()   -> DELETE /api/tasks/:id
// -----------------------------------------------------------------------

const API_BASE = "/api/tasks";

// Grab references to the HTML elements we'll need to update.
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const summaryText = document.getElementById("summary-text");
const statusBox = document.getElementById("status");
const clearCompletedBtn = document.getElementById("clear-completed");

// ----- Helpers -----------------------------------------------------

function showError(message) {
  statusBox.textContent = message;
  statusBox.hidden = false;
}

function hideError() {
  statusBox.hidden = true;
}

// Turns one task object from the API into an <li> element.
function renderTaskItem(task) {
  const li = document.createElement("li");
  li.className = "task-item" + (task.completed ? " done" : "");
  li.dataset.id = task.id;

const checkbox = document.createElement("button");

checkbox.className = "task-checkbox";

checkbox.type = "button";

checkbox.setAttribute("aria-label", "Toggle task");

checkbox.textContent = "";

checkbox.title = task.completed
    ? "Mark as not done"
    : "Mark as done";

checkbox.addEventListener("click", () => toggleTask(task));

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  if (task.description) {
    const desc = document.createElement("span");
    desc.className = "task-desc";
    desc.textContent = task.description;
    title.appendChild(desc);
  }

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "task-delete";
  deleteBtn.type = "button";
  deleteBtn.title = "Delete task";
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  li.appendChild(checkbox);
  li.appendChild(title);
  li.appendChild(deleteBtn);
  return li;
}

function renderTasks(tasks) {
  list.innerHTML = "";

  if (tasks.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    tasks.forEach((task) => list.appendChild(renderTaskItem(task)));
  }

  const doneCount = tasks.filter((t) => t.completed).length;
  document.getElementById("total-count").textContent = tasks.length;

  document.getElementById("completed-count").textContent = doneCount;

  document.getElementById("pending-count").textContent =
    tasks.length - doneCount;
  summaryText.textContent =
    tasks.length === 0
      ? "0 tasks"
      : `${tasks.length} task${tasks.length === 1 ? "" : "s"} · ${doneCount} done`;

  clearCompletedBtn.hidden = doneCount === 0;
}

// ----- API calls -----------------------------------------------------

// GET /api/tasks — fetch and display every task
async function loadTasks() {
  try {
    const res = await fetch(API_BASE);
    const body = await res.json();
    if (!res.ok || !body.success)
      throw new Error(body.message || "Failed to load tasks");
    hideError();
    renderTasks(body.data);
  } catch (err) {
    showError(
      "Could not load tasks. Is the server running? (" + err.message + ")",
    );
  }
}

// POST /api/tasks — create a task from whatever is typed in the input
async function addTask(title) {
  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const body = await res.json();
    if (!res.ok || !body.success)
      throw new Error(body.message || "Failed to create task");
    hideError();
    await loadTasks();
  } catch (err) {
    showError("Could not add task. (" + err.message + ")");
  }
}

// PUT /api/tasks/:id — flip a task's completed state
async function toggleTask(task) {
  try {
    const res = await fetch(`${API_BASE}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    });
    const body = await res.json();
    if (!res.ok || !body.success)
      throw new Error(body.message || "Failed to update task");
    hideError();
    await loadTasks();
  } catch (err) {
    showError("Could not update task. (" + err.message + ")");
  }
}

// DELETE /api/tasks/:id — remove a task
async function deleteTask(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    const body = await res.json();
    if (!res.ok || !body.success)
      throw new Error(body.message || "Failed to delete task");
    hideError();
    await loadTasks();
  } catch (err) {
    showError("Could not delete task. (" + err.message + ")");
  }
}

// Deletes every completed task (loops over DELETE calls — simple on purpose)
async function clearCompleted() {
  try {
    const res = await fetch(API_BASE + "?completed=true");
    const body = await res.json();
    if (!res.ok || !body.success)
      throw new Error(body.message || "Failed to load completed tasks");

    await Promise.all(
      body.data.map((task) =>
        fetch(`${API_BASE}/${task.id}`, { method: "DELETE" }),
      ),
    );

    hideError();
    await loadTasks();
  } catch (err) {
    showError("Could not clear completed tasks. (" + err.message + ")");
  }
}

// ----- Wire up events -----------------------------------------------------

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  const title = input.value.trim();
  if (!title) return;
  input.value = "";
  addTask(title);
});

clearCompletedBtn.addEventListener("click", clearCompleted);

// Load the task list as soon as the page opens
loadTasks();

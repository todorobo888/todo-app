const STORAGE_KEY = "todo-app-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const counter = document.getElementById("task-counter");

let tasks = loadTasks();

// Reads saved tasks from the browser. Returns an empty list if none are saved.
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Saves the current tasks to the browser.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Redraws the whole task list on the page.
function render() {
  list.innerHTML = "";

  tasks.forEach(function (task) {
    const item = document.createElement("li");
    item.className = task.done ? "task done" : "task";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark as done");
    checkbox.addEventListener("change", function () {
      toggleTask(task.id);
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "✕";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    item.append(checkbox, text, deleteButton);
    list.appendChild(item);
  });

  emptyMessage.classList.toggle("hidden", tasks.length > 0);
  renderCounter();
}

// Shows how many tasks are not done yet. Hidden when the list is empty.
function renderCounter() {
  const left = tasks.filter(function (t) { return !t.done; }).length;
  counter.textContent = left === 1 ? "1 task left" : left + " tasks left";
  counter.classList.toggle("hidden", tasks.length === 0);
}

// Returns an ID no other task has: one more than the biggest ID in the list.
function nextId() {
  return tasks.reduce(function (max, t) { return Math.max(max, Number(t.id) || 0); }, 0) + 1;
}

// Adds a new task to the list.
function addTask(text) {
  tasks.push({ id: nextId(), text: text, done: false });
  saveTasks();
  render();
}

// Switches a task between done and not done.
function toggleTask(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (task) {
    task.done = !task.done;
    saveTasks();
    render();
  }
}

// Removes a task from the list.
function deleteTask(id) {
  tasks = tasks.filter(function (t) { return t.id !== id; });
  saveTasks();
  render();
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") {
    return;
  }
  addTask(text);
  input.value = "";
  input.focus();
});

render();

// ---------- Light / dark mode ----------

const THEME_KEY = "todo-app-theme";
const themeButton = document.getElementById("theme-toggle");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

// Returns true if the page is showing dark mode right now.
function isDark() {
  const chosen = document.documentElement.dataset.theme;
  if (chosen) {
    return chosen === "dark";
  }
  return darkQuery.matches;
}

// Shows a moon in light mode and a sun in dark mode, so the button shows where a click takes you.
function updateThemeButton() {
  const dark = isDark();
  themeButton.textContent = dark ? "☀" : "☾";
  themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

// Applies the theme saved in the browser, if there is one. Otherwise the device setting is used.
function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") {
    document.documentElement.dataset.theme = saved;
  }
  updateThemeButton();
}

// Switches between light and dark, and saves the choice in the browser.
function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  updateThemeButton();
}

themeButton.addEventListener("click", toggleTheme);

// If the visitor hasn't picked a theme, keep the button right when the device setting changes.
darkQuery.addEventListener("change", updateThemeButton);

loadTheme();

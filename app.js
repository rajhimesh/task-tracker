const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const clearBtn = document.querySelector("#clear-completed");
const exportBtn = document.querySelector("#export-btn");
const importBtn = document.querySelector("#import-btn");
const importFile = document.querySelector("#import-file");

const STORAGE_KEY = "my-task-tracker-v1";
//saves from non-JSON inputs
function loadTasks () {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    } catch {
        return [];
    }
}
let tasks = loadTasks();
//save unsaved inputs
const DRAFT_KEY = "quick-task-draft";
input.value = localStorage.getItem(DRAFT_KEY) ?? "";

input.addEventListener("input", () => {
  localStorage.setItem(DRAFT_KEY, input.value);
});

//helper
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskItem (task) {
    const li = document.createElement('li');
    li.dataset.id = task.id;
    li.classList.toggle("done", task.done);

    const name = document.createElement("span");
    name.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "Delete";

    li.append(name, deleteBtn);
    return li;
}

//refresh list
function renderTasks() {
    const completedCount = tasks.filter((t) => t.done).length;
    const remainingCount = tasks.length - completedCount;

    clearBtn.disabled = completedCount === 0;
    count.textContent = remainingCount === 1 ? "1 task left" : `${remainingCount} tasks left`;

    if (tasks.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.classList.add("empty-msg");
        emptyLi.textContent = "No tasks yet - add one above!";
        list.replaceChildren(emptyLi);
    } else {
        const items = tasks.map(createTaskItem);
        list.replaceChildren(...items);
    }
}

//submit form
form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;

    const task = {
        id: crypto.randomUUID(),
        text: value,
        done: false
    };
    tasks.push(task);
    saveTasks();
    renderTasks();

    input.value = '';
    localStorage.removeItem(DRAFT_KEY);
    input.focus();
})

//mark done or delete task
list.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-btn");
    if (deleteBtn) {
        const li = deleteBtn.closest("li");
        if(!li) return;

        tasks = tasks.filter((t) => t.id !== li.dataset.id);
        saveTasks();
        renderTasks();
        return;
    }
    
    const li = event.target.closest("li");
    if(!li) return;

    const task = tasks.find((t) => t.id === li.dataset.id);
    if (!task) return;

    task.done = !task.done;
    saveTasks();
    renderTasks();
})

//clear completed tasks
clearBtn.addEventListener("click", () => {
    tasks = tasks.filter((t) => !t.done);
    saveTasks();
    renderTasks();
})

// Export tasks as a downloadable .json file
exportBtn.addEventListener("click", () => {
  const json = JSON.stringify(tasks, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `tasks-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();

  URL.revokeObjectURL(url);
});

// Trigger the hidden file picker when clicking "Import JSON"
importBtn.addEventListener("click", () => {
  importFile.click();
});

// Read, validate, and restore tasks from the selected file
importFile.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);

    const isValid =
      Array.isArray(parsed) &&
      parsed.every(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.done === "boolean"
      );

    if (!isValid) {
      alert("Invalid backup file: expected a list of tasks.");
      return;
    }

    tasks = parsed;
    saveTasks();
    renderTasks();
  } catch {
    alert("Could not read file. Make sure it is valid JSON.");
  } finally {
    importFile.value = ""; // Allows re-importing the same filename later
  }
});

renderTasks();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Service Worker registration failed:", err);
    });
  });
}

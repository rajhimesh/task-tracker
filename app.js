const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const clearBtn = document.querySelector("#clear-completed");

const STORAGE_KEY = "my-tasks";
//saves from non-JSON inputs
function loadTasks () {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    } catch {
        return [];
    }
}
let tasks = loadTasks();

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

renderTasks();

// NEXT SESSION: Topic 5 complete! (Quick Task Tracker w/ DOM, delegation, localStorage, counter & Clear Completed)
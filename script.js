// ============================================
// 1. ცვლადები — DOM ელემენტების მიღება
// ============================================
const taskInput = document.querySelector("#taskInput")
const addBtn = document.querySelector("#addBtn")
const taskList = document.querySelector("#taskList")
const totalCount = document.querySelector("#totalCount")
const completedCount = document.querySelector("#completedCount")
const remainingCount = document.querySelector("#remainingCount")
const clearBtn = document.querySelector("#clearBtn")
const backupBtn = document.querySelector("#backupBtn")
const progressBar = document.querySelector("#progressBar")
const progressWrap = document.querySelector("#progressWrap")
const emptyState = document.querySelector("#emptyState")
const bottomActions = document.querySelector("#bottomActions")
const toastEl = document.querySelector("#toast")
const filterBtns = document.querySelectorAll(".filter-btn")

// მასივი — ყველა დავალება ობიექტების სახით
let tasks = []

// ID counter (უნიკალური id-სთვის)
const generateTaskId = async () => {
  let id = null

  do {
    id = Math.floor(Math.random() * 1000000000) + 1
  } while (tasks.some(task => task.id === id))

  return id
}

// ამჟამინდელი ფილტრი
let currentFilter = "all"

// Toast timeout reference
let toastTimeout


// ============================================
// 2. ფუნქცია: Toast შეტყობინება
// ============================================
function showToast(message) {
  toastEl.textContent = message
  toastEl.classList.add("show")

  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show")
  }, 2500)
}


// ============================================
// 3. ფუნქცია: ახალი დავალების დამატება
// ============================================
function addTask() {
  const text = taskInput.value.trim()

  // ცარიელი input-ის შემოწმება
  if (!text) {
    taskInput.style.animation = "none"
    taskInput.offsetHeight // reflow
    taskInput.style.animation = "shake 0.3s ease"
    return
  }

  // ახალი დავალების ობიექტი
  const newTask = {
    id: generateTaskId.id,
    text: text,
    completed: false
  }

  tasks.push(newTask)
  saveToLocalStorage()

  taskInput.value = ""
  taskInput.focus()

  showToast("✦ დავალება დაემატა")
  render()
}


// ============================================
// 4. ფუნქცია: დავალების წაშლა
// ============================================
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id)

  saveToLocalStorage()
  showToast("🗑 დავალება წაიშალა")
  render()
}


// ============================================
// 5. ფუნქცია: სტატუსის შეცვლა (შესრულება / არა)
// ============================================
function toggleTask(id) {
  const task = tasks.find(task => task.id === id)

  if (task) {
    task.completed = !task.completed
    saveToLocalStorage()
    render()
  }
}


// ============================================
// 6. ფუნქცია: დავალების რედაქტირება
// ============================================
function editTask(id) {
  const task = tasks.find(t => t.id === id)
  if (!task) return

  // ვპოულობთ list item-ს
  const li = taskList.querySelector(`[data-id="${id}"]`)
  if (!li) return

  const textEl = li.querySelector(".task-text")

  // Input-ის შექმნა
  const input = document.createElement("input")
  input.type = "text"
  input.value = task.text
  input.className = "task-edit-input"

  // ტექსტს ვცვლით input-ით
  textEl.replaceWith(input)
  input.focus()
  input.select()

  // Enter-ზე ან focus-ის დაკარგვაზე — შენახვა
  function saveEdit() {
    const newText = input.value.trim()
    if (newText) {
      task.text = newText
      saveToLocalStorage()
      showToast("✏️ დავალება განახლდა")
    }
    render()
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveEdit()
    if (e.key === "Escape") render() // გაუქმება
  })

  input.addEventListener("blur", saveEdit)
}


// ============================================
// 7. ფუნქცია: ეკრანზე გამოტანა (render)
// ============================================
function renderTasks() {
  taskList.innerHTML = ""

  // ფილტრი — რომელი დავალებები ჩვენება
  let filtered
  if (currentFilter === "active") filtered = tasks.filter(t => !t.completed)
  else if (currentFilter === "completed") filtered = tasks.filter(t => t.completed)
  else filtered = tasks // "all"

  // Empty state
  if (filtered.length === 0) emptyState.classList.remove("hidden")
  else emptyState.classList.add("hidden")

  // forEach() — თითოეული დავალების ჩვენება
  filtered.forEach(task => {
    const li = document.createElement("li")
    li.className = `task-item${task.completed ? " completed" : ""}`
    li.dataset.id = task.id

    li.innerHTML = `
      <div class="task-checkbox" onclick="toggleTask(${task.id})" title="სტატუსის შეცვლა"></div>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <div class="task-actions">
        <button class="task-edit-btn" onclick="editTask(${task.id})" title="რედაქტირება">✎</button>
        <button class="task-delete-btn" onclick="deleteTask(${task.id})" title="წაშლა">✕</button>
      </div>
    `

    taskList.append(li)
  })
}


// ============================================
// 8. ფუნქცია: სტატისტიკის განახლება
// ============================================
function updateStats() {
  const total = tasks.length

  // ლუპით შესრულებულების დათვლა
  let completed = 0
  tasks.forEach(task => {
    if (task.completed) completed++
  })

  const remaining = total - completed

  // DOM-ის განახლება
  totalCount.textContent = total
  completedCount.textContent = completed
  remainingCount.textContent = remaining

  // Progress bar
  if (total > 0) {
    const percent = Math.round((completed / total) * 100)
    progressWrap.classList.add("visible")
    progressBar.style.width = percent + "%"
  } else {
    progressWrap.classList.remove("visible")
    progressBar.style.width = "0%"
  }

  // ქვედა ღილაკების ჩვენება/დამალვა
  if (total > 0) bottomActions.classList.add("visible")
  else bottomActions.classList.remove("visible")
}


// ============================================
// 9. ფუნქცია: ყველა render ერთად
// ============================================
function render() {
  renderTasks()
  updateStats()
}


// ============================================
// 10. ფუნქცია: ყველა დავალების წაშლა
// ============================================
function clearAll() {
  if (tasks.length === 0) return

  // წაშლამდე LocalStorage-ში backup
  deleteTaskToLocalStorage()

  tasks = []
  saveToLocalStorage()
  showToast("🗑 ყველა დავალება წაიშალა")
  render()
}


// ============================================
// 11. LocalStorage — შენახვა
// ============================================
function saveToLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(tasks))
  localStorage.setItem("nextId", JSON.stringify(generateTaskId.id))
}


// ============================================
// 12. LocalStorage — წაშლილების backup-ი
// ============================================
function deleteTaskToLocalStorage(id) {
  // თუ id გადმოეცა — ერთი დავალება; თუ არა — ყველა
  if (id !== undefined) {
    const deleted = tasks.find(t => t.id === id)
    if (!deleted) return
    const existing = JSON.parse(localStorage.getItem("deleted_tasks") || "[]")
    existing.push(deleted)
    localStorage.setItem("deleted_tasks", JSON.stringify(existing))
  } else {
    // clearAll-ის შემთხვევა — ყველაფერი backup-ში
    const existing = JSON.parse(localStorage.getItem("deleted_tasks") || "[]")
    const merged = [...existing, ...tasks]
    localStorage.setItem("deleted_tasks", JSON.stringify(merged))
  }
}


// ============================================
// 13. ფუნქცია: ყველა დავალების აღდგენა (backup)
// ============================================
function BackUpAll() {
  const deleted = JSON.parse(localStorage.getItem("deleted_tasks") || "[]")

  if (deleted.length === 0) {
    showToast("📭 წაშლილი დავალება არ არის")
    return
  }

  // წაშლილების დამატება tasks-ში (დუბლიკატების გარეშე)
  deleted.forEach(d => {
    const exists = tasks.find(t => t.id === d.id)
    if (!exists) {
      tasks.push(d)
      if (d.id >= generateTaskId.id) generateTaskId.id = d.id + 1
    }
  })

  // backup-ის გასუფთავება
  localStorage.removeItem("deleted_tasks")
  saveToLocalStorage()
  showToast(`♻️ ${deleted.length} დავალება აღდგა`)
  render()
}


// ============================================
// 14. LocalStorage-დან ჩატვირთვა (გვერდის გახსნაზე)
// ============================================
function loadFromLocalStorage() {
  const saved   = localStorage.getItem("tasks")
  const savedId = localStorage.getItem("nextId")

  if (saved)   tasks  = JSON.parse(saved)
  if (savedId) generateTaskId.id = JSON.parse(savedId)
}


// ============================================
// 15. HTML escape (XSS-ისგან დაცვა)
// ============================================
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}


// ============================================
// 16. CSS shake animation (ცარიელი input)
// ============================================
const shakeStyle = document.createElement("style")
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-6px); }
    40%       { transform: translateX(6px); }
    60%       { transform: translateX(-4px); }
    80%       { transform: translateX(4px); }
  }
`
document.head.append(shakeStyle)


// ============================================
// 17. Event Listeners — ღილაკების დაკავშირება
// ============================================

// "დამატება" ღილაკი
addBtn.addEventListener("click", addTask)

// Enter კლავიშზე დამატება
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask()
})

// "ყველას წაშლა" ღილაკი
clearBtn.addEventListener("click", clearAll)

// "აღდგენა" ღილაკი
backupBtn.addEventListener("click", BackUpAll)

// ფილტრის ღილაკები
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    // active კლასის გადატანა
    filterBtns.forEach(b => b.classList.remove("active"))
    btn.classList.add("active")

    // ფილტრის განახლება და render
    currentFilter = btn.dataset.filter
    render()
  })
})


// ============================================
// 18. გაშვება — LocalStorage-დან ჩატვირთვა
// ============================================
loadFromLocalStorage()
render()
const API = "/tasks"; // ✅ works for both local + deployed

let currentSort = 'newest';
let allTasks = [];

/* 🔄 SORT HANDLER */
function setSort(btn) {
  document.querySelectorAll('.sort-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentSort = btn.dataset.sort;
  renderTasks(allTasks);
}

/* ➕ ADD TASK */
async function addTask() {
  const title    = document.getElementById('title').value.trim();
  const deadline = document.getElementById('deadline').value;
  const priority = document.getElementById('priority').value;
  const tag      = document.getElementById('tag').value;

  if (!title) {
    alert('Enter a task title');
    return;
  }

  try {
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, deadline, priority, tag })
    });

    document.getElementById('title').value = '';
    loadTasks();
  } catch (err) {
    alert("❌ Failed to add task");
    console.error(err);
  }
}

/* 📥 LOAD TASKS */
async function loadTasks() {
  try {
    const res = await fetch(API);
    allTasks = await res.json();
    renderTasks(allTasks);
  } catch (e) {
    document.getElementById('taskList').innerHTML =
      '<li class="empty-msg">⚠️ Could not connect to API</li>';
  }
}

/* 🎨 RENDER TASKS */
function renderTasks(tasks) {
  const search = document.getElementById('search').value.toLowerCase();
  const filter = document.getElementById('filter').value;
  const pf     = document.getElementById('priority-filter').value;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let filtered = tasks.filter(t => {
    const matchSearch   = t.title.toLowerCase().includes(search);
    const matchStatus   = filter === 'All' || t.status === filter;
    const matchPriority = pf === 'All' || t.priority === pf;
    return matchSearch && matchStatus && matchPriority;
  });

  /* 🔄 SORT */
  if (currentSort === 'deadline') {
    filtered.sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  } else if (currentSort === 'priority') {
    const order = { High: 0, Medium: 1, Low: 2 };
    filtered.sort((a, b) => (order[a.priority] || 1) - (order[b.priority] || 1));
  } else {
    filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  /* 📊 STATS */
  const total   = filtered.length;
  const done    = filtered.filter(t => t.status === 'Completed').length;
  const pending = filtered.filter(t => t.status === 'Pending').length;
  const overdue = filtered.filter(t => {
    if (!t.deadline || t.status === 'Completed') return false;
    const d = new Date(t.deadline);
    d.setHours(0, 0, 0, 0);
    return d < today;
  }).length;

  const pct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('s-total').textContent   = total;
  document.getElementById('s-done').textContent    = done;
  document.getElementById('s-pending').textContent = pending;
  document.getElementById('s-overdue').textContent = overdue;

  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-pct').textContent  = pct + '%';
  document.getElementById('header-count').textContent  = total + ' TASKS';

  const dp = document.getElementById('deco-pct');
  if (dp) dp.textContent = pct + '%';

  const list = document.getElementById('taskList');

  if (!filtered.length) {
    list.innerHTML = '<li class="empty-msg">No tasks found ✌️</li>';
    return;
  }

  /* 🧩 TASK UI */
  list.innerHTML = filtered.map(task => {
    const isOverdue = task.deadline && (() => {
      const d = new Date(task.deadline);
      d.setHours(0, 0, 0, 0);
      return d < today && task.status !== 'Completed';
    })();

    const dl  = task.deadline ? task.deadline.split('T')[0] : 'No deadline';
    const pri = task.priority ? task.priority.toLowerCase() : 'medium';
    const isDone = task.status === 'Completed';

    return `
    <li class="task-item ${isDone ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}">
      <div class="task-stripe ${pri}"></div>

      <div class="task-body">
        <div class="task-top">
          <div class="task-check ${isDone ? 'done' : ''}"
               onclick="toggleStatus('${task._id}','${task.status}')">
               ${isDone ? '✓' : ''}
          </div>

          <div class="task-title">${task.title}</div>

          <span class="priority-badge ${pri}">${task.priority}</span>

          ${isOverdue ? '<span class="overdue-badge">🔥 OVERDUE</span>' : ''}
          ${task.tag ? `<span class="tag-pill">${task.tag}</span>` : ''}
        </div>

        <div class="task-meta">
          <span>📅 ${dl}</span>
          <span>${isDone ? '✅ Completed' : '⏳ Pending'}</span>
        </div>

        <div class="task-actions">
          <button class="btn-sm toggle"
                  onclick="toggleStatus('${task._id}','${task.status}')">
            ${isDone ? '↩ Undo' : '✓ Complete'}
          </button>

          <button class="btn-sm delete"
                  onclick="deleteTask('${task._id}')">
            🗑 Delete
          </button>
        </div>
      </div>
    </li>`;
  }).join('');
}

/* 🔄 TOGGLE STATUS */
async function toggleStatus(id, status) {
  const newStatus = status === 'Pending' ? 'Completed' : 'Pending';

  await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: newStatus })
  });

  loadTasks();
}

/* 🗑 DELETE */
async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;

  await fetch(`${API}/${id}`, { method: 'DELETE' });
  loadTasks();
}

/* 🧹 CLEAR ALL */
async function clearAll() {
  if (!confirm('Clear all tasks?')) return;

  const res = await fetch(API);
  const tasks = await res.json();

  await Promise.all(
    tasks.map(t => fetch(`${API}/${t._id}`, { method: 'DELETE' }))
  );

  loadTasks();
}

/* 🚀 INITIAL LOAD */
loadTasks();
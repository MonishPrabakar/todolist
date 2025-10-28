// Simple To-Do app with localStorage persistence
const STORAGE_KEY = 'todo_app_v1';
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const listEl = document.getElementById('todo-list');
const filterEl = document.getElementById('filter');
const clearCompletedBtn = document.getElementById('clear-completed');

let todos = load();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load todos', e);
    return [];
  }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function addTodo(text) {
  const todo = { id: generateId(), text: text.trim(), completed: false, createdAt: Date.now() };
  todos.unshift(todo);
  save();
  render();
}

function toggleTodo(id) {
  todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  save();
  render();
}

function removeTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function updateTodoText(id, newText) {
  todos = todos.map(t => t.id === id ? { ...t, text: newText } : t);
  save();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
  render();
}

function render() {
  const filter = filterEl.value;
  listEl.innerHTML = '';
  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });
  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'todo-item';
    empty.style.justifyContent = 'center';
    empty.style.color = 'var(--muted)';
    empty.textContent = 'No tasks';
    listEl.appendChild(empty);
    return;
  }
  for (const t of filtered) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (t.completed ? ' completed' : '');
    // checkbox
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = t.completed;
    chk.addEventListener('change', () => toggleTodo(t.id));
    li.appendChild(chk);

    const textWrap = document.createElement('div');
    textWrap.className = 'text';

    const textEl = document.createElement('span');
    textEl.textContent = t.text;
    textWrap.appendChild(textEl);
    li.appendChild(textWrap);

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.title = 'Edit';
    editBtn.textContent = '✏️';
    editBtn.addEventListener('click', () => startEdit(li, t));
    actions.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.title = 'Delete';
    delBtn.textContent = '🗑️';
    delBtn.addEventListener('click', () => removeTodo(t.id));
    actions.appendChild(delBtn);

    li.appendChild(actions);
    listEl.appendChild(li);
  }
}

function startEdit(li, todo) {
  const textDiv = li.querySelector('.text');
  textDiv.innerHTML = '';
  const input = document.createElement('input');
  input.className = 'edit-input';
  input.value = todo.text;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      finishEdit(input.value);
    } else if (e.key === 'Escape') {
      render();
    }
  });
  input.addEventListener('blur', () => finishEdit(input.value));
  textDiv.appendChild(input);
  input.focus();
  function finishEdit(val) {
    const newText = (val || '').trim();
    if (newText) updateTodoText(todo.id, newText);
    else removeTodo(todo.id);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = input.value.trim();
  if (!val) return;
  addTodo(val);
  input.value = '';
});

filterEl.addEventListener('change', render);
clearCompletedBtn.addEventListener('click', clearCompleted);

render();
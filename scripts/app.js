(() => {
  const STORAGE_KEYS = {
    items: 'progress-tracker:items:v1',
    activity: 'progress-tracker:activity:v1',
    filter: 'progress-tracker:filter:v1'
  };

  /** @typedef {{ id:string, title:string, completed:boolean, createdAt:number, updatedAt:number }} Item */
  /** @typedef {{ id:string, timestamp:number, message:string }} Activity */

  const state = {
    items: /** @type {Item[]} */ ([]),
    activity: /** @type {Activity[]} */ ([]),
    filter: /** @type {'all'|'active'|'completed'} */ ('all')
  };

  // Elements
  const form = /** @type {HTMLFormElement} */ (document.getElementById('item-form'));
  const input = /** @type {HTMLInputElement} */ (document.getElementById('item-input'));
  const list = /** @type {HTMLUListElement} */ (document.getElementById('item-list'));
  const activityLog = /** @type {HTMLUListElement} */ (document.getElementById('activity-log'));
  const clearCompletedBtn = /** @type {HTMLButtonElement} */ (document.getElementById('clear-completed'));
  const counts = {
    total: /** @type {HTMLSpanElement} */ (document.getElementById('count-total')),
    completed: /** @type {HTMLSpanElement} */ (document.getElementById('count-completed')),
    remaining: /** @type {HTMLSpanElement} */ (document.getElementById('count-remaining'))
  };
  const progressbar = /** @type {HTMLDivElement} */ (document.querySelector('.progressbar'));
  const progressFill = /** @type {HTMLDivElement} */ (document.querySelector('.progressbar-fill'));

  const filterInputs = /** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('input[name="filter"]'));

  // Utilities
  const now = () => Date.now();
  const uid = () => Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);

  function load() {
    try {
      const rawItems = localStorage.getItem(STORAGE_KEYS.items);
      const rawActivity = localStorage.getItem(STORAGE_KEYS.activity);
      const rawFilter = localStorage.getItem(STORAGE_KEYS.filter);
      state.items = rawItems ? JSON.parse(rawItems) : [];
      state.activity = rawActivity ? JSON.parse(rawActivity) : [];
      state.filter = rawFilter === 'active' || rawFilter === 'completed' ? rawFilter : 'all';
    } catch {
      state.items = [];
      state.activity = [];
      state.filter = 'all';
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(state.items));
    localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(state.activity));
    localStorage.setItem(STORAGE_KEYS.filter, state.filter);
  }

  // Activity
  function log(message) {
    const entry = { id: uid(), timestamp: now(), message };
    state.activity.unshift(entry);
    save();
    renderActivity();
  }

  // CRUD
  function addItem(title) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const item = { id: uid(), title: trimmed, completed: false, createdAt: now(), updatedAt: now() };
    state.items.unshift(item);
    log(`Added: ${trimmed}`);
    save();
    render();
  }

  function toggleItem(id) {
    const item = state.items.find(i => i.id === id);
    if (!item) return;
    item.completed = !item.completed;
    item.updatedAt = now();
    log(`${item.completed ? 'Completed' : 'Reopened'}: ${item.title}`);
    save();
    render();
  }

  function editItem(id, newTitle) {
    const item = state.items.find(i => i.id === id);
    const trimmed = newTitle.trim();
    if (!item || !trimmed) return;
    const old = item.title;
    item.title = trimmed;
    item.updatedAt = now();
    log(`Renamed: ${old} → ${trimmed}`);
    save();
    render();
  }

  function removeItem(id) {
    const idx = state.items.findIndex(i => i.id === id);
    if (idx === -1) return;
    const [removed] = state.items.splice(idx, 1);
    log(`Deleted: ${removed.title}`);
    save();
    render();
  }

  function clearCompleted() {
    const had = state.items.some(i => i.completed);
    state.items = state.items.filter(i => !i.completed);
    if (had) log('Cleared completed items');
    save();
    render();
  }

  // Filters
  function setFilter(value) {
    state.filter = value;
    save();
    render();
  }

  function getVisibleItems() {
    switch (state.filter) {
      case 'active': return state.items.filter(i => !i.completed);
      case 'completed': return state.items.filter(i => i.completed);
      default: return state.items;
    }
  }

  // Render
  function render() {
    renderList();
    renderCountsAndProgress();
    renderFilterControls();
  }

  function renderList() {
    list.innerHTML = '';
    const fragment = document.createDocumentFragment();
    for (const item of getVisibleItems()) {
      const li = document.createElement('li');
      li.className = 'item' + (item.completed ? ' completed' : '');

      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.completed;
      checkbox.addEventListener('change', () => toggleItem(item.id));

      const title = document.createElement('span');
      title.className = 'item-title';
      title.textContent = item.title;

      label.appendChild(checkbox);
      label.appendChild(title);

      const actions = document.createElement('div');
      actions.className = 'item-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn';
      editBtn.title = 'Edit';
      editBtn.setAttribute('aria-label', `Edit ${item.title}`);
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        const updated = prompt('Edit item', item.title);
        if (updated !== null) editItem(item.id, updated);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'icon-btn danger';
      deleteBtn.title = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete ${item.title}`);
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => removeItem(item.id));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      const right = document.createElement('div');
      right.appendChild(actions);

      li.appendChild(label);
      li.appendChild(document.createElement('div')); // spacer handled by grid
      li.appendChild(right);

      fragment.appendChild(li);
    }
    list.appendChild(fragment);
  }

  function renderCountsAndProgress() {
    const total = state.items.length;
    const completed = state.items.filter(i => i.completed).length;
    const remaining = total - completed;
    counts.total.textContent = String(total);
    counts.completed.textContent = String(completed);
    counts.remaining.textContent = String(remaining);

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressFill.style.width = percent + '%';
    progressbar.setAttribute('aria-valuenow', String(percent));
  }

  function renderFilterControls() {
    filterInputs.forEach(r => { r.checked = r.value === state.filter; });
  }

  function renderActivity() {
    activityLog.innerHTML = '';
    const fragment = document.createDocumentFragment();
    for (const entry of state.activity) {
      const li = document.createElement('li');
      li.className = 'activity-item';
      const dt = new Date(entry.timestamp);
      li.textContent = `${dt.toLocaleString()}: ${entry.message}`;
      fragment.appendChild(li);
    }
    activityLog.appendChild(fragment);
  }

  // Events
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addItem(input.value);
    input.value = '';
    input.focus();
  });

  clearCompletedBtn.addEventListener('click', () => clearCompleted());
  filterInputs.forEach(radio => {
    radio.addEventListener('change', () => setFilter(radio.value));
  });

  // Init
  load();
  render();
  renderActivity();
})();



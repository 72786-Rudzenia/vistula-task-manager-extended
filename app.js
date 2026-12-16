let config = {};
let categories = [];
let sortByColor = false;

const categoryColors = {
    personal: '#3b82f6',
    university: '#8b5cf6',
    work: '#10b981'
};

document.addEventListener('DOMContentLoaded', async () => {
    const res = await fetch('config.json');
    config = await res.json();

    await loadCategories();
    await loadTasks();

    document.getElementById('category-form').addEventListener('submit', handleCreateCategory);
    document.getElementById('task-form').addEventListener('submit', handleSaveTask);
    document.getElementById('cancel-edit-btn').addEventListener('click', resetTaskForm);
    document.getElementById('filter-category').addEventListener('change', loadTasks);
    document.getElementById('filter-status').addEventListener('change', loadTasks);
    document.getElementById('sortByColorBtn').addEventListener('click', () => {
        sortByColor = !sortByColor;
        loadTasks();
    });
});

function getHeaders(extra = {}) {
    return {
        'apikey': config.supabaseAnonKey,
        'Authorization': `Bearer ${config.supabaseAnonKey}`,
        'Content-Type': 'application/json',
        ...extra
    };
}

async function loadCategories() {
    const response = await fetch(`${config.supabaseUrl}/rest/v1/categories?select=*&order=id.asc`, {
        headers: getHeaders()
    });
    categories = await response.json();

    renderCategories();
    populateCategorySelects();
}

function renderCategories() {
    const list = document.getElementById('categories-list');
    list.innerHTML = categories.map(cat => `<span class="badge">${escapeHtml(cat.name)}</span>`).join('');
}

function populateCategorySelects() {
    const taskSelect = document.getElementById('task-category');
    const filterSelect = document.getElementById('filter-category');
    const currentFilter = filterSelect.value;

    taskSelect.innerHTML = categories
        .map(cat => `<option value="${cat.id}">${escapeHtml(cat.name)}</option>`)
        .join('');

    filterSelect.innerHTML = `<option value="all">All Categories</option>` +
        categories.map(cat => `<option value="${cat.id}">${escapeHtml(cat.name)}</option>`).join('');

    filterSelect.value = currentFilter || 'all';
}

async function handleCreateCategory(e) {
    e.preventDefault();
    const input = document.getElementById('category-name');
    const name = input.value.trim();
    if (!name) return;

    await fetch(`${config.supabaseUrl}/rest/v1/categories`, {
        method: 'POST',
        headers: getHeaders({ 'Prefer': 'return=representation' }),
        body: JSON.stringify({ name })
    });

    input.value = '';
    await loadCategories();
}

async function loadTasks() {
    const categoryFilter = document.getElementById('filter-category').value;
    const statusFilter = document.getElementById('filter-status').value;

    const params = new URLSearchParams();
    params.append('select', '*,categories(name)');
    params.append('order', 'id.desc');

    if (categoryFilter !== 'all') {
        params.append('category_id', `eq.${categoryFilter}`);
    }
    if (statusFilter !== 'all') {
        params.append('completed', `eq.${statusFilter}`);
    }

    const response = await fetch(`${config.supabaseUrl}/rest/v1/tasks?${params.toString()}`, {
        headers: getHeaders()
    });
    const tasks = await response.json();

    const categoryKeys = Object.keys(categoryColors);
    const sortedTasks = sortByColor
        ? [...tasks].sort((a, b) => {
            const aName = (a.categories?.name || '').toLowerCase();
            const bName = (b.categories?.name || '').toLowerCase();
            const aIdx = categoryKeys.indexOf(aName);
            const bIdx = categoryKeys.indexOf(bName);
            if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
            if (aIdx !== -1) return -1;
            if (bIdx !== -1) return 1;
            return aName.localeCompare(bName);
        })
        : tasks;
    renderTasks(sortedTasks);
}

function renderTasks(tasks) {
    const container = document.getElementById('tasks-list');
    if (!tasks.length) {
        container.innerHTML = '<p style="color: var(--muted);">No tasks match the current filters.</p>';
        return;
    }

    container.innerHTML = tasks.map(task => {
        const categoryName = task.categories ? task.categories.name : 'Uncategorized';
        const color = categoryColors[categoryName.toLowerCase()] || '';
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <div>
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
                    <span class="badge" ${color ? `style="background:${color};color:#fff;"` : ''}>${escapeHtml(categoryName)}</span>
                </div>
                <div class="task-actions">
                    <button class="small secondary" onclick="toggleTaskStatus(${task.id}, ${!task.completed})">
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="small" onclick='startEditTask(${JSON.stringify(task)})'>Edit</button>
                    <button class="small danger" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

async function handleSaveTask(e) {
    e.preventDefault();
    const id = document.getElementById('task-id').value;
    const payload = {
        title: document.getElementById('task-title').value.trim(),
        description: document.getElementById('task-desc').value.trim(),
        category_id: Number(document.getElementById('task-category').value)
    };

    if (id) {
        await fetch(`${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify(payload)
        });
    } else {
        await fetch(`${config.supabaseUrl}/rest/v1/tasks`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ ...payload, completed: false })
        });
    }

    resetTaskForm();
    await loadTasks();
}

async function toggleTaskStatus(id, completed) {
    await fetch(`${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ completed })
    });
    await loadTasks();
}

function startEditTask(task) {
    document.getElementById('form-title').textContent = 'Edit Task';
    document.getElementById('task-id').value = task.id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-desc').value = task.description || '';
    if (task.category_id) {
        document.getElementById('task-category').value = task.category_id;
    }
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
}

function resetTaskForm() {
    document.getElementById('form-title').textContent = 'Create New Task';
    document.getElementById('task-form').reset();
    document.getElementById('task-id').value = '';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
}

async function deleteTask(id) {
    await fetch(`${config.supabaseUrl}/rest/v1/tasks?id=eq.${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    await loadTasks();
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
}
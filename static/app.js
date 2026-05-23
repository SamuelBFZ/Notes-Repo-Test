// Local Storage keys
const STORAGE_KEY = 'notes_reminders_app';
const THEME_KEY = 'notes_reminders_theme';

// State
let items = [];
let currentFilter = 'all';
let editingId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadItems();
    loadTheme();
    renderItems();
    setupEventListeners();
});

// Load items from Local Storage
function loadItems() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        items = JSON.parse(stored);
    }
}

// Save items to Local Storage
function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Load theme from Local Storage
function loadTheme() {
    const theme = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeButton(theme);
}

// Save theme to Local Storage
function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
}

// Update theme button icon
function updateThemeButton(theme) {
    const button = document.getElementById('themeToggle');
    button.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Setup event listeners
function setupEventListeners() {
    // Form submission
    document.getElementById('itemForm').addEventListener('submit', handleFormSubmit);

    // Filter buttons
    document.getElementById('showNotes').addEventListener('click', () => setFilter('note'));
    document.getElementById('showReminders').addEventListener('click', () => setFilter('reminder'));
    document.getElementById('showAll').addEventListener('click', () => setFilter('all'));

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    const type = document.getElementById('type').value;
    const priority = document.getElementById('priority').value;

    if (editingId) {
        // Update existing item
        const index = items.findIndex(item => item.id === editingId);
        if (index !== -1) {
            items[index] = {
                ...items[index],
                title,
                content,
                type,
                priority,
                updatedAt: new Date().toISOString()
            };
        }
        editingId = null;
    } else {
        // Create new item
        const newItem = {
            id: Date.now().toString(),
            title,
            content,
            type,
            priority,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        items.unshift(newItem);
    }

    saveItems();
    renderItems();
    resetForm();
}

// Reset form
function resetForm() {
    document.getElementById('itemForm').reset();
    editingId = null;
    document.querySelector('#itemForm button[type="submit"]').textContent = 'Add Item';
}

// Set filter
function setFilter(filter) {
    currentFilter = filter;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    if (filter === 'note') {
        document.getElementById('showNotes').classList.add('active');
    } else if (filter === 'reminder') {
        document.getElementById('showReminders').classList.add('active');
    } else {
        document.getElementById('showAll').classList.add('active');
    }

    renderItems();
}

// Toggle theme
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    saveTheme(newTheme);
    updateThemeButton(newTheme);
}

// Render items
function renderItems() {
    const container = document.getElementById('itemsList');
    const filteredItems = currentFilter === 'all' 
        ? items 
        : items.filter(item => item.type === currentFilter);

    if (filteredItems.length === 0) {
        container.innerHTML = '<div class="empty-state">No items found. Create your first note or reminder!</div>';
        return;
    }

    container.innerHTML = filteredItems.map(item => createItemHTML(item)).join('');

    // Add event listeners for edit and delete buttons
    filteredItems.forEach(item => {
        document.getElementById(`edit-${item.id}`).addEventListener('click', () => editItem(item.id));
        document.getElementById(`delete-${item.id}`).addEventListener('click', () => deleteItem(item.id));
    });
}

// Create item HTML
function createItemHTML(item) {
    const date = new Date(item.createdAt).toLocaleDateString();
    const priorityClass = `priority-${item.priority}`;
    const typeLabel = item.type.charAt(0).toUpperCase() + item.type.slice(1);

    return `
        <div class="item ${priorityClass}" data-id="${item.id}">
            <div class="item-header">
                <span class="item-title">${escapeHTML(item.title)}</span>
                <span class="item-type">${typeLabel}</span>
            </div>
            <div class="item-content">${escapeHTML(item.content)}</div>
            <div class="item-meta">
                <span class="priority-badge">${item.priority.charAt(0).toUpperCase() + item.priority.slice(1)} Priority</span>
                <span>${date}</span>
            </div>
            <div class="item-actions">
                <button id="edit-${item.id}" class="edit-btn">Edit</button>
                <button id="delete-${item.id}" class="delete-btn">Delete</button>
            </div>
        </div>
    `;
}

// Edit item
function editItem(id) {
    const item = items.find(item => item.id === id);
    if (!item) return;

    document.getElementById('title').value = item.title;
    document.getElementById('content').value = item.content;
    document.getElementById('type').value = item.type;
    document.getElementById('priority').value = item.priority;

    editingId = id;
    document.querySelector('#itemForm button[type="submit"]').textContent = 'Update Item';

    // Scroll to form
    document.getElementById('itemForm').scrollIntoView({ behavior: 'smooth' });
}

// Delete item
function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        items = items.filter(item => item.id !== id);
        saveItems();
        renderItems();
    }
}

// Escape HTML to prevent XSS
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// DOM要素の取得
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const statsEl = document.getElementById('stats');
const clearCompletedBtn = document.getElementById('clearCompleted');

// 状態管理
let todos = [];
let currentFilter = 'all';

// ローカルストレージのキー
const STORAGE_KEY = 'todos';

// 初期化
function init() {
    loadTodos();
    renderTodos();
    updateStats();

    // イベントリスナーの設定
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);
}

// ローカルストレージから読み込み
function loadTodos() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            todos = JSON.parse(stored);
        } catch (e) {
            console.error('Failed to parse todos from localStorage:', e);
            todos = [];
        }
    }
}

// ローカルストレージに保存
function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// TODOを追加
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        return;
    }

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(newTodo);
    todoInput.value = '';

    saveTodos();
    renderTodos();
    updateStats();
}

// TODOを削除
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
    updateStats();
}

// TODOの完了状態を切り替え
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// TODOを編集
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const todoItem = document.querySelector(`[data-id="${id}"]`);
    const todoText = todoItem.querySelector('.todo-text');
    const editBtn = todoItem.querySelector('.edit-btn');

    // 既に編集モードの場合は保存
    if (todoItem.classList.contains('editing')) {
        const input = todoItem.querySelector('.edit-input');
        const newText = input.value.trim();

        if (newText !== '') {
            todo.text = newText;
            saveTodos();
        }

        todoItem.classList.remove('editing');
        renderTodos();
        return;
    }

    // 編集モードに切り替え
    todoItem.classList.add('editing');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = todo.text;

    todoText.replaceWith(input);
    input.focus();
    input.select();

    editBtn.textContent = '保存';

    // Enterキーで保存
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            editTodo(id);
        }
    });

    // Escキーでキャンセル
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            todoItem.classList.remove('editing');
            renderTodos();
        }
    });
}

// 完了済みのTODOを削除
function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
    updateStats();
}

// TODOをフィルタリング
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// TODOをレンダリング
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <p>📭 タスクがありません</p>
                <small>${currentFilter === 'all' ? '新しいタスクを追加してください' :
                    currentFilter === 'active' ? 'すべて完了しています！' :
                    '完了済みタスクがありません'}</small>
            </div>
        `;
        return;
    }

    todoList.innerHTML = filteredTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input
                type="checkbox"
                class="todo-checkbox"
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo(${todo.id})"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <div class="todo-actions">
                <button class="edit-btn" onclick="editTodo(${todo.id})">編集</button>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">削除</button>
            </div>
        </li>
    `).join('');
}

// 統計を更新
function updateStats() {
    const total = todos.length;
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;

    statsEl.textContent = `タスク: ${total}個 (未完了: ${active}個, 完了: ${completed}個)`;
}

// HTMLエスケープ（XSS対策）
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// アプリケーション起動
init();

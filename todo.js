// js/todo.js
import { saveTodo, getTodos, updateTodo, deleteTodo } from './storage.js';
import { showNotification } from './ui-helpers.js';

export function initTodo(app) {
    console.log('Initializing Todo section...');
    
    // Initialize todo handlers
    initializeTodoHandlers(app);
    loadTodos(app.currentUser);
}

function initializeTodoHandlers(app) {
    const todoInput = document.getElementById('todo-input');
    const addButton = document.getElementById('add-todo');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const clearCompletedButton = document.getElementById('clear-completed');
    const todoList = document.getElementById('todo-list');
    
    let currentFilter = 'all';
    
    // Add todo
    addButton.addEventListener('click', () => addTodo(app));
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo(app);
    });
    
    // Filter todos
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            setFilter(filter);
            
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // Clear completed
    clearCompletedButton.addEventListener('click', () => clearCompleted(app));
    
    // Todo list event delegation
    todoList.addEventListener('click', (e) => {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;
        
        const todoId = todoItem.getAttribute('data-id');
        
        if (e.target.classList.contains('todo-checkbox')) {
            toggleTodoComplete(todoId, app);
        } else if (e.target.classList.contains('delete-todo')) {
            deleteTodoItem(todoId, app);
        }
    });
}

function addTodo(app) {
    const todoInput = document.getElementById('todo-input');
    const text = todoInput.value.trim();
    
    if (!text) {
        showNotification('Please enter a task', 'error');
        return;
    }
    
    const newTodo = saveTodo(app.currentUser, text);
    renderTodoItem(newTodo);
    
    todoInput.value = '';
    updateTodoStats(app.currentUser);
    showNotification('Task added successfully!', 'success');
}

function renderTodoItem(todo) {
    const todoList = document.getElementById('todo-list');
    
    // Remove empty state if it exists
    const emptyState = todoList.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }
    
    const todoItem = document.createElement('div');
    todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    todoItem.setAttribute('data-id', todo.id);
    todoItem.innerHTML = `
        <div class="todo-content">
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${todo.text}</span>
        </div>
        <div class="todo-actions">
            <button class="delete-todo" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    todoList.appendChild(todoItem);
}

function toggleTodoComplete(todoId, app) {
    const todos = getTodos(app.currentUser);
    const todo = todos.find(t => t.id === todoId);
    
    if (todo) {
        const updatedTodo = updateTodo(app.currentUser, todoId, { completed: !todo.completed });
        const todoItem = document.querySelector(`.todo-item[data-id="${todoId}"]`);
        
        if (updatedTodo.completed) {
            todoItem.classList.add('completed');
            showNotification('Task completed! 🎉', 'success');
        } else {
            todoItem.classList.remove('completed');
        }
        
        updateTodoStats(app.currentUser);
    }
}

function deleteTodoItem(todoId, app) {
    if (confirm('Are you sure you want to delete this task?')) {
        deleteTodo(app.currentUser, todoId);
        document.querySelector(`.todo-item[data-id="${todoId}"]`).remove();
        updateTodoStats(app.currentUser);
        showNotification('Task deleted', 'info');
        
        // Show empty state if no tasks left
        const todoList = document.getElementById('todo-list');
        if (todoList.children.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>No tasks yet</h3>
                    <p>Add your first task to get started!</p>
                </div>
            `;
        }
    }
}

function setFilter(filter) {
    const todoItems = document.querySelectorAll('.todo-item');
    
    todoItems.forEach(item => {
        const isCompleted = item.classList.contains('completed');
        
        switch (filter) {
            case 'active':
                item.style.display = isCompleted ? 'none' : 'flex';
                break;
            case 'completed':
                item.style.display = isCompleted ? 'flex' : 'none';
                break;
            default:
                item.style.display = 'flex';
        }
    });
}

function clearCompleted(app) {
    const todos = getTodos(app.currentUser);
    const completedTodos = todos.filter(todo => todo.completed);
    
    if (completedTodos.length === 0) {
        showNotification('No completed tasks to clear', 'info');
        return;
    }
    
    if (confirm(`Clear ${completedTodos.length} completed task(s)?`)) {
        completedTodos.forEach(todo => {
            deleteTodo(app.currentUser, todo.id);
        });
        
        loadTodos(app.currentUser);
        showNotification('Completed tasks cleared', 'success');
    }
}

function loadTodos(username) {
    const todos = getTodos(username);
    const todoList = document.getElementById('todo-list');
    
    todoList.innerHTML = '';
    
    if (todos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>No tasks yet</h3>
                <p>Add your first task to get started!</p>
            </div>
        `;
    } else {
        todos.forEach(todo => renderTodoItem(todo));
    }
    
    updateTodoStats(username);
}

function updateTodoStats(username) {
    const todos = getTodos(username);
    const totalTodos = todos.length;
    const completedTodos = todos.filter(todo => todo.completed).length;
    const activeTodos = totalTodos - completedTodos;
    
    const todoCount = document.getElementById('todo-count');
    if (todoCount) {
        todoCount.textContent = `${activeTodos} active of ${totalTodos} total tasks`;
    }
}
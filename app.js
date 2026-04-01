document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const addTaskForm = document.getElementById('add-task-form');
    const taskList = document.getElementById('task-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateDisplay = document.getElementById('date-display');

    // State
    let tasks = JSON.parse(localStorage.getItem('zenTasks')) || [];
    let currentFilter = 'all'; // all, active, completed

    // Initialize
    init();

    function init() {
        displayDate();
        renderTasks();
        
        // Event Listeners
        addTaskForm.addEventListener('submit', handleAddTask);
        taskList.addEventListener('click', handleTaskAction);
        clearCompletedBtn.addEventListener('click', clearCompleted);
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentFilter = e.target.dataset.filter;
                renderTasks();
            });
        });
    }

    function displayDate() {
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    }

    function saveTasks() {
        localStorage.setItem('zenTasks', JSON.stringify(tasks));
    }

    function handleAddTask(e) {
        e.preventDefault();
        const text = taskInput.value.trim();
        
        if (text !== '') {
            const newTask = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };
            
            tasks.push(newTask);
            saveTasks();
            taskInput.value = '';
            renderTasks();
        }
    }

    function handleTaskAction(e) {
        // Find the closest task item and its ID
        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;
        
        const id = taskItem.dataset.id;
        
        // Handle Delete
        if (e.target.closest('.delete-btn')) {
            // Apply fly-out animation before removing
            taskItem.style.animation = 'slideIn 0.3s ease-in reverse forwards';
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }, 300);
        }
        
        // Handle Toggle
        else if (e.target.closest('.checkbox-wrapper') || e.target.type === 'checkbox') {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            }
        }
    }

    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }

    function getFilteredTasks() {
        if (currentFilter === 'active') return tasks.filter(task => !task.completed);
        if (currentFilter === 'completed') return tasks.filter(task => task.completed);
        return tasks;
    }

    function renderTasks() {
        const filteredTasks = getFilteredTasks();
        
        // Update items left count based on active tasks
        const activeCount = tasks.filter(task => !task.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-coffee"></i>
                    <p>No tasks here. Take a break!</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-content">
                    <label class="checkbox-wrapper">
                        <input type="checkbox" ${task.completed ? 'checked' : ''}>
                        <div class="checkmark">
                            <i class="ph ph-check"></i>
                        </div>
                    </label>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn delete-btn" aria-label="Delete Task">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            </li>
        `).join('');
    }

    function escapeHTML(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});

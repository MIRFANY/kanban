// Kanban Board Application
class KanbanBoard {
    constructor() {
        this.tasks = [];
        this.draggedElement = null;
        this.init();
    }

    init() {
        this.loadTasksFromStorage();
        this.setupEventListeners();
        this.renderTasks();
    }

    // Load tasks from localStorage
    loadTasksFromStorage() {
        const stored = localStorage.getItem('kanbanTasks');
        this.tasks = stored ? JSON.parse(stored) : [];
    }

    // Save tasks to localStorage
    saveTasksToStorage() {
        localStorage.setItem('kanbanTasks', JSON.stringify(this.tasks));
    }

    // Setup event listeners
    setupEventListeners() {
        const columns = document.querySelectorAll('.kanban-column');

        columns.forEach(column => {
            const addBtn = column.querySelector('.add-task-btn');
            const inputContainer = column.querySelector('.add-task-input');
            const taskInput = column.querySelector('.task-input');
            const saveBtn = column.querySelector('.save-task-btn');
            const cancelBtn = column.querySelector('.cancel-task-btn');
            const tasksContainer = column.querySelector('.tasks-container');
            const columnId = column.dataset.column;

            // Add Task Button
            addBtn.addEventListener('click', () => {
                inputContainer.classList.remove('hidden');
                taskInput.focus();
            });

            // Save Task
            saveBtn.addEventListener('click', () => {
                this.addTask(taskInput.value, columnId);
                taskInput.value = '';
                inputContainer.classList.add('hidden');
            });

            // Cancel Task
            cancelBtn.addEventListener('click', () => {
                taskInput.value = '';
                inputContainer.classList.add('hidden');
            });

            // Enter key to save
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTask(taskInput.value, columnId);
                    taskInput.value = '';
                    inputContainer.classList.add('hidden');
                }
            });

            // Escape key to cancel
            taskInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    taskInput.value = '';
                    inputContainer.classList.add('hidden');
                }
            });

            // Drag over container
            tasksContainer.addEventListener('dragover', (e) => {
                e.preventDefault();
                tasksContainer.classList.add('drag-over');
            });

            tasksContainer.addEventListener('dragleave', () => {
                tasksContainer.classList.remove('drag-over');
            });

            tasksContainer.addEventListener('drop', (e) => {
                e.preventDefault();
                tasksContainer.classList.remove('drag-over');

                if (this.draggedElement) {
                    const taskId = this.draggedElement.dataset.taskId;
                    this.moveTask(taskId, columnId);
                }
            });
        });
    }

    // Add a new task
    addTask(text, columnId) {
        if (!text.trim()) {
            alert('Please enter a task');
            return;
        }

        const task = {
            id: Date.now(),
            text: text.trim(),
            column: columnId,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasksToStorage();
        this.renderTasks();
    }

    // Move task to a different column
    moveTask(taskId, newColumnId) {
        const task = this.tasks.find(t => t.id == taskId);
        if (task) {
            task.column = newColumnId;
            this.saveTasksToStorage();
            this.renderTasks();
        }
    }

    // Delete a task
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id != taskId);
        this.saveTasksToStorage();
        this.renderTasks();
    }

    // Render all tasks
    renderTasks() {
        const columns = document.querySelectorAll('.kanban-column');

        columns.forEach(column => {
            const columnId = column.dataset.column;
            const tasksContainer = column.querySelector('.tasks-container');
            const taskCount = column.querySelector('.task-count');
            const columnTasks = this.tasks.filter(t => t.column === columnId);

            // Update task count
            taskCount.textContent = columnTasks.length;

            // Clear container
            tasksContainer.innerHTML = '';

            // Show empty state if no tasks
            if (columnTasks.length === 0) {
                tasksContainer.innerHTML = `
                    <div class="empty-state">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        <p>No tasks yet</p>
                    </div>
                `;
                return;
            }

            // Render tasks
            columnTasks.forEach(task => {
                const taskCard = this.createTaskCard(task);
                tasksContainer.appendChild(taskCard);
            });
        });
    }

    // Create task card element
    createTaskCard(task) {
        const div = document.createElement('div');
        div.className = 'task-card';
        div.draggable = true;
        div.dataset.taskId = task.id;

        div.innerHTML = `
            <div class="task-content">${this.escapeHtml(task.text)}</div>
            <div class="task-actions">
                <button class="task-delete-btn" data-task-id="${task.id}">Delete</button>
            </div>
        `;

        // Drag events
        div.addEventListener('dragstart', (e) => {
            this.draggedElement = div;
            div.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });

        div.addEventListener('dragend', () => {
            div.classList.remove('dragging');
            this.draggedElement = null;
            // Remove drag-over from all containers
            document.querySelectorAll('.tasks-container').forEach(container => {
                container.classList.remove('drag-over');
            });
        });

        // Delete button
        const deleteBtn = div.querySelector('.task-delete-btn');
        deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this task?')) {
                this.deleteTask(task.id);
            }
        });

        return div;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the Kanban board when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new KanbanBoard();
});

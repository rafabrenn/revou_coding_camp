// Personal Productivity Dashboard - Main JavaScript File

class ProductivityDashboard {
    constructor() {
        this.timerInterval = null;
        this.timerMinutes = 25; // Default timer duration in minutes
        this.timerSeconds = this.timerMinutes * 60; // Timer duration in seconds
        this.initialTimerSeconds = this.timerSeconds; // Store initial value for progress calculation
        this.isTimerRunning = false;
        this.todos = [];
        this.quickLinks = [];
        this.userName = ''; // User's custom name
        this.theme = 'light'; // Current theme
        this.sortOrder = 'created'; // Current sort order for tasks
        
        this.init();
    }

    init() {
        this.loadData();
        this.updateGreeting();
        this.updateDateTime();
        this.setupEventListeners();
        this.renderTodos();
        this.renderQuickLinks();
        
        // Update time every second
        setInterval(() => {
            this.updateDateTime();
        }, 1000);
    }

    // Greeting and DateTime Functions
    updateGreeting() {
        const hour = new Date().getHours();
        let timeGreeting;
        
        if (hour < 12) {
            timeGreeting = "Good Morning";
        } else if (hour < 17) {
            timeGreeting = "Good Afternoon";
        } else {
            timeGreeting = "Good Evening";
        }
        
        const nameGreeting = this.userName ? `, ${this.userName}` : '';
        const fullGreeting = `${timeGreeting}${nameGreeting}!`;
        
        document.getElementById('greeting-text').textContent = fullGreeting;
    }

    updateDateTime() {
        const now = new Date();
        
        // Update time
        const timeString = now.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        document.getElementById('current-time').textContent = timeString;
        
        // Update date
        const dateString = now.toLocaleDateString([], {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        document.getElementById('current-date').textContent = dateString;
    }

    // Timer Functions
    startTimer() {
        if (!this.isTimerRunning) {
            this.isTimerRunning = true;
            this.timerInterval = setInterval(() => {
                this.timerSeconds--;
                this.updateTimerDisplay();
                
                if (this.timerSeconds <= 0) {
                    this.stopTimer();
                    alert('Focus session complete! Great job!');
                    this.resetTimer();
                }
            }, 1000);
            
            // Update button states
            document.getElementById('start-timer').disabled = true;
            document.getElementById('stop-timer').disabled = false;
            
            // Disable timer settings while running
            document.getElementById('timer-minutes').disabled = true;
            document.getElementById('timer-plus').disabled = true;
            document.getElementById('timer-minus').disabled = true;
        }
    }

    stopTimer() {
        if (this.isTimerRunning) {
            this.isTimerRunning = false;
            clearInterval(this.timerInterval);
            
            // Update button states
            document.getElementById('start-timer').disabled = false;
            document.getElementById('stop-timer').disabled = true;
            
            // Enable timer settings when stopped
            document.getElementById('timer-minutes').disabled = false;
            document.getElementById('timer-plus').disabled = false;
            document.getElementById('timer-minus').disabled = false;
        }
    }

    resetTimer() {
        this.stopTimer();
        this.timerSeconds = this.timerMinutes * 60; // Reset based on current setting
        this.initialTimerSeconds = this.timerSeconds; // Reset initial value too
        this.updateTimerDisplay();
    }

    // Timer Settings Functions
    updateTimerSettings() {
        if (!this.isTimerRunning) {
            const minutes = parseInt(document.getElementById('timer-minutes').value);
            if (minutes && minutes > 0 && minutes <= 120) {
                this.timerMinutes = minutes;
                this.timerSeconds = minutes * 60;
                this.initialTimerSeconds = this.timerSeconds;
                this.updateTimerDisplay();
            }
        }
    }

    increaseTimer() {
        if (!this.isTimerRunning) {
            const input = document.getElementById('timer-minutes');
            const currentValue = parseInt(input.value);
            if (currentValue < 120) {
                input.value = currentValue + 1;
                this.updateTimerSettings();
            }
        }
    }

    decreaseTimer() {
        if (!this.isTimerRunning) {
            const input = document.getElementById('timer-minutes');
            const currentValue = parseInt(input.value);
            if (currentValue > 1) {
                input.value = currentValue - 1;
                this.updateTimerSettings();
            }
        }
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timerSeconds / 60);
        const seconds = this.timerSeconds % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timer-display').textContent = display;
        
        // Update progress bar
        const progress = ((this.initialTimerSeconds - this.timerSeconds) / this.initialTimerSeconds) * 100;
        const progressBar = document.getElementById('timer-progress-bar');
        if (progressBar) {
            progressBar.style.width = `${Math.max(0, Math.min(100, progress))}%`;
        }
    }

    // Todo Functions
    addTodo() {
        const input = document.getElementById('todo-input');
        const text = input.value.trim();
        
        if (text) {
            // Check for duplicate tasks
            const isDuplicate = this.todos.some(todo => 
                todo.text.toLowerCase() === text.toLowerCase()
            );
            
            if (isDuplicate) {
                alert('This task already exists!');
                return;
            }
            
            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };
            
            this.todos.push(todo);
            this.saveData();
            this.renderTodos();
            this.updateTodoStats();
            input.value = '';
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveData();
            this.renderTodos();
            this.updateTodoStats();
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveData();
        this.renderTodos();
        this.updateTodoStats();
    }

    editTodo(id, newText) {
        const todo = this.todos.find(t => t.id === id);
        if (todo && newText.trim()) {
            // Check for duplicate when editing
            const isDuplicate = this.todos.some(t => 
                t.id !== id && t.text.toLowerCase() === newText.trim().toLowerCase()
            );
            
            if (isDuplicate) {
                alert('This task already exists!');
                this.renderTodos();
                return;
            }
            
            todo.text = newText.trim();
            this.saveData();
            this.renderTodos();
            this.updateTodoStats();
        }
    }

    renderTodos() {
        const todoList = document.getElementById('todo-list');
        const todoEmpty = document.getElementById('todo-empty');
        todoList.innerHTML = '';
        
        if (this.todos.length === 0) {
            todoEmpty.style.display = 'flex';
            return;
        } else {
            todoEmpty.style.display = 'none';
        }
        
        // Sort todos based on current sort order
        const sortedTodos = this.getSortedTodos();
        
        sortedTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} 
                       onchange="dashboard.toggleTodo(${todo.id})">
                <span class="todo-text" ondblclick="dashboard.startEditTodo(${todo.id})">${this.escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="btn btn-edit btn-small" onclick="dashboard.startEditTodo(${todo.id})">Edit</button>
                    <button class="btn btn-delete btn-small" onclick="dashboard.deleteTodo(${todo.id})">Delete</button>
                </div>
            `;
            todoList.appendChild(li);
        });
    }

    getSortedTodos() {
        const todosCopy = [...this.todos];
        
        switch(this.sortOrder) {
            case 'alphabetical':
                return todosCopy.sort((a, b) => a.text.localeCompare(b.text));
            case 'completed':
                return todosCopy.sort((a, b) => {
                    if (a.completed === b.completed) {
                        return new Date(b.createdAt) - new Date(a.createdAt);
                    }
                    return a.completed ? 1 : -1;
                });
            case 'created':
            default:
                return todosCopy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
    }

    updateTodoStats() {
        const totalTasks = this.todos.length;
        const completedTasks = this.todos.filter(t => t.completed).length;
        
        document.getElementById('total-tasks').textContent = `${totalTasks} task${totalTasks !== 1 ? 's' : ''}`;
        document.getElementById('completed-tasks').textContent = `${completedTasks} completed`;
    }

    changeSortOrder() {
        this.sortOrder = document.getElementById('sort-tasks').value;
        this.renderTodos();
        this.saveData();
    }

    startEditTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;
        
        const todoItems = document.querySelectorAll('.todo-item');
        todoItems.forEach(item => {
            const checkbox = item.querySelector('.todo-checkbox');
            if (checkbox && parseInt(checkbox.getAttribute('onchange').match(/\d+/)[0]) === id) {
                const textSpan = item.querySelector('.todo-text');
                const actionsDiv = item.querySelector('.todo-actions');
                
                textSpan.innerHTML = `<input type="text" class="todo-edit-input" value="${this.escapeHtml(todo.text)}" maxlength="100">`;
                actionsDiv.innerHTML = `
                    <button class="btn btn-save btn-small" onclick="dashboard.saveEditTodo(${id})">Save</button>
                    <button class="btn btn-cancel btn-small" onclick="dashboard.cancelEditTodo(${id})">Cancel</button>
                `;
                
                const input = item.querySelector('.todo-edit-input');
                input.focus();
                input.select();
                
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.saveEditTodo(id);
                    } else if (e.key === 'Escape') {
                        this.cancelEditTodo(id);
                    }
                });
            }
        });
    }

    saveEditTodo(id) {
        const input = document.querySelector('.todo-edit-input');
        if (input) {
            const newText = input.value.trim();
            if (newText) {
                this.editTodo(id, newText);
            } else {
                this.renderTodos();
            }
        }
    }

    cancelEditTodo(id) {
        this.renderTodos();
    }

    // Quick Links Functions
    addQuickLink() {
        const nameInput = document.getElementById('link-name');
        const urlInput = document.getElementById('link-url');
        const name = nameInput.value.trim();
        const url = urlInput.value.trim();
        
        if (name && url) {
            // Validate URL
            let validUrl = url;
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                validUrl = 'https://' + url;
            }
            
            try {
                new URL(validUrl);
                
                const link = {
                    id: Date.now(),
                    name: name,
                    url: validUrl,
                    createdAt: new Date().toISOString()
                };
                
                this.quickLinks.push(link);
                this.saveData();
                this.renderQuickLinks();
                nameInput.value = '';
                urlInput.value = '';
            } catch (error) {
                alert('Please enter a valid URL');
            }
        } else {
            alert('Please enter both name and URL');
        }
    }

    deleteQuickLink(id) {
        this.quickLinks = this.quickLinks.filter(l => l.id !== id);
        this.saveData();
        this.renderQuickLinks();
    }

    renderQuickLinks() {
        const linksContainer = document.getElementById('quick-links');
        const linksEmpty = document.getElementById('links-empty');
        linksContainer.innerHTML = '';
        
        if (this.quickLinks.length === 0) {
            linksEmpty.style.display = 'flex';
            return;
        } else {
            linksEmpty.style.display = 'none';
        }
        
        this.quickLinks.forEach(link => {
            const linkItem = document.createElement('div');
            linkItem.className = 'link-item';
            linkItem.innerHTML = `
                <a href="${link.url}" target="_blank" class="link-btn" title="${this.escapeHtml(link.url)}">
                    ${this.escapeHtml(link.name)}
                </a>
                <button class="link-delete" onclick="dashboard.deleteQuickLink(${link.id})" title="Delete link">×</button>
            `;
            linksContainer.appendChild(linkItem);
        });
    }

    // Data Management Functions
    saveData() {
        try {
            localStorage.setItem('productivityDashboard', JSON.stringify({
                todos: this.todos,
                quickLinks: this.quickLinks,
                timerMinutes: this.timerMinutes, // Save timer setting
                userName: this.userName, // Save user name
                theme: this.theme, // Save theme preference
                sortOrder: this.sortOrder, // Save sort preference
                lastSaved: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Error saving data to localStorage:', error);
        }
    }

    loadData() {
        try {
            const data = localStorage.getItem('productivityDashboard');
            if (data) {
                const parsed = JSON.parse(data);
                this.todos = parsed.todos || [];
                this.quickLinks = parsed.quickLinks || [];
                this.timerMinutes = parsed.timerMinutes || 25;
                this.userName = parsed.userName || '';
                this.theme = parsed.theme || 'light';
                this.sortOrder = parsed.sortOrder || 'created';
                
                // Apply loaded settings
                document.getElementById('timer-minutes').value = this.timerMinutes;
                document.getElementById('user-name').value = this.userName;
                document.getElementById('sort-tasks').value = this.sortOrder;
                
                this.timerSeconds = this.timerMinutes * 60;
                this.initialTimerSeconds = this.timerSeconds;
                this.updateTimerDisplay();
                this.updateGreeting();
                this.toggleTheme(this.theme);
                this.updateTodoStats();
            }
        } catch (error) {
            console.error('Error loading data from localStorage:', error);
            // Reset to defaults if data is corrupted
            this.todos = [];
            this.quickLinks = [];
            this.timerMinutes = 25;
            this.userName = '';
            this.theme = 'light';
            this.sortOrder = 'created';
        }
    }

    // Utility Functions
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Event Listeners Setup
    setupEventListeners() {
        // Settings
        document.getElementById('settings-btn').addEventListener('click', () => this.toggleSettings());
        document.getElementById('close-settings').addEventListener('click', () => this.closeSettings());
        document.getElementById('user-name').addEventListener('input', () => this.updateUserName());
        document.getElementById('light-theme').addEventListener('click', () => this.toggleTheme('light'));
        document.getElementById('dark-theme').addEventListener('click', () => this.toggleTheme('dark'));
        
        // Timer controls
        document.getElementById('start-timer').addEventListener('click', () => this.startTimer());
        document.getElementById('stop-timer').addEventListener('click', () => this.stopTimer());
        document.getElementById('reset-timer').addEventListener('click', () => this.resetTimer());
        
        // Timer settings
        document.getElementById('timer-minutes').addEventListener('change', () => this.updateTimerSettings());
        document.getElementById('timer-minutes').addEventListener('input', () => this.updateTimerSettings());
        document.getElementById('timer-plus').addEventListener('click', () => this.increaseTimer());
        document.getElementById('timer-minus').addEventListener('click', () => this.decreaseTimer());
        
        // Todo controls
        document.getElementById('add-todo').addEventListener('click', () => this.addTodo());
        document.getElementById('todo-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });
        document.getElementById('sort-tasks').addEventListener('change', () => this.changeSortOrder());
        
        // Quick links controls
        document.getElementById('add-link').addEventListener('click', () => this.addQuickLink());
        document.getElementById('link-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('link-url').focus();
            }
        });
        document.getElementById('link-url').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addQuickLink();
            }
        });

        // Initialize timer display state
        document.getElementById('stop-timer').disabled = true;
        
        // Close settings when clicking outside
        document.addEventListener('click', (e) => {
            const settingsPanel = document.getElementById('settings-panel');
            const settingsBtn = document.getElementById('settings-btn');
            
            if (!settingsPanel.contains(e.target) && !settingsBtn.contains(e.target)) {
                this.closeSettings();
            }
        });
        
        // Handle page visibility changes to pause timer when tab is not active
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isTimerRunning) {
                // Timer continues running even when tab is not visible
                // This ensures accurate timing
            }
        });

        // Handle beforeunload to save data
        window.addEventListener('beforeunload', () => {
            this.saveData();
        });

        // Auto-save data every 30 seconds
        setInterval(() => {
            this.saveData();
        }, 30000);
    }

    // Additional utility method to clear all data (for testing/reset purposes)
    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            this.todos = [];
            this.quickLinks = [];
            this.userName = '';
            this.theme = 'light';
            this.sortOrder = 'created';
            this.timerMinutes = 25;
            localStorage.removeItem('productivityDashboard');
            this.renderTodos();
            this.renderQuickLinks();
            this.updateTodoStats();
            this.updateGreeting();
            this.toggleTheme('light');
            alert('All data cleared successfully!');
        }
    }

    // Theme Functions
    toggleTheme(theme) {
        this.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        
        // Update theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById(`${theme}-theme`).classList.add('active');
        
        this.saveData();
    }

    // Settings Functions
    toggleSettings() {
        const panel = document.getElementById('settings-panel');
        panel.classList.toggle('open');
    }

    closeSettings() {
        const panel = document.getElementById('settings-panel');
        panel.classList.remove('open');
    }

    updateUserName() {
        const nameInput = document.getElementById('user-name');
        this.userName = nameInput.value.trim();
        this.updateGreeting();
        this.saveData();
    }
}

// Initialize the dashboard when the page loads
let dashboard;

document.addEventListener('DOMContentLoaded', () => {
    dashboard = new ProductivityDashboard();
});

// Expose dashboard globally for debugging (can be removed in production)
window.dashboard = dashboard;
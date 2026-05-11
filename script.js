/**
 * Daily Learning Tracker
 * A complete web application for tracking daily learning progress
 * Features: Calendar, Analytics, To-Do List, Dark Mode, LocalStorage
 */

// ========================================
// DATA MANAGEMENT
// ========================================

class DataManager {
    constructor() {
        this.storageKey = 'learningTrackerData';
        this.loadData();
    }

    loadData() {
        const stored = localStorage.getItem(this.storageKey);
        this.data = stored ? JSON.parse(stored) : this.getDefaultData();
    }

    getDefaultData() {
        return {
            entries: {},
            todos: [],
            theme: 'dark',
            filters: {
                search: '',
                mood: '',
                minProductivity: 1,
                maxProductivity: 10,
                dateRange: { start: null, end: null }
            },
            timerSettings: {
                pomodoro: 25,
                shortBreak: 5,
                longBreak: 15
            }
        };
    }

    saveData() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    }

    addEntry(date, entry) {
        this.data.entries[date] = entry;
        this.saveData();
    }

    getEntry(date) {
        return this.data.entries[date];
    }

    deleteEntry(date) {
        delete this.data.entries[date];
        this.saveData();
    }

    getAllEntries() {
        return this.data.entries;
    }

    addTodo(todo) {
        this.data.todos.push({
            id: Date.now(),
            text: todo,
            completed: false,
            createdAt: new Date().toISOString()
        });
        this.saveData();
    }

    toggleTodo(id) {
        const todo = this.data.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveData();
        }
    }

    deleteTodo(id) {
        this.data.todos = this.data.todos.filter(t => t.id !== id);
        this.saveData();
    }

    getTodos() {
        return this.data.todos;
    }

    clearAllData() {
        this.data = this.getDefaultData();
        this.saveData();
    }

    exportData() {
        return JSON.stringify(this.data, null, 2);
    }

    importData(jsonString) {
        try {
            const imported = JSON.parse(jsonString);
            this.data = imported;
            this.saveData();
            return true;
        } catch (error) {
            console.error('Import error:', error);
            return false;
        }
    }

    setTheme(theme) {
        this.data.theme = theme;
        this.saveData();
    }

    getTheme() {
        return this.data.theme;
    }

    getTimerSettings() {
        return this.data.timerSettings || { pomodoro: 25, shortBreak: 5, longBreak: 15 };
    }

    saveTimerSettings(settings) {
        this.data.timerSettings = settings;
        this.saveData();
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

const Utils = {
    formatDate: (date) => {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    },

    getDateString: (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    getDaysInMonth: (date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    },

    getFirstDayOfMonth: (date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    },

    isToday: (dateString) => {
        const today = Utils.getDateString(new Date());
        return dateString === today;
    },

    showToast: (message, type = 'success', duration = 3000) => {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, duration);
    },

    calculateStreak: (entries) => {
        const sortedDates = Object.keys(entries)
            .sort()
            .reverse()
            .map(d => new Date(d));

        if (sortedDates.length === 0) return 0;

        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (const date of sortedDates) {
            const diffTime = Math.abs(currentDate - date);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays <= 1) {
                streak++;
                currentDate = new Date(date);
            } else {
                break;
            }
        }

        return streak;
    },

    calculateLongestStreak: (entries) => {
        const sortedDates = Object.keys(entries)
            .sort()
            .map(d => new Date(d));

        if (sortedDates.length === 0) return 0;

        let maxStreak = 1;
        let currentStreak = 1;

        for (let i = 1; i < sortedDates.length; i++) {
            const prevDate = new Date(sortedDates[i - 1]);
            const currentDate = new Date(sortedDates[i]);

            const diffTime = Math.abs(currentDate - prevDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak);
            } else {
                currentStreak = 1;
            }
        }

        return maxStreak;
    },

    getMoodEmoji: (mood) => {
        const emojis = {
            'Excellent': '😄',
            'Good': '🙂',
            'Average': '😐',
            'Poor': '😔'
        };
        return emojis[mood] || '😐';
    }
};

// ========================================
// UI CONTROLLER
// ========================================

class UIController {
    constructor() {
        this.dm = new DataManager();
        this.currentDate = new Date();
        this.selectedDate = null;
        this.charts = {};
        
        // Timer State
        const timerSettings = this.dm.getTimerSettings();
        this.timerInterval = null;
        this.timerModes = {
            pomodoro: timerSettings.pomodoro * 60,
            shortBreak: timerSettings.shortBreak * 60,
            longBreak: timerSettings.longBreak * 60
        };
        this.timeLeft = this.timerModes.pomodoro;
        this.currentMode = 'pomodoro';
        this.isRunning = false;
        
        this.init();
    }

    init() {
        this.setupTheme();
        this.setupEventListeners();
        this.renderDashboard();
        this.renderCalendar();
    }

    setupTheme() {
        const theme = this.dm.getTheme();
        document.getElementById('app').setAttribute('data-theme', theme);
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            const currentTheme = document.getElementById('app').getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.getElementById('app').setAttribute('data-theme', newTheme);
            this.dm.setTheme(newTheme);
        });

        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.currentTarget.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });

        // Entry form
        document.getElementById('entryForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEntry();
        });

        document.getElementById('updateBtn').addEventListener('click', () => {
            this.updateEntry();
        });

        document.getElementById('deleteBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this entry?')) {
                this.deleteEntry();
            }
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.resetForm();
        });

        // Productivity slider
        document.getElementById('entryProductivity').addEventListener('input', (e) => {
            document.getElementById('productivityValue').textContent = e.target.value;
        });

        // To-Do List
        document.getElementById('addTodoBtn').addEventListener('click', () => {
            this.addTodo();
        });

        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.filterTodos(e.target.dataset.filter);
            });
        });

        // Settings modal
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.openModal('settingsModal');
        });

        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalId = e.target.closest('.close-modal').dataset.modal;
                this.closeModal(modalId);
            });
        });

        // Export/Import
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });

        document.getElementById('importFile').addEventListener('change', (e) => {
            this.importData(e);
        });

        // Clear all data
        document.getElementById('clearAllBtn').addEventListener('click', () => {
            if (confirm('⚠️ Are you sure? This will permanently delete ALL data and cannot be undone.')) {
                this.dm.clearAllData();
                this.renderDashboard();
                this.renderCalendar();
                Utils.showToast('All data cleared', 'error');
            }
        });

        // Search and filters
        document.getElementById('applyFilters').addEventListener('click', () => {
            this.applyFilters();
            this.closeModal('settingsModal');
        });

        // Modal background click
        document.getElementById('settingsModal').addEventListener('click', (e) => {
            if (e.target.id === 'settingsModal') {
                this.closeModal('settingsModal');
            }
        });

        // Timer Events
        const syncTimerInputs = () => {
            const timerSettings = this.dm.getTimerSettings();
            document.getElementById('customPomodoro').value = timerSettings.pomodoro;
            document.getElementById('customShortBreak').value = timerSettings.shortBreak;
            document.getElementById('customLongBreak').value = timerSettings.longBreak;
        };
        syncTimerInputs();

        const handleCustomTimeChange = () => {
            const pomodoro = parseInt(document.getElementById('customPomodoro').value) || 25;
            const shortBreak = parseInt(document.getElementById('customShortBreak').value) || 5;
            const longBreak = parseInt(document.getElementById('customLongBreak').value) || 15;
            
            this.dm.saveTimerSettings({ pomodoro, shortBreak, longBreak });
            
            this.timerModes = {
                pomodoro: pomodoro * 60,
                shortBreak: shortBreak * 60,
                longBreak: longBreak * 60
            };
            
            if (!this.isRunning) {
                this.resetTimer();
            }
        };

        document.getElementById('customPomodoro').addEventListener('change', handleCustomTimeChange);
        document.getElementById('customShortBreak').addEventListener('change', handleCustomTimeChange);
        document.getElementById('customLongBreak').addEventListener('change', handleCustomTimeChange);

        document.querySelectorAll('.timer-mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.timer-mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.setTimerMode(e.target.dataset.mode);
            });
        });

        document.getElementById('timerToggleBtn').addEventListener('click', () => {
            this.toggleTimer();
        });

        document.getElementById('timerResetBtn').addEventListener('click', () => {
            this.resetTimer();
        });
    }

    switchTab(tabName) {
        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('hidden', content.dataset.tab !== tabName);
        });

        // Render chart if analytics tab
        if (tabName === 'analytics') {
            setTimeout(() => this.renderCharts(), 100);
        }
    }

    renderDashboard() {
        const entries = this.dm.getAllEntries();
        const todos = this.dm.getTodos();

        // Calculate stats
        let totalHours = 0;
        let totalTopics = 0;
        let totalTasksCount = 0;
        let productivitySum = 0;
        let productivityCount = 0;

        Object.values(entries).forEach(entry => {
            totalHours += entry.hours || 0;
            totalTopics += (entry.topics ? entry.topics.split(',').length : 0);
            totalTasksCount += entry.tasks.length;
            if (entry.productivity) {
                productivitySum += entry.productivity;
                productivityCount++;
            }
        });

        const avgProductivity = productivityCount > 0 
            ? Math.round((productivitySum / productivityCount) * 10) 
            : 0;

        // Update UI
        document.getElementById('totalHours').textContent = totalHours.toFixed(1);
        document.getElementById('totalTopics').textContent = totalTopics;
        document.getElementById('totalTasks').textContent = totalTasksCount;
        document.getElementById('avgProductivity').textContent = avgProductivity;

        // Update streaks
        const currentStreak = Utils.calculateStreak(entries);
        const longestStreak = Utils.calculateLongestStreak(entries);
        document.getElementById('currentStreak').textContent = currentStreak;
        document.getElementById('longestStreak').textContent = longestStreak;
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const monthName = this.currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        
        document.getElementById('monthYear').textContent = monthName;

        const firstDay = Utils.getFirstDayOfMonth(this.currentDate);
        const daysInMonth = Utils.getDaysInMonth(this.currentDate);
        const entries = this.dm.getAllEntries();

        let calendarHTML = '<div class="calendar-header">';
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayHeaders.forEach(day => {
            calendarHTML += `<div class="calendar-day-header">${day}</div>`;
        });
        calendarHTML += '</div>';

        calendarHTML += '<div class="calendar-grid">';

        // Empty cells for days before month starts
        for (let i = 0; i < firstDay; i++) {
            calendarHTML += '<div class="calendar-date empty"></div>';
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = Utils.getDateString(new Date(year, month, day));
            const hasEntry = entries[dateStr];
            const isToday = Utils.isToday(dateStr);

            let className = 'calendar-date';
            if (hasEntry) className += ' has-entry';
            if (isToday) className += ' today';

            let productivityIndicator = '';
            if (hasEntry) {
                const productivity = hasEntry.productivity;
                let level = 'average';
                if (productivity >= 8) level = 'excellent';
                else if (productivity >= 6) level = 'good';
                else if (productivity <= 3) level = 'poor';
                productivityIndicator = `<div class="productivity-indicator ${level}"></div>`;
            }

            calendarHTML += `
                <div class="${className}" data-date="${dateStr}">
                    ${day}
                    ${productivityIndicator}
                </div>
            `;
        }

        calendarHTML += '</div>';
        document.getElementById('calendar').innerHTML = calendarHTML;

        // Add click listeners
        document.querySelectorAll('.calendar-date:not(.empty)').forEach(cell => {
            cell.addEventListener('click', (e) => {
                this.selectDate(e.target.closest('.calendar-date').dataset.date);
            });
        });
    }

    selectDate(dateStr) {
        this.selectedDate = dateStr;
        const entry = this.dm.getEntry(dateStr);

        if (entry) {
            // Populate form with existing entry
            document.getElementById('entryDate').value = dateStr;
            document.getElementById('entrySubject').value = entry.subject;
            document.getElementById('entryTopics').value = entry.topics;
            document.getElementById('entryHours').value = entry.hours;
            document.getElementById('entryTasks').value = entry.tasks.length;
            document.getElementById('entryNotes').value = entry.notes;
            document.getElementById('entryMood').value = entry.mood;
            document.getElementById('entryProductivity').value = entry.productivity;
            document.getElementById('productivityValue').textContent = entry.productivity;

            // Show update/delete buttons
            document.getElementById('saveBtn').classList.add('hidden');
            document.getElementById('updateBtn').classList.remove('hidden');
            document.getElementById('deleteBtn').classList.remove('hidden');
            document.getElementById('cancelBtn').classList.remove('hidden');

            // Show daily view
            this.showDailyView(dateStr, entry);
        } else {
            // New entry
            document.getElementById('entryDate').value = dateStr;
            this.resetFormPartially();
            this.showDailyView(dateStr, null);
        }

        // Switch to entry form tab
        this.switchTab('entry-form');
    }

    showDailyView(dateStr, entry) {
        const content = document.getElementById('dailyViewContent');

        if (!entry) {
            content.innerHTML = `
                <div class="text-center text-gray-400 py-12">
                    <p class="text-lg">No entry for ${Utils.formatDate(dateStr)}</p>
                    <p class="text-sm mt-2">Create an entry using the form →</p>
                </div>
            `;
            return;
        }

        const tasksHTML = entry.tasks.length > 0 
            ? entry.tasks.map(task => `<li class="flex items-center gap-2"><span class="text-emerald-400">✓</span> ${task}</li>`).join('')
            : '<li class="text-gray-500">No tasks recorded</li>';

        content.innerHTML = `
            <div class="daily-entry-card">
                <div class="entry-header">
                    <div class="entry-subject">${entry.subject}</div>
                    <div class="text-3xl">${Utils.getMoodEmoji(entry.mood)}</div>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
                    <div class="entry-stat">
                        <span class="entry-stat-label">Hours:</span>
                        <span class="entry-stat-value">${entry.hours}h</span>
                    </div>
                    <div class="entry-stat">
                        <span class="entry-stat-label">Tasks:</span>
                        <span class="entry-stat-value">${entry.tasks.length}</span>
                    </div>
                    <div class="entry-stat">
                        <span class="entry-stat-label">Mood:</span>
                        <span class="entry-stat-value">${entry.mood}</span>
                    </div>
                    <div class="entry-stat">
                        <span class="entry-stat-label">Productivity:</span>
                        <span class="entry-stat-value">${entry.productivity}/10</span>
                    </div>
                </div>

                <div class="space-y-4">
                    <div>
                        <h4 class="font-semibold text-sm uppercase tracking-wider opacity-70 mb-2">Topics Learned</h4>
                        <p class="text-gray-300">${entry.topics}</p>
                    </div>

                    <div>
                        <h4 class="font-semibold text-sm uppercase tracking-wider opacity-70 mb-2">Tasks Completed</h4>
                        <ul class="space-y-1">
                            ${tasksHTML}
                        </ul>
                    </div>

                    ${entry.notes ? `
                        <div>
                            <h4 class="font-semibold text-sm uppercase tracking-wider opacity-70 mb-2">Notes</h4>
                            <p class="text-gray-300">${entry.notes}</p>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    saveEntry() {
        const dateStr = document.getElementById('entryDate').value;
        const subject = document.getElementById('entrySubject').value;
        const topics = document.getElementById('entryTopics').value;
        const hours = parseFloat(document.getElementById('entryHours').value);
        const tasksCount = parseInt(document.getElementById('entryTasks').value);
        const notes = document.getElementById('entryNotes').value;
        const mood = document.getElementById('entryMood').value;
        const productivity = parseInt(document.getElementById('entryProductivity').value);

        if (!subject || !topics || !hours) {
            Utils.showToast('Please fill in all required fields', 'error');
            return;
        }

        // Generate task descriptions
        const tasks = [];
        for (let i = 0; i < tasksCount; i++) {
            tasks.push(`Task ${i + 1}`);
        }

        const entry = {
            subject,
            topics,
            hours,
            tasks,
            notes,
            mood,
            productivity,
            createdAt: new Date().toISOString()
        };

        this.dm.addEntry(dateStr, entry);
        Utils.showToast('Entry saved successfully!', 'success');
        this.resetForm();
        this.renderDashboard();
        this.renderCalendar();
    }

    updateEntry() {
        if (!this.selectedDate) return;

        const subject = document.getElementById('entrySubject').value;
        const topics = document.getElementById('entryTopics').value;
        const hours = parseFloat(document.getElementById('entryHours').value);
        const tasksCount = parseInt(document.getElementById('entryTasks').value);
        const notes = document.getElementById('entryNotes').value;
        const mood = document.getElementById('entryMood').value;
        const productivity = parseInt(document.getElementById('entryProductivity').value);

        if (!subject || !topics || !hours) {
            Utils.showToast('Please fill in all required fields', 'error');
            return;
        }

        const tasks = [];
        for (let i = 0; i < tasksCount; i++) {
            tasks.push(`Task ${i + 1}`);
        }

        const entry = {
            subject,
            topics,
            hours,
            tasks,
            notes,
            mood,
            productivity,
            createdAt: new Date().toISOString()
        };

        this.dm.addEntry(this.selectedDate, entry);
        Utils.showToast('Entry updated successfully!', 'success');
        this.resetForm();
        this.renderDashboard();
        this.renderCalendar();
    }

    deleteEntry() {
        if (!this.selectedDate) return;

        this.dm.deleteEntry(this.selectedDate);
        Utils.showToast('Entry deleted successfully!', 'error');
        this.resetForm();
        this.renderDashboard();
        this.renderCalendar();
    }

    resetForm() {
        document.getElementById('entryForm').reset();
        this.selectedDate = null;
        document.getElementById('entryDate').value = Utils.getDateString(new Date());
        document.getElementById('productivityValue').textContent = '5';
        document.getElementById('entryProductivity').value = 5;

        document.getElementById('saveBtn').classList.remove('hidden');
        document.getElementById('updateBtn').classList.add('hidden');
        document.getElementById('deleteBtn').classList.add('hidden');
        document.getElementById('cancelBtn').classList.add('hidden');

        document.getElementById('dailyViewContent').innerHTML = `
            <div class="text-center text-gray-400 py-12">
                <svg class="w-12 h-12 mx-auto mb-4 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"></path>
                </svg>
                <p>Click a date on the calendar to view details</p>
            </div>
        `;
    }

    resetFormPartially() {
        document.getElementById('entrySubject').value = '';
        document.getElementById('entryTopics').value = '';
        document.getElementById('entryHours').value = '';
        document.getElementById('entryTasks').value = 0;
        document.getElementById('entryNotes').value = '';
        document.getElementById('entryMood').value = '';
        document.getElementById('entryProductivity').value = 5;
        document.getElementById('productivityValue').textContent = '5';

        document.getElementById('saveBtn').classList.remove('hidden');
        document.getElementById('updateBtn').classList.add('hidden');
        document.getElementById('deleteBtn').classList.add('hidden');
        document.getElementById('cancelBtn').classList.add('hidden');
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();

        if (!text) {
            Utils.showToast('Please enter a task', 'error');
            return;
        }

        this.dm.addTodo(text);
        input.value = '';
        this.renderTodos('all');
        Utils.showToast('Task added!', 'success');
    }

    renderTodos(filter = 'all') {
        const todos = this.dm.getTodos();
        const todoList = document.getElementById('todoList');

        let filteredTodos = todos;
        if (filter === 'pending') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (filter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        if (filteredTodos.length === 0) {
            todoList.innerHTML = '<div class="text-center text-gray-400 py-8">No tasks</div>';
            return;
        }

        todoList.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} 
                    data-id="${todo.id}">
                <span class="todo-text">${todo.text}</span>
                <button class="todo-delete" data-id="${todo.id}">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"></path>
                    </svg>
                </button>
            </div>
        `).join('');

        // Add event listeners
        todoList.querySelectorAll('.todo-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.dm.toggleTodo(parseInt(e.target.dataset.id));
                this.renderTodos(filter);
            });
        });

        todoList.querySelectorAll('.todo-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.dm.deleteTodo(parseInt(e.target.closest('.todo-delete').dataset.id));
                this.renderTodos(filter);
                Utils.showToast('Task deleted!', 'error');
            });
        });
    }

    filterTodos(filter) {
        this.renderTodos(filter);
    }

    renderCharts() {
        // Weekly Study Hours
        this.renderWeeklyChart();

        // Subject Distribution
        this.renderSubjectChart();

        // Mood Distribution
        this.renderMoodChart();

        // Productivity Trend
        this.renderProductivityChart();
    }

    renderWeeklyChart() {
        const ctx = document.getElementById('weeklyChart');
        if (!ctx) return;

        const entries = this.dm.getAllEntries();
        const last7Days = this.getLast7Days();
        const data = [];

        last7Days.forEach(dateStr => {
            const entry = entries[dateStr];
            data.push(entry ? entry.hours : 0);
        });

        if (this.charts.weekly) {
            this.charts.weekly.destroy();
        }

        this.charts.weekly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
                datasets: [{
                    label: 'Study Hours',
                    data: data,
                    backgroundColor: [
                        'rgba(99, 102, 241, 0.6)',
                        'rgba(168, 85, 247, 0.6)',
                        'rgba(236, 72, 153, 0.6)',
                        'rgba(59, 130, 246, 0.6)',
                        'rgba(16, 185, 129, 0.6)',
                        'rgba(245, 158, 11, 0.6)',
                        'rgba(239, 68, 68, 0.6)'
                    ],
                    borderColor: [
                        'rgb(99, 102, 241)',
                        'rgb(168, 85, 247)',
                        'rgb(236, 72, 153)',
                        'rgb(59, 130, 246)',
                        'rgb(16, 185, 129)',
                        'rgb(245, 158, 11)',
                        'rgb(239, 68, 68)'
                    ],
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    }
                }
            }
        });
    }

    renderSubjectChart() {
        const ctx = document.getElementById('subjectChart');
        if (!ctx) return;

        const entries = this.dm.getAllEntries();
        const subjects = {};

        Object.values(entries).forEach(entry => {
            subjects[entry.subject] = (subjects[entry.subject] || 0) + entry.hours;
        });

        const colors = [
            'rgba(99, 102, 241, 0.7)',
            'rgba(168, 85, 247, 0.7)',
            'rgba(236, 72, 153, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(239, 68, 68, 0.7)'
        ];

        if (this.charts.subject) {
            this.charts.subject.destroy();
        }

        this.charts.subject = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(subjects),
                datasets: [{
                    data: Object.values(subjects),
                    backgroundColor: colors,
                    borderColor: 'rgba(15, 23, 42, 0.8)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: 'rgba(255, 255, 255, 0.8)',
                            padding: 15
                        }
                    }
                }
            }
        });
    }

    renderMoodChart() {
        const ctx = document.getElementById('moodChart');
        if (!ctx) return;

        const entries = this.dm.getAllEntries();
        const moods = { 'Excellent': 0, 'Good': 0, 'Average': 0, 'Poor': 0 };

        Object.values(entries).forEach(entry => {
            if (entry.mood && moods.hasOwnProperty(entry.mood)) {
                moods[entry.mood]++;
            }
        });

        if (this.charts.mood) {
            this.charts.mood.destroy();
        }

        this.charts.mood = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(moods),
                datasets: [{
                    data: Object.values(moods),
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.7)',
                        'rgba(59, 130, 246, 0.7)',
                        'rgba(245, 158, 11, 0.7)',
                        'rgba(239, 68, 68, 0.7)'
                    ],
                    borderColor: 'rgba(15, 23, 42, 0.8)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: 'rgba(255, 255, 255, 0.8)',
                            padding: 15
                        }
                    }
                }
            }
        });
    }

    renderProductivityChart() {
        const ctx = document.getElementById('productivityChart');
        if (!ctx) return;

        const entries = this.dm.getAllEntries();
        const last30Days = this.getLast30Days();
        const data = [];

        last30Days.forEach(dateStr => {
            const entry = entries[dateStr];
            data.push(entry ? entry.productivity : null);
        });

        if (this.charts.productivity) {
            this.charts.productivity.destroy();
        }

        this.charts.productivity = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last30Days.map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
                datasets: [{
                    label: 'Productivity Rating',
                    data: data,
                    borderColor: 'rgb(99, 102, 241)',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgb(99, 102, 241)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        labels: {
                            color: 'rgba(255, 255, 255, 0.8)'
                        }
                    }
                },
                scales: {
                    y: {
                        min: 0,
                        max: 10,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)',
                            maxTicksLimit: 7
                        }
                    }
                }
            }
        });
    }

    getLast7Days() {
        const days = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push(Utils.getDateString(date));
        }
        return days;
    }

    getLast30Days() {
        const days = [];
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push(Utils.getDateString(date));
        }
        return days;
    }

    exportData() {
        const data = this.dm.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `learning-tracker-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        Utils.showToast('Data exported successfully!', 'success');
    }

    importData(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            if (this.dm.importData(event.target.result)) {
                this.renderDashboard();
                this.renderCalendar();
                this.renderTodos('all');
                Utils.showToast('Data imported successfully!', 'success');
            } else {
                Utils.showToast('Failed to import data', 'error');
            }
        };
        reader.readAsText(file);
    }

    applyFilters() {
        const search = document.getElementById('searchInput').value.toLowerCase();
        const mood = document.getElementById('moodFilter').value;
        const minProd = parseInt(document.getElementById('minProductivity').value) || 1;
        const maxProd = parseInt(document.getElementById('maxProductivity').value) || 10;

        const entries = this.dm.getAllEntries();
        const filtered = {};

        Object.entries(entries).forEach(([date, entry]) => {
            const matchesSearch = !search || 
                entry.subject.toLowerCase().includes(search) ||
                entry.topics.toLowerCase().includes(search) ||
                entry.notes.toLowerCase().includes(search);

            const matchesMood = !mood || entry.mood === mood;
            const matchesProductivity = entry.productivity >= minProd && entry.productivity <= maxProd;

            if (matchesSearch && matchesMood && matchesProductivity) {
                filtered[date] = entry;
            }
        });

        // Display filtered results
        console.log('Filtered entries:', filtered);
        Utils.showToast(`Found ${Object.keys(filtered).length} matching entries`, 'success');
    }

    openModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // ========================================
    // TIMER LOGIC
    // ========================================

    setTimerMode(mode) {
        this.currentMode = mode;
        this.timeLeft = this.timerModes[mode];
        this.updateTimerDisplay();
        this.resetTimer();
    }

    toggleTimer() {
        if (this.isRunning) {
            clearInterval(this.timerInterval);
            this.isRunning = false;
            document.getElementById('timerToggleBtn').textContent = 'Start';
            document.getElementById('timerToggleBtn').classList.replace('btn-danger', 'btn-primary');
        } else {
            this.isRunning = true;
            document.getElementById('timerToggleBtn').textContent = 'Pause';
            document.getElementById('timerToggleBtn').classList.replace('btn-primary', 'btn-danger');
            
            this.timerInterval = setInterval(() => {
                this.timeLeft--;
                this.updateTimerDisplay();
                
                if (this.timeLeft <= 0) {
                    this.timerComplete();
                }
            }, 1000);
        }
    }

    resetTimer() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.timeLeft = this.timerModes[this.currentMode];
        document.getElementById('timerToggleBtn').textContent = 'Start';
        document.getElementById('timerToggleBtn').classList.remove('btn-danger');
        document.getElementById('timerToggleBtn').classList.add('btn-primary');
        this.updateTimerDisplay();
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        document.getElementById('timerDisplay').textContent = display;
        
        const total = this.timerModes[this.currentMode];
        const percentage = (this.timeLeft / total) * 100;
        document.getElementById('timerCircle').style.setProperty('--progress', `${percentage}%`);
        
        if (this.isRunning) {
            document.title = `${display} - Focus`;
        } else {
            document.title = 'Daily Learning Tracker';
        }
    }

    timerComplete() {
        this.resetTimer();
        Utils.showToast('Session complete!', 'success');
        
        // If it was a pomodoro, log it to the form
        if (this.currentMode === 'pomodoro') {
            const currentHours = parseFloat(document.getElementById('entryHours').value) || 0;
            // Add 25 mins (approx 0.42 hours or round to 0.5)
            document.getElementById('entryHours').value = (currentHours + 0.5).toFixed(1);
            Utils.showToast('0.5 hours added to new entry!', 'success');
        }
    }
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    new UIController();
});

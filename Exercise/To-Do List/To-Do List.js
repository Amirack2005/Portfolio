/**
 * TaskFlow - Modern To-Do List Application
 * A feature-rich task manager with categories, priorities, due dates, and filtering
 */

(function() {
  'use strict';

  // ========================================
  // State Management
  // ========================================
  const state = {
    tasks: [],
    currentFilter: 'all',
    selectedTasks: new Set(),
    isSelectMode: false,
    theme: 'light',
    nextId: 1
  };

  // Category configuration
  const CATEGORIES = {
    personal: { label: '🏠 Personal', color: 'personal' },
    work: { label: '💼 Work', color: 'work' },
    shopping: { label: '🛒 Shopping', color: 'shopping' },
    health: { label: '🏥 Health', color: 'health' },
    learning: { label: '📚 Learning', color: 'learning' },
    other: { label: '📦 Other', color: 'other' }
  };

  const PRIORITIES = {
    low: { label: '🔵 Low', color: 'low' },
    medium: { label: '🟡 Medium', color: 'medium' },
    high: { label: '🔴 High', color: 'high' }
  };

  // ========================================
  // DOM Elements
  // ========================================
  const elements = {
    // Header
    themeToggle: document.getElementById('themeToggle'),
    currentYear: document.getElementById('currentYear'),

    // Form
    addTaskForm: document.getElementById('addTaskForm'),
    taskInput: document.getElementById('taskInput'),
    categorySelect: document.getElementById('categorySelect'),
    prioritySelect: document.getElementById('prioritySelect'),
    dueDateInput: document.getElementById('dueDateInput'),
    addTaskBtn: document.getElementById('addTaskBtn'),

    // Filters
    filters: document.getElementById('filters'),
    filterBtns: document.querySelectorAll('.filter-btn'),

    // Task List
    taskList: document.getElementById('taskList'),
    emptyState: document.getElementById('emptyState'),

    // Stats
    pendingCount: document.getElementById('pendingCount'),
    completedCount: document.getElementById('completedCount'),
    totalTasks: document.getElementById('totalTasks'),

    // Bulk Actions
    bulkActions: document.getElementById('bulkActions'),
    selectedCount: document.getElementById('selectedCount'),
    markCompleteBtn: document.getElementById('markCompleteBtn'),
    markActiveBtn: document.getElementById('markActiveBtn'),
    deleteSelectedBtn: document.getElementById('deleteSelectedBtn'),

    // Footer Actions
    clearCompletedBtn: document.getElementById('clearCompletedBtn'),
    selectAllBtn: document.getElementById('selectAllBtn')
  };

  // ========================================
  // Utility Functions
  // ========================================
  const utils = {
    // Generate unique ID
    generateId() {
      return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Format date for display
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString + 'T00:00:00');
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    },

    // Check if date is overdue
    isOverdue(dateString) {
      if (!dateString) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dueDate = new Date(dateString + 'T00:00:00');
      return dueDate < today;
    },

    // Format relative time
    formatRelativeTime(dateString) {
      if (!dateString) return '';
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dueDate = new Date(dateString + 'T00:00:00');
      const diffTime = dueDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) return `${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''} overdue`;
      if (diffDays === 0) return 'Due today';
      if (diffDays === 1) return 'Due tomorrow';
      if (diffDays <= 7) return `Due in ${diffDays} days`;
      return this.formatDate(dateString);
    },

    // Debounce function
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },

    // Escape HTML
    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    },

    // Show toast notification
    showToast(message, type = 'info') {
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      toast.setAttribute('role', 'alert');
      toast.setAttribute('aria-live', 'polite');

      const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 20px; height: 20px; flex-shrink: 0;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 20px; height: 20px; flex-shrink: 0;"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 20px; height: 20px; flex-shrink: 0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
      };

      toast.innerHTML = `${icons[type]}<span>${message}</span>`;

      if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
          .toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            background: var(--color-bg-card);
            border: 1px solid var(--color-border-light);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-xl);
            z-index: var(--z-toast);
            animation: slideIn 0.3s ease;
            max-width: 360px;
          }
          .toast-success { border-left: 4px solid var(--color-accent-success); }
          .toast-success svg { color: var(--color-accent-success); }
          .toast-error { border-left: 4px solid var(--color-accent-error); }
          .toast-error svg { color: var(--color-accent-error); }
          .toast-info { border-left: 4px solid var(--color-accent-primary); }
          .toast-info svg { color: var(--color-accent-primary); }
          @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
          @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
        `;
        document.head.appendChild(style);
      }

      document.body.appendChild(toast);

      setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
      }, 4000);
    }
  };

  // ========================================
  // Theme Management
  // ========================================
  const themeManager = {
    init() {
      const savedTheme = localStorage.getItem('taskflow-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      if (savedTheme) {
        state.theme = savedTheme;
      } else if (prefersDark) {
        state.theme = 'dark';
      }

      this.applyTheme(state.theme);
      this.bindEvents();
    },

    applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      state.theme = theme;
      localStorage.setItem('taskflow-theme', theme);
    },

    toggle() {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      this.applyTheme(newTheme);
    },

    bindEvents() {
      elements.themeToggle.addEventListener('click', () => this.toggle());

      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('taskflow-theme')) {
          this.applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  };

  // ========================================
  // Task Storage
  // ========================================
  const storage = {
    init() {
      this.loadTasks();
    },

    loadTasks() {
      try {
        const data = localStorage.getItem('taskflow-tasks');
        if (data) {
          state.tasks = JSON.parse(data);
          // Update nextId to avoid conflicts
          const maxId = Math.max(...state.tasks.map(t => parseInt(t.id) || 0), 0);
          state.nextId = maxId + 1;
        }
      } catch (e) {
        console.error('Failed to load tasks:', e);
        state.tasks = [];
      }
    },

    saveTasks() {
      try {
        localStorage.setItem('taskflow-tasks', JSON.stringify(state.tasks));
      } catch (e) {
        console.error('Failed to save tasks:', e);
        utils.showToast('Failed to save tasks', 'error');
      }
    }
  };

  // ========================================
  // Task Rendering
  // ========================================
  const renderer = {
    render() {
      const filteredTasks = this.getFilteredTasks();
      this.renderTaskList(filteredTasks);
      this.updateStats();
      this.updateEmptyState(filteredTasks.length);
      this.updateBulkActions();
    },

    getFilteredTasks() {
      return state.tasks.filter(task => {
        const isOverdue = task.dueDate && utils.isOverdue(task.dueDate);

        switch (state.currentFilter) {
          case 'active':
            return !task.completed;
          case 'completed':
            return task.completed;
          case 'high':
            return task.priority === 'high' && !task.completed;
          case 'overdue':
            return isOverdue && !task.completed;
          default:
            return true;
        }
      });
    },

    renderTaskList(tasks) {
      elements.taskList.innerHTML = '';

      if (tasks.length === 0) {
        return;
      }

      // Sort: incomplete first, then by priority (high > medium > low), then by due date
      tasks.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;

        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }

        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;

        return 0;
      });

      tasks.forEach(task => {
        const li = this.createTaskElement(task);
        elements.taskList.appendChild(li);
      });
    },

    createTaskElement(task) {
      const li = document.createElement('li');
      const isOverdue = task.dueDate && utils.isOverdue(task.dueDate) && !task.completed;
      const dueDateText = task.dueDate ? utils.formatRelativeTime(task.dueDate) : '';

      li.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority === 'high' ? 'high-priority' : ''} ${isOverdue ? 'overdue' : ''} ${state.selectedTasks.has(task.id) ? 'selected' : ''}`;
      li.dataset.id = task.id;

      li.innerHTML = `
        <input type="checkbox" class="task-select" ${state.selectedTasks.has(task.id) ? 'checked' : ''} aria-label="Select task">
        <div class="task-checkbox" role="button" tabindex="0" aria-label="${task.completed ? 'Mark as active' : 'Mark as complete'}" aria-pressed="${task.completed}"></div>
        <div class="task-content">
          <div class="task-text">${utils.escapeHtml(task.text)}</div>
          <div class="task-meta">
            <span class="task-category" data-category="${task.category}">${CATEGORIES[task.category].label}</span>
            <span class="task-priority" data-priority="${task.priority}">${PRIORITIES[task.priority].label}</span>
            ${task.dueDate ? `<span class="task-due-date"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>${dueDateText}</span>` : ''}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-action-btn delete" aria-label="Delete task">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      `;

      // Add event listeners
      const checkbox = li.querySelector('.task-checkbox');
      const selectCheckbox = li.querySelector('.task-select');
      const deleteBtn = li.querySelector('.task-action-btn.delete');

      checkbox.addEventListener('click', () => this.toggleTaskComplete(task.id));
      checkbox.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleTaskComplete(task.id);
        }
      });

      selectCheckbox.addEventListener('change', (e) => {
        e.stopPropagation();
        this.toggleTaskSelection(task.id, e.target.checked);
      });

      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTask(task.id);
      });

      // Click on task text to toggle completion (optional)
      li.querySelector('.task-text').addEventListener('click', () => {
        this.toggleTaskComplete(task.id);
      });

      return li;
    },

    toggleTaskComplete(taskId) {
      const task = state.tasks.find(t => t.id === taskId);
      if (task) {
        task.completed = !task.completed;
        storage.saveTasks();
        this.render();
        utils.showToast(task.completed ? 'Task completed!' : 'Task marked as active', 'success');
      }
    },

    toggleTaskSelection(taskId, selected) {
      if (selected) {
        state.selectedTasks.add(taskId);
        state.isSelectMode = true;
      } else {
        state.selectedTasks.delete(taskId);
        if (state.selectedTasks.size === 0) {
          state.isSelectMode = false;
        }
      }
      this.updateBulkActions();
      this.render(); // Re-render to update selected state
    },

    deleteTask(taskId) {
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      state.selectedTasks.delete(taskId);
      if (state.selectedTasks.size === 0) {
        state.isSelectMode = false;
      }
      storage.saveTasks();
      this.render();
      utils.showToast('Task deleted', 'success');
    },

    updateStats() {
      const total = state.tasks.length;
      const completed = state.tasks.filter(t => t.completed).length;
      const pending = total - completed;

      elements.pendingCount.textContent = `${pending} pending`;
      elements.completedCount.textContent = `${completed} done`;
      elements.totalTasks.textContent = `${total} task${total !== 1 ? 's' : ''} total`;
    },

    updateEmptyState(visibleCount) {
      const hasTasks = state.tasks.length > 0;
      const hasVisibleTasks = visibleCount > 0;

      elements.emptyState.style.display = hasTasks && !hasVisibleTasks ? 'flex' : 'none';
      elements.taskList.style.display = hasVisibleTasks ? 'block' : 'none';
    },

    updateBulkActions() {
      const count = state.selectedTasks.size;
      elements.selectedCount.textContent = `${count} selected`;
      elements.bulkActions.style.display = count > 0 ? 'flex' : 'none';
      elements.selectAllBtn.textContent = count === state.tasks.filter(t => this.getFilteredTasks().includes(t)).length ? 'Deselect All' : 'Select All';
    }
  };

  // ========================================
  // Task Actions
  // ========================================
  const taskActions = {
    init() {
      this.bindEvents();
    },

    bindEvents() {
      // Add task form
      elements.addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.addTask();
      });

      // Filter buttons
      elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => this.setFilter(btn.dataset.filter));
      });

      // Bulk actions
      elements.markCompleteBtn.addEventListener('click', () => this.bulkMarkComplete());
      elements.markActiveBtn.addEventListener('click', () => this.bulkMarkActive());
      elements.deleteSelectedBtn.addEventListener('click', () => this.bulkDelete());

      // Footer actions
      elements.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
      elements.selectAllBtn.addEventListener('click', () => this.toggleSelectAll());
    },

    addTask() {
      const text = elements.taskInput.value.trim();
      if (!text) {
        utils.showToast('Please enter a task', 'error');
        return;
      }

      const task = {
        id: utils.generateId(),
        text: text,
        completed: false,
        category: elements.categorySelect.value,
        priority: elements.prioritySelect.value,
        dueDate: elements.dueDateInput.value || null,
        createdAt: new Date().toISOString()
      };

      state.tasks.unshift(task);
      storage.saveTasks();

      // Reset form
      elements.addTaskForm.reset();
      elements.prioritySelect.value = 'medium';
      elements.categorySelect.value = 'personal';

      renderer.render();
      utils.showToast('Task added successfully', 'success');
    },

    setFilter(filter) {
      state.currentFilter = filter;

      // Update active filter button
      elements.filterBtns.forEach(btn => {
        const isActive = btn.dataset.filter === filter;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive);
      });

      // Clear selection when changing filter
      state.selectedTasks.clear();
      state.isSelectMode = false;

      renderer.render();
    },

    bulkMarkComplete() {
      state.selectedTasks.forEach(id => {
        const task = state.tasks.find(t => t.id === id);
        if (task) task.completed = true;
      });
      state.selectedTasks.clear();
      state.isSelectMode = false;
      storage.saveTasks();
      renderer.render();
      utils.showToast('Tasks marked as complete', 'success');
    },

    bulkMarkActive() {
      state.selectedTasks.forEach(id => {
        const task = state.tasks.find(t => t.id === id);
        if (task) task.completed = false;
      });
      state.selectedTasks.clear();
      state.isSelectMode = false;
      storage.saveTasks();
      renderer.render();
      utils.showToast('Tasks marked as active', 'success');
    },

    bulkDelete() {
      const count = state.selectedTasks.size;
      state.tasks = state.tasks.filter(t => !state.selectedTasks.has(t.id));
      state.selectedTasks.clear();
      state.isSelectMode = false;
      storage.saveTasks();
      renderer.render();
      utils.showToast(`${count} task${count !== 1 ? 's' : ''} deleted`, 'success');
    },

    clearCompleted() {
      const completedCount = state.tasks.filter(t => t.completed).length;
      if (completedCount === 0) {
        utils.showToast('No completed tasks to clear', 'info');
        return;
      }

      state.tasks = state.tasks.filter(t => !t.completed);
      storage.saveTasks();
      renderer.render();
      utils.showToast(`${completedCount} completed task${completedCount !== 1 ? 's' : ''} cleared`, 'success');
    },

    toggleSelectAll() {
      const filteredTasks = renderer.getFilteredTasks();

      if (state.selectedTasks.size === filteredTasks.length) {
        // Deselect all
        state.selectedTasks.clear();
        state.isSelectMode = false;
      } else {
        // Select all visible
        filteredTasks.forEach(task => state.selectedTasks.add(task.id));
        state.isSelectMode = true;
      }
      renderer.render();
    }
  };

  // ========================================
  // Keyboard Shortcuts
  // ========================================
  const keyboardManager = {
    init() {
      document.addEventListener('keydown', (e) => this.handleKeydown(e));
    },

    handleKeydown(e) {
      // Ignore if typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.isContentEditable) {
        return;
      }

      switch (e.code) {
        case 'KeyN':
          e.preventDefault();
          elements.taskInput.focus();
          break;
        case 'Escape':
          if (state.isSelectMode) {
            state.selectedTasks.clear();
            state.isSelectMode = false;
            renderer.render();
          }
          break;
        case 'Delete':
        case 'Backspace':
          if (state.isSelectMode && state.selectedTasks.size > 0) {
            taskActions.bulkDelete();
          }
          break;
        case 'KeyA':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            taskActions.toggleSelectAll();
          }
          break;
      }
    }
  };

  // ========================================
  // Footer
  // ========================================
  const footerManager = {
    init() {
      if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
      }
    }
  };

  // ========================================
  // Accessibility
  // ========================================
  const a11y = {
    init() {
      this.announcePageLoad();
      this.handleFocusManagement();
    },

    announcePageLoad() {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'visually-hidden';
      announcement.textContent = 'TaskFlow loaded. Press N to add a new task.';
      document.body.appendChild(announcement);

      setTimeout(() => announcement.remove(), 3000);
    },

    handleFocusManagement() {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          document.body.classList.add('keyboard-nav');
        }
      });

      document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-nav');
      });
    }
  };

  // ========================================
  // Error Boundary
  // ========================================
  const errorBoundary = {
    init() {
      window.addEventListener('error', (event) => {
        console.error('[TaskFlow] Uncaught error:', event.error);
      });

      window.addEventListener('unhandledrejection', (event) => {
        console.error('[TaskFlow] Unhandled promise rejection:', event.reason);
        event.preventDefault();
      });
    }
  };

  // ========================================
  // Main Application
  // ========================================
  const app = {
    init() {
      console.log('[TaskFlow] Initializing...');

      themeManager.init();
      storage.init();
      taskActions.init();
      keyboardManager.init();
      footerManager.init();
      a11y.init();
      errorBoundary.init();

      // Initial render
      renderer.render();

      console.log('[TaskFlow] Initialized successfully');
    }
  };

  // ========================================
  // Start Application
  // ========================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
  } else {
    app.init();
  }

  // Expose for debugging (development only)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.TaskFlow = {
      state,
      elements,
      renderer,
      taskActions,
      themeManager,
      storage
    };
  }
})();
/**
 * Aura Tab - Daily Tasks & Habit Tracker 2.0
 * Includes Task Priorities (High, Medium, Low), Today filtering, and Daily Habit Streaks.
 * Strict compliance with Rules: Crisp SVGs only (zero emojis), little rounded corners.
 */

class TodoManager {
  constructor() {
    this.todos = [];
    this.habits = [];
    this.activeSection = 'tasks'; // 'tasks' or 'habits'
    this.filter = 'all'; // 'all', 'today', 'active', 'completed'

    this.badgeEl = document.getElementById('todo-badge');
    this.listEl = document.getElementById('todo-list');
    this.inputEl = document.getElementById('todo-input');
    this.currentPriority = 'medium';
    this.prioDropdown = null;
    this.filterBtns = document.querySelectorAll('.todo-filter-btn');
    this.clearCompletedBtn = document.getElementById('todo-clear-completed');
    this.emptyStateEl = document.getElementById('todo-empty');
  }

  async init() {
    const data = await window.StorageService.get(['todos', 'habits', 'habits_last_date']);
    this.todos = data.todos || [
      { id: '1', text: 'Plan top 3 daily priorities', done: false, priority: 'high', isToday: true },
      { id: '2', text: 'Drink a glass of water', done: true, priority: 'low', isToday: true },
      { id: '3', text: 'Deep work focus block (50 min)', done: false, priority: 'high', isToday: true }
    ];

    // Initialize habits
    const todayStr = new Date().toISOString().slice(0, 10);
    const lastDate = data.habits_last_date || '';

    if (Array.isArray(data.habits)) {
      this.habits = data.habits;
      // Reset completedToday if it's a new day
      if (lastDate !== todayStr) {
        this.habits.forEach(h => {
          if (!h.completedToday) {
            // Missed yesterday, reset streak
            h.streak = 0;
          }
          h.completedToday = false;
        });
        await window.StorageService.set({ habits: this.habits, habits_last_date: todayStr });
      }
    } else {
      this.habits = [
        { id: 'h1', title: 'Deep Work (1 hour)', completedToday: false, streak: 3 },
        { id: 'h2', title: 'Hydrate (2L water)', completedToday: true, streak: 5 },
        { id: 'h3', title: 'Read 20 pages', completedToday: false, streak: 2 }
      ];
      await window.StorageService.set({ habits: this.habits, habits_last_date: todayStr });
    }

    this.bindEvents();
    this.render();
  }

  bindEvents() {
    // Custom Priority Dropdown (Rule 3)
    const prioContainer = document.getElementById('dropdown-todo-priority');
    if (window.CustomDropdown && prioContainer) {
      this.prioDropdown = new window.CustomDropdown({
        container: prioContainer,
        value: 'medium',
        items: [
          { value: 'medium', label: 'Med' },
          { value: 'high', label: 'High' },
          { value: 'low', label: 'Low' }
        ],
        onChange: (val) => {
          this.currentPriority = val;
        }
      });
    }

    if (this.inputEl) {
      this.inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && this.inputEl.value.trim()) {
          const priority = this.currentPriority || 'medium';
          if (this.activeSection === 'tasks') {
            this.addTodo(this.inputEl.value.trim(), priority);
          } else {
            this.addHabit(this.inputEl.value.trim());
          }
          this.inputEl.value = '';
        }
      });
    }

    if (this.clearCompletedBtn) {
      this.clearCompletedBtn.addEventListener('click', () => {
        this.clearCompleted();
      });
    }

    this.filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.filter = btn.dataset.filter;
        this.render();
      });
    });

    // Sub-tab toggling between Tasks and Habits
    const taskTabBtn = document.getElementById('tab-btn-tasks');
    const habitTabBtn = document.getElementById('tab-btn-habits');
    if (taskTabBtn && habitTabBtn) {
      taskTabBtn.onclick = () => {
        this.activeSection = 'tasks';
        taskTabBtn.classList.add('active');
        habitTabBtn.classList.remove('active');
        if (this.inputEl) this.inputEl.placeholder = 'Add a new task... (press Enter)';
        document.querySelector('.todo-filters')?.style.setProperty('display', 'flex');
        this.render();
      };
      habitTabBtn.onclick = () => {
        this.activeSection = 'habits';
        habitTabBtn.classList.add('active');
        taskTabBtn.classList.remove('active');
        if (this.inputEl) this.inputEl.placeholder = 'Add a new daily habit... (press Enter)';
        document.querySelector('.todo-filters')?.style.setProperty('display', 'none');
        this.render();
      };
    }
  }

  updateBadge() {
    const activeCount = this.todos.filter(t => !t.done).length;
    if (this.badgeEl) {
      if (activeCount > 0) {
        this.badgeEl.textContent = activeCount;
        this.badgeEl.style.display = 'inline-flex';
      } else {
        this.badgeEl.style.display = 'none';
      }
    }
  }

  render() {
    if (!this.listEl) return;
    this.listEl.innerHTML = '';

    if (this.activeSection === 'habits') {
      this.renderHabits();
      return;
    }

    const filtered = this.todos.filter(t => {
      if (this.filter === 'today') return t.isToday && !t.done;
      if (this.filter === 'active') return !t.done;
      if (this.filter === 'completed') return t.done;
      return true;
    });

    if (filtered.length === 0) {
      if (this.emptyStateEl) {
        this.emptyStateEl.style.display = 'block';
        this.emptyStateEl.textContent = this.filter === 'completed'
          ? 'No completed tasks yet.'
          : 'All done! Enjoy the clarity.';
      }
    } else {
      if (this.emptyStateEl) this.emptyStateEl.style.display = 'none';

      filtered.forEach(todo => {
        const item = document.createElement('div');
        const prio = todo.priority || 'medium';
        item.className = `todo-item ${todo.done ? 'is-done' : ''} prio-${prio}`;

        let prioBadge = '';
        if (prio === 'high') {
          prioBadge = `<span class="todo-prio-tag prio-high" title="High Priority">High</span>`;
        } else if (prio === 'low') {
          prioBadge = `<span class="todo-prio-tag prio-low" title="Low Priority">Low</span>`;
        }

        item.innerHTML = `
          <label class="todo-checkbox-wrapper">
            <input type="checkbox" ${todo.done ? 'checked' : ''} data-id="${todo.id}" />
            <span class="custom-checkbox">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
          </label>
          <div class="todo-content-col">
            <span class="todo-text">${this.escapeHtml(todo.text)}</span>
            <div class="todo-meta-row">
              ${prioBadge}
              ${todo.isToday ? `<span class="todo-today-tag">Today</span>` : ''}
            </div>
          </div>
          <div class="todo-item-actions">
            <button class="todo-toggle-today-btn ${todo.isToday ? 'active' : ''}" title="${todo.isToday ? 'Remove from Today' : 'Mark for Today'}" data-id="${todo.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              </svg>
            </button>
            <button class="todo-del-btn" title="Delete" data-id="${todo.id}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        `;

        const check = item.querySelector('input');
        check.addEventListener('change', () => {
          this.toggleTodo(todo.id);
        });

        const todayBtn = item.querySelector('.todo-toggle-today-btn');
        todayBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleToday(todo.id);
        });

        const del = item.querySelector('.todo-del-btn');
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          this.deleteTodo(todo.id);
        });

        this.listEl.appendChild(item);
      });
    }

    const hasCompleted = this.todos.some(t => t.done);
    if (this.clearCompletedBtn) {
      this.clearCompletedBtn.style.display = hasCompleted ? 'inline-block' : 'none';
    }

    this.updateBadge();
  }

  renderHabits() {
    if (!this.listEl) return;

    if (this.habits.length === 0) {
      if (this.emptyStateEl) {
        this.emptyStateEl.style.display = 'block';
        this.emptyStateEl.textContent = 'No habits tracked yet. Add one above!';
      }
      return;
    }

    if (this.emptyStateEl) this.emptyStateEl.style.display = 'none';

    this.habits.forEach(habit => {
      const item = document.createElement('div');
      item.className = `todo-item habit-item ${habit.completedToday ? 'is-done' : ''}`;

      item.innerHTML = `
        <label class="todo-checkbox-wrapper">
          <input type="checkbox" ${habit.completedToday ? 'checked' : ''} data-id="${habit.id}" />
          <span class="custom-checkbox">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
        </label>
        <div class="todo-content-col">
          <span class="todo-text">${this.escapeHtml(habit.title)}</span>
          <div class="todo-meta-row">
            <span class="habit-streak-badge" title="${habit.streak} day streak">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              <span>${habit.streak}d streak</span>
            </span>
          </div>
        </div>
        <button class="todo-del-btn" title="Delete Habit" data-id="${habit.id}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      const check = item.querySelector('input');
      check.addEventListener('change', () => {
        this.toggleHabit(habit.id);
      });

      const del = item.querySelector('.todo-del-btn');
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteHabit(habit.id);
      });

      this.listEl.appendChild(item);
    });

    if (this.clearCompletedBtn) {
      this.clearCompletedBtn.style.display = 'none';
    }
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  async addTodo(text, priority = 'medium') {
    this.todos.unshift({
      id: Date.now().toString(),
      text: text,
      done: false,
      priority: priority,
      isToday: true
    });
    await this.save();
    this.render();
  }

  async toggleTodo(id) {
    const t = this.todos.find(item => item.id === id);
    if (t) {
      t.done = !t.done;
      await this.save();
      this.render();
    }
  }

  async toggleToday(id) {
    const t = this.todos.find(item => item.id === id);
    if (t) {
      t.isToday = !t.isToday;
      await this.save();
      this.render();
    }
  }

  async deleteTodo(id) {
    this.todos = this.todos.filter(item => item.id !== id);
    await this.save();
    this.render();
  }

  async clearCompleted() {
    this.todos = this.todos.filter(item => !item.done);
    await this.save();
    this.render();
  }

  async addHabit(title) {
    this.habits.push({
      id: 'h_' + Date.now(),
      title: title,
      completedToday: false,
      streak: 0
    });
    await window.StorageService.set({ habits: this.habits });
    this.render();
  }

  async toggleHabit(id) {
    const h = this.habits.find(item => item.id === id);
    if (h) {
      h.completedToday = !h.completedToday;
      if (h.completedToday) {
        h.streak += 1;
      } else {
        h.streak = Math.max(0, h.streak - 1);
      }
      const todayStr = new Date().toISOString().slice(0, 10);
      await window.StorageService.set({ habits: this.habits, habits_last_date: todayStr });
      this.render();
    }
  }

  async deleteHabit(id) {
    this.habits = this.habits.filter(item => item.id !== id);
    await window.StorageService.set({ habits: this.habits });
    this.render();
  }

  async save() {
    await window.StorageService.set({ todos: this.todos });
  }
}

window.TodoManager = new TodoManager();

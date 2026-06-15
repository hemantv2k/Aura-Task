/* ==========================================
   AURA TASK — PREMIUM GLASSMORPHIC PLANNER JS
   ========================================== */

// 1. SOUND EFFECTS MANAGER (Web Audio API Synthesizer)
class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('aura_sound_enabled') !== 'false';
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('aura_sound_enabled', this.enabled);
    return this.enabled;
  }

  playClick() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(450, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.05);
    
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    
    osc.start(t);
    osc.stop(t + 0.05);
  }

  playComplete() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // Smooth double-chime arpeggio
    osc.frequency.setValueAtTime(523.25, t); // C5
    osc.frequency.setValueAtTime(783.99, t + 0.08); // G5
    
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    
    osc.start(t);
    osc.stop(t + 0.35);
  }

  playDelete() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.16);
    
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    
    osc.start(t);
    osc.stop(t + 0.17);
  }
}

// 2. CANVAS CONFETTI PARTICLE SYSTEM
class Confetti {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.colors = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
    this.animationFrame = null;
    
    window.addEventListener('resize', () => this.resizeCanvas());
    this.resizeCanvas();
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  fire() {
    this.resizeCanvas();
    this.particles = [];
    const count = 120;
    
    // Launch particles from left and right bottom corners inwards
    for (let i = 0; i < count; i++) {
      const isLeft = Math.random() > 0.5;
      this.particles.push({
        x: isLeft ? 10 : window.innerWidth - 10,
        y: window.innerHeight - 30,
        vx: isLeft ? Math.random() * 12 + 5 : -Math.random() * 12 - 5,
        vy: -Math.random() * 15 - 12,
        size: Math.random() * 8 + 5,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
        shape: Math.random() > 0.4 ? 'rect' : 'circle'
      });
    }
    
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.loop();
  }

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    let hasVisibleParticles = false;
    
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32; // Gravity
      p.vx *= 0.985; // Drag
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.007;
      
      if (p.opacity < 0) p.opacity = 0;
      
      if (p.opacity > 0 && p.y < window.innerHeight) {
        hasVisibleParticles = true;
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotation * Math.PI / 180);
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = p.opacity;
        
        if (p.shape === 'circle') {
          this.ctx.beginPath();
          this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        
        this.ctx.restore();
      }
    });
    
    if (hasVisibleParticles) {
      this.animationFrame = requestAnimationFrame(() => this.loop());
    } else {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

// 3. APPLICATION STATE
const state = {
  tasks: JSON.parse(localStorage.getItem('aura_tasks')) || [
    {
      id: 'task-1',
      title: 'Welcome to AuraTask! 🚀',
      description: 'Double-click to edit, drag to reorder, or click the tag to filter tasks.',
      priority: 'high',
      tag: 'Work',
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      completed: false,
      pinned: true,
      subtasks: [
        { id: 'sub-1', text: 'Create a new task using the form above', completed: false },
        { id: 'sub-2', text: 'Set tag, priority and a due date', completed: false }
      ],
      dateCreated: new Date().toISOString()
    },
    {
      id: 'task-2',
      title: 'Explore Glassmorphic Themes',
      description: 'Check out the floating blurred orb backgrounds and hover over cards.',
      priority: 'medium',
      tag: 'Design',
      dueDate: '',
      completed: true,
      pinned: false,
      subtasks: [],
      dateCreated: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  filter: 'all',          // 'all', 'active', 'completed'
  searchQuery: '',
  sortBy: 'dateCreated-desc',
  activeTagFilter: null,
  formExpanded: false,
  sound: new SoundManager(),
  confetti: new Confetti('confetti-canvas'),
  draggedTaskId: null,
  editingTaskId: null
};

// Save to LocalStorage
function saveState() {
  localStorage.setItem('aura_tasks', JSON.stringify(state.tasks));
}

// 4. DATE UTILITIES
function formatDueDate(dueDateStr, isCompleted) {
  if (!dueDateStr) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);
  
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  const formatted = due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  
  if (isCompleted) {
    return { text: formatted, class: '' };
  }
  
  if (diffDays < 0) {
    return { text: `Overdue (${Math.abs(diffDays)}d ago)`, class: 'meta-badge-overdue' };
  } else if (diffDays === 0) {
    return { text: 'Due Today', class: 'meta-badge-due-today' };
  } else if (diffDays === 1) {
    return { text: 'Due Tomorrow', class: '' };
  } else if (diffDays <= 4) {
    return { text: `${diffDays} days left`, class: '' };
  } else {
    return { text: formatted, class: '' };
  }
}

// 5. RENDER LOOPS AND DOM BUILDERS
function getPriorityValue(prio) {
  switch(prio) {
    case 'low': return 1;
    case 'medium': return 2;
    case 'high': return 3;
    default: return 0;
  }
}

function renderStats() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  // Update texts
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('progress-text').textContent = `${percentage}%`;
  
  // Update circular Progress Bar
  const circle = document.getElementById('progress-circle');
  const radius = circle.r.baseVal.value;
  const circumference = radius * 2 * Math.PI;
  
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (percentage / 100) * circumference;
  circle.style.strokeDashoffset = offset;
}

function renderTagFilters() {
  const bar = document.getElementById('tags-filter-bar');
  const list = document.getElementById('active-tags-list');
  
  if (!state.activeTagFilter) {
    bar.classList.add('hide');
    return;
  }
  
  bar.classList.remove('hide');
  list.innerHTML = `
    <span class="meta-badge meta-badge-tag" id="clear-active-tag">
      ${state.activeTagFilter}
      <i data-lucide="x"></i>
    </span>
  `;
  
  document.getElementById('clear-active-tag').addEventListener('click', () => {
    state.sound.playClick();
    state.activeTagFilter = null;
    render();
  });
  
  lucide.createIcons();
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item glass-card ${task.completed ? 'completed' : ''}`;
  li.setAttribute('draggable', 'true');
  li.setAttribute('data-id', task.id);
  
  // Set priority color variable
  let priorityColor = 'var(--color-text-dimmed)';
  if (task.priority === 'low') priorityColor = 'var(--color-priority-low)';
  else if (task.priority === 'medium') priorityColor = 'var(--color-priority-medium)';
  else if (task.priority === 'high') priorityColor = 'var(--color-priority-high)';
  
  li.style.setProperty('--priority-color', priorityColor);
  
  // Double click to edit
  li.addEventListener('dblclick', (e) => {
    // Avoid double clicking elements inside card triggers edit mode
    if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'I' && !e.target.closest('.subtasks-wrapper')) {
      enterEditMode(task.id);
    }
  });

  // DRAG AND DROP HANDLERS
  li.addEventListener('dragstart', (e) => {
    state.draggedTaskId = task.id;
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  
  li.addEventListener('dragend', () => {
    li.classList.remove('dragging');
    state.draggedTaskId = null;
    // Remove drag-over styling on all items
    document.querySelectorAll('.task-item').forEach(item => item.classList.remove('drag-over'));
  });
  
  li.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (state.draggedTaskId && state.draggedTaskId !== task.id) {
      li.classList.add('drag-over');
    }
  });
  
  li.addEventListener('dragleave', () => {
    li.classList.remove('drag-over');
  });
  
  li.addEventListener('drop', (e) => {
    e.preventDefault();
    li.classList.remove('drag-over');
    if (state.draggedTaskId && state.draggedTaskId !== task.id) {
      const draggedIndex = state.tasks.findIndex(t => t.id === state.draggedTaskId);
      const targetIndex = state.tasks.findIndex(t => t.id === task.id);
      
      // Swap tasks positions
      const [draggedTask] = state.tasks.splice(draggedIndex, 1);
      state.tasks.splice(targetIndex, 0, draggedTask);
      
      saveState();
      state.sound.playClick();
      render();
    }
  });

  // EDIT MODE INLINE FORM
  if (state.editingTaskId === task.id) {
    li.innerHTML = `
      <form class="edit-form-card" id="edit-form-${task.id}">
        <input type="text" class="edit-input-title" id="edit-title-${task.id}" value="${task.title.replace(/"/g, '&quot;')}" required autocomplete="off">
        
        <div class="edit-row-details">
          <select id="edit-priority-${task.id}">
            <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low</option>
            <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium</option>
            <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High</option>
          </select>
          
          <input type="text" id="edit-tag-${task.id}" placeholder="Tag" value="${task.tag || ''}" style="width:90px;" autocomplete="off">
          
          <input type="date" id="edit-due-${task.id}" value="${task.dueDate || ''}">
        </div>
        
        <div class="edit-actions">
          <button type="button" class="btn-small btn-cancel" onclick="cancelEditMode()">Cancel</button>
          <button type="submit" class="btn-small btn-save">Save</button>
        </div>
      </form>
    `;
    
    // Attach submit listener
    setTimeout(() => {
      document.getElementById(`edit-form-${task.id}`).addEventListener('submit', (e) => {
        e.preventDefault();
        saveEditMode(task.id);
      });
      // Focus on input
      document.getElementById(`edit-title-${task.id}`).focus();
    }, 0);
    
    return li;
  }

  // STANDARD CARD RENDER
  // Badges setup
  let badgesHTML = '';
  
  // Pin icon
  let pinIconHTML = task.pinned ? `<i data-lucide="pin" class="pin-badge"></i>` : '';
  
  // Priority Badge
  badgesHTML += `<span class="meta-badge meta-badge-priority-${task.priority}"><i data-lucide="flag"></i>${task.priority}</span>`;
  
  // Tag Badge
  if (task.tag) {
    badgesHTML += `<span class="meta-badge meta-badge-tag" data-tag="${task.tag.replace(/"/g, '&quot;')}"><i data-lucide="tag"></i>${task.tag}</span>`;
  }
  
  // Due date Badge
  const dueDetails = formatDueDate(task.dueDate, task.completed);
  if (dueDetails) {
    badgesHTML += `<span class="meta-badge ${dueDetails.class}"><i data-lucide="calendar"></i>${dueDetails.text}</span>`;
  }

  // Subtask Stats
  const totalSub = task.subtasks.length;
  const completedSub = task.subtasks.filter(s => s.completed).length;
  if (totalSub > 0) {
    badgesHTML += `<span class="meta-badge"><i data-lucide="list-checks"></i>${completedSub}/${totalSub}</span>`;
  }

  // Subtasks Drawer markup
  let subtasksHTML = '';
  if (totalSub > 0 || state.editingTaskId === null) { // Render container if subtasks exist
    const isCollapsed = localStorage.getItem(`aura_collapse_${task.id}`) === 'true';
    
    let subtaskListItems = '';
    task.subtasks.forEach(sub => {
      subtaskListItems += `
        <li class="subtask-item ${sub.completed ? 'completed' : ''}" data-sub-id="${sub.id}">
          <div class="subtask-checkbox" data-action="toggle-subtask"></div>
          <span class="subtask-text">${sub.text}</span>
          <button class="subtask-delete-btn" data-action="delete-subtask" aria-label="Delete subtask">
            <i data-lucide="x"></i>
          </button>
        </li>
      `;
    });

    const drawerClass = isCollapsed ? 'subtasks-wrapper collapsed' : 'subtasks-wrapper';
    subtasksHTML = `
      <div class="${drawerClass}" id="subtask-drawer-${task.id}">
        <div class="subtasks-header" data-action="toggle-drawer">
          <div class="subtasks-header-left">
            <i data-lucide="git-merge" style="transform: rotate(90deg)"></i>
            <span>Subtasks checklist (${completedSub}/${totalSub})</span>
          </div>
          <i data-lucide="chevron-down" class="subtasks-toggle-icon"></i>
        </div>
        
        <div class="subtasks-list-container">
          <ul class="subtasks-list">
            ${subtaskListItems}
          </ul>
          
          <div class="subtask-input-row">
            <input type="text" class="subtask-input" id="subtask-input-${task.id}" placeholder="Add a subtask..." autocomplete="off">
            <button class="btn-subtask-add" data-action="add-subtask">Add</button>
          </div>
        </div>
      </div>
    `;
  }

  // Card inner HTML
  li.innerHTML = `
    <div class="task-item-main">
      <label class="custom-checkbox-container" aria-label="Mark task complete">
        <input type="checkbox" ${task.completed ? 'checked' : ''} data-action="toggle-complete">
        <span class="checkbox-mark"></span>
      </label>
      
      <div class="task-item-content">
        <div class="task-title-wrapper">
          ${pinIconHTML}
          <span class="task-title">${task.title}</span>
        </div>
        ${task.description ? `<p class="task-desc">${task.description}</p>` : ''}
        
        <div class="task-item-meta">
          ${badgesHTML}
        </div>
      </div>

      <div class="task-actions">
        <button class="task-action-btn task-action-btn-pinned ${task.pinned ? 'pinned' : ''}" data-action="toggle-pin" title="${task.pinned ? 'Unpin Task' : 'Pin Task'}">
          <i data-lucide="pin"></i>
        </button>
        <button class="task-action-btn" data-action="edit" title="Edit Task">
          <i data-lucide="pencil"></i>
        </button>
        <button class="task-action-btn task-action-btn-delete" data-action="delete" title="Delete Task">
          <i data-lucide="trash"></i>
        </button>
      </div>
    </div>
    
    ${subtasksHTML}
  `;

  // Attach Event delegation on buttons inside the card
  li.addEventListener('click', (e) => {
    const actionElement = e.target.closest('[data-action]');
    if (!actionElement) return;
    
    const action = actionElement.getAttribute('data-action');
    e.stopPropagation(); // Prevent dblclick

    if (action === 'toggle-complete') {
      const isChecked = e.target.checked;
      toggleTaskComplete(task.id, isChecked);
    } 
    else if (action === 'toggle-pin') {
      state.sound.playClick();
      toggleTaskPin(task.id);
    } 
    else if (action === 'edit') {
      state.sound.playClick();
      enterEditMode(task.id);
    } 
    else if (action === 'delete') {
      // Animation first then state change
      state.sound.playDelete();
      li.style.animation = 'taskExit 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
      setTimeout(() => {
        deleteTask(task.id);
      }, 300);
    } 
    else if (action === 'toggle-drawer') {
      state.sound.playClick();
      toggleSubtaskDrawer(task.id);
    } 
    else if (action === 'toggle-subtask') {
      const subItem = e.target.closest('.subtask-item');
      const subId = subItem.getAttribute('data-sub-id');
      toggleSubtaskComplete(task.id, subId);
    } 
    else if (action === 'delete-subtask') {
      state.sound.playDelete();
      const subItem = e.target.closest('.subtask-item');
      const subId = subItem.getAttribute('data-sub-id');
      deleteSubtask(task.id, subId);
    } 
    else if (action === 'add-subtask') {
      addSubtaskFromInput(task.id);
    }
  });

  // Handle enter key on subtask inputs
  const subtaskInp = li.querySelector(`.subtask-input`);
  if (subtaskInp) {
    subtaskInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addSubtaskFromInput(task.id);
      }
    });
  }

  // Handle tag badges click to filter
  const tagsBadges = li.querySelectorAll('.meta-badge-tag');
  tagsBadges.forEach(badge => {
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      state.sound.playClick();
      state.activeTagFilter = badge.getAttribute('data-tag');
      render();
    });
  });

  return li;
}

function render() {
  const container = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  
  // Filter state
  let filtered = [...state.tasks];
  
  // 1. Text Search Filter
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(t => 
      t.title.toLowerCase().includes(q) || 
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.tag && t.tag.toLowerCase().includes(q))
    );
  }
  
  // 2. Tab Filter (Active vs Completed)
  if (state.filter === 'active') {
    filtered = filtered.filter(t => !t.completed);
  } else if (state.filter === 'completed') {
    filtered = filtered.filter(t => t.completed);
  }
  
  // 3. Active Tag Filter
  if (state.activeTagFilter) {
    filtered = filtered.filter(t => t.tag === state.activeTagFilter);
  }
  
  // 4. Sorting
  filtered.sort((a, b) => {
    // Pinned tasks ALWAYS float to the top
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    
    // Sub-sorting after pins
    const [field, direction] = state.sortBy.split('-');
    
    if (field === 'dateCreated') {
      const aTime = new Date(a.dateCreated).getTime();
      const bTime = new Date(b.dateCreated).getTime();
      return direction === 'asc' ? aTime - bTime : bTime - aTime;
    }
    
    if (field === 'due') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime; // nearest due date first
    }
    
    if (field === 'priority') {
      const aVal = getPriorityValue(a.priority);
      const bVal = getPriorityValue(b.priority);
      return direction === 'desc' ? bVal - aVal : aVal - bVal;
    }
    
    return 0;
  });

  // Clear list
  container.innerHTML = '';
  
  // Handle empty state display
  if (filtered.length === 0) {
    emptyState.classList.remove('hide');
    
    if (state.searchQuery.trim() !== '') {
      document.getElementById('empty-state-message').textContent = `No matches for "${state.searchQuery}". Try editing your search query.`;
    } else if (state.activeTagFilter) {
      document.getElementById('empty-state-message').textContent = `No tasks tagged with "${state.activeTagFilter}" fit the current status tab.`;
    } else {
      document.getElementById('empty-state-message').textContent = 'Your planner is clear! Click "Add Task" to make a new one.';
    }
  } else {
    emptyState.classList.add('hide');
    // Populate
    filtered.forEach(task => {
      container.appendChild(createTaskElement(task));
    });
  }
  
  renderStats();
  renderTagFilters();
  lucide.createIcons();
}

// 6. ACTION CONTROLLERS (STATE MUTATIONS)
function toggleTaskComplete(id, completed) {
  const index = state.tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    const wasCompleted = state.tasks[index].completed;
    state.tasks[index].completed = completed;
    
    if (completed) {
      state.sound.playComplete();
      
      // Check if this was the last active task to complete in list
      const hasUnfinishedTasks = state.tasks.some(t => !t.completed);
      if (!hasUnfinishedTasks && !wasCompleted) {
        state.confetti.fire();
      }
    } else {
      state.sound.playClick();
    }
    
    saveState();
    render();
  }
}

function toggleTaskPin(id) {
  const index = state.tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    state.tasks[index].pinned = !state.tasks[index].pinned;
    saveState();
    render();
  }
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  // Clear collapse state
  localStorage.removeItem(`aura_collapse_${id}`);
  saveState();
  render();
}

function enterEditMode(id) {
  state.editingTaskId = id;
  render();
}

function cancelEditMode() {
  state.editingTaskId = null;
  render();
}

function saveEditMode(id) {
  const title = document.getElementById(`edit-title-${id}`).value.trim();
  const priority = document.getElementById(`edit-priority-${id}`).value;
  const tag = document.getElementById(`edit-tag-${id}`).value.trim();
  const due = document.getElementById(`edit-due-${id}`).value;
  
  const index = state.tasks.findIndex(t => t.id === id);
  if (index !== -1 && title !== '') {
    state.tasks[index].title = title;
    state.tasks[index].priority = priority;
    state.tasks[index].tag = tag || '';
    state.tasks[index].dueDate = due || '';
    
    state.editingTaskId = null;
    state.sound.playClick();
    saveState();
    render();
  }
}

function toggleSubtaskDrawer(id) {
  const key = `aura_collapse_${id}`;
  const isCollapsed = localStorage.getItem(key) === 'true';
  localStorage.setItem(key, !isCollapsed);
  
  const drawer = document.getElementById(`subtask-drawer-${id}`);
  if (drawer) {
    if (isCollapsed) {
      drawer.classList.remove('collapsed');
    } else {
      drawer.classList.add('collapsed');
    }
  }
}

function toggleSubtaskComplete(taskId, subId) {
  const tIndex = state.tasks.findIndex(t => t.id === taskId);
  if (tIndex !== -1) {
    const sIndex = state.tasks[tIndex].subtasks.findIndex(s => s.id === subId);
    if (sIndex !== -1) {
      const item = state.tasks[tIndex].subtasks[sIndex];
      item.completed = !item.completed;
      
      if (item.completed) state.sound.playComplete();
      else state.sound.playClick();
      
      saveState();
      render();
    }
  }
}

function deleteSubtask(taskId, subId) {
  const tIndex = state.tasks.findIndex(t => t.id === taskId);
  if (tIndex !== -1) {
    state.tasks[tIndex].subtasks = state.tasks[tIndex].subtasks.filter(s => s.id !== subId);
    saveState();
    render();
  }
}

function addSubtaskFromInput(taskId) {
  const input = document.getElementById(`subtask-input-${taskId}`);
  const text = input.value.trim();
  
  if (text !== '') {
    const tIndex = state.tasks.findIndex(t => t.id === taskId);
    if (tIndex !== -1) {
      state.tasks[tIndex].subtasks.push({
        id: `sub-${Date.now()}`,
        text: text,
        completed: false
      });
      input.value = '';
      state.sound.playClick();
      saveState();
      render();
      
      // Auto open drawer if it was collapsed
      localStorage.setItem(`aura_collapse_${taskId}`, 'false');
      const drawer = document.getElementById(`subtask-drawer-${taskId}`);
      if (drawer) drawer.classList.remove('collapsed');
    }
  }
}

// 7. EVENT LISTENERS SETUP
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Sound button UI
  const soundBtn = document.getElementById('toggle-sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  
  function updateSoundIcon(enabled) {
    if (enabled) {
      soundIcon.setAttribute('data-lucide', 'volume-2');
    } else {
      soundIcon.setAttribute('data-lucide', 'volume-x');
    }
    lucide.createIcons();
  }
  
  updateSoundIcon(state.sound.enabled);
  
  soundBtn.addEventListener('click', () => {
    const isEnabled = state.sound.toggle();
    updateSoundIcon(isEnabled);
    state.sound.playClick();
  });

  // Form Collapse/Expand Toggle
  const detailsRow = document.getElementById('form-details');
  const toggleBtn = document.getElementById('form-toggle-btn');
  
  toggleBtn.addEventListener('click', () => {
    state.sound.playClick();
    state.formExpanded = !state.formExpanded;
    if (state.formExpanded) {
      detailsRow.classList.add('show');
      toggleBtn.querySelector('.toggle-text').textContent = 'Hide options';
    } else {
      detailsRow.classList.remove('show');
      toggleBtn.querySelector('.toggle-text').textContent = 'Show options';
    }
  });

  // Form submission
  const taskForm = document.getElementById('task-form');
  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('task-title-input').value.trim();
    const description = document.getElementById('task-desc-input').value.trim();
    const priority = document.getElementById('task-priority-input').value;
    const tag = document.getElementById('task-tag-input').value.trim();
    const due = document.getElementById('task-due-input').value;
    
    if (title === '') return;
    
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      description,
      priority,
      tag: tag || '',
      dueDate: due || '',
      completed: false,
      pinned: false,
      subtasks: [],
      dateCreated: new Date().toISOString()
    };
    
    state.tasks.push(newTask);
    saveState();
    state.sound.playClick();
    
    // Reset inputs
    document.getElementById('task-title-input').value = '';
    document.getElementById('task-desc-input').value = '';
    document.getElementById('task-priority-input').value = 'medium';
    document.getElementById('task-tag-input').value = '';
    document.getElementById('task-due-input').value = '';
    
    // Collapse options
    if (state.formExpanded) {
      toggleBtn.click();
    }
    
    render();
  });

  // Search filter
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    if (state.searchQuery.trim() !== '') {
      clearSearchBtn.classList.remove('hide');
    } else {
      clearSearchBtn.classList.add('hide');
    }
    render();
  });
  
  clearSearchBtn.addEventListener('click', () => {
    state.sound.playClick();
    searchInput.value = '';
    state.searchQuery = '';
    clearSearchBtn.classList.add('hide');
    render();
  });

  // Status Tab filters
  const filterTabs = document.querySelectorAll('.filter-tab');
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      state.sound.playClick();
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.filter = tab.getAttribute('data-filter');
      render();
    });
  });

  // Sort selectors
  const sortSelect = document.getElementById('sort-select');
  sortSelect.addEventListener('change', (e) => {
    state.sound.playClick();
    state.sortBy = e.target.value;
    render();
  });

  // Clear completed tasks
  const clearBtn = document.getElementById('clear-completed-btn');
  clearBtn.addEventListener('click', () => {
    const completedCount = state.tasks.filter(t => t.completed).length;
    if (completedCount === 0) return;
    
    state.sound.playDelete();
    
    // Select all completed list item elements to animate them away
    const listItems = document.querySelectorAll('.task-item.completed');
    listItems.forEach(li => {
      li.style.animation = 'taskExit 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    });
    
    // Delay state change until transition ends
    setTimeout(() => {
      state.tasks = state.tasks.filter(t => !t.completed);
      saveState();
      render();
    }, 300);
  });

  // Set greeting message based on time of day
  const hours = new Date().getHours();
  let greetingStr = 'Let\'s get things done!';
  if (hours < 12) {
    greetingStr = 'Good morning! Ready for a productive start?';
  } else if (hours < 17) {
    greetingStr = 'Good afternoon! Let\'s keep the momentum going.';
  } else {
    greetingStr = 'Good evening! Ready to wrap up today\'s goals?';
  }
  document.getElementById('greeting-text').textContent = greetingStr;

  // First render
  render();
});

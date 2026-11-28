/**
 * Mini Task Tracker - Core Application Logic
 * Pure Vanilla JavaScript implementation with Search, Filter & LocalStorage Persistence
 */

// ==========================================================================
// 1. Constants & State Management
// ==========================================================================

/**
 * Key used to store and retrieve task data from browser localStorage.
 */
const STORAGE_KEY = 'miniTaskTrackerTasks';

/**
 * Loads tasks from localStorage safely.
 * Returns an empty array if data is missing, null, or corrupted.
 * @returns {Array<Object>} List of saved task objects
 */
function loadTasksFromStorage() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      return [];
    }

    const parsedData = JSON.parse(rawData);
    if (!Array.isArray(parsedData)) {
      return [];
    }

    // Sanitize items: reject nulls, primitives, or malformed entries
    return parsedData.filter(
      item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.title === 'string'
    );
  } catch (error) {
    console.error('Error loading tasks from localStorage, initializing empty list:', error);
    return [];
  }
}

/**
 * Saves the current tasks array to browser localStorage as a JSON string.
 */
function saveTasksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Error saving tasks to localStorage:', error);
  }
}

/**
 * Master array storing all task objects.
 * Populated from localStorage on initial page load.
 * Each task has the structure:
 * {
 *   id: string,         // Unique identifier (e.g., 'task-1732789123456-abcde')
 *   title: string,      // Task description
 *   dueDate: string,    // Selected date in YYYY-MM-DD format
 *   completed: boolean  // true if finished, false if pending
 * }
 */
const tasks = loadTasksFromStorage();

/**
 * Tracks the currently active filter: 'all' | 'pending' | 'done'
 */
let currentFilter = 'all';

/**
 * Tracks the current search query entered by the user.
 */
let searchQuery = '';

// ==========================================================================
// 2. DOM Element Selectors
// ==========================================================================
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDueDateInput = document.getElementById('task-due-date');
const formError = document.getElementById('form-error');

const taskSearchInput = document.getElementById('task-search');
const filterButtons = document.querySelectorAll('.filter-btn');

const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const totalCount = document.getElementById('total-count');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');

// ==========================================================================
// 3. Helper Functions
// ==========================================================================

/**
 * Generates a unique, non-colliding ID for each task.
 * Combines timestamp with high-entropy random string and guarantees
 * no conflicts with existing items in the tasks array.
 * @returns {string} Unique ID
 */
function generateUniqueId() {
  let uniqueId = '';
  do {
    const timestamp = Date.now();
    const randomPart = Math.random().toString(36).substring(2, 9);
    uniqueId = `task-${timestamp}-${randomPart}`;
  } while (tasks.some(task => task.id === uniqueId));

  return uniqueId;
}

/**
 * Displays a validation error message under the form.
 * @param {string} message - Feedback message to show
 */
function showValidationError(message) {
  if (formError) {
    formError.textContent = message;
    formError.classList.add('visible');
  }
}

/**
 * Clears any active validation error message.
 */
function clearValidationError() {
  if (formError) {
    formError.textContent = '';
    formError.classList.remove('visible');
  }
}

/**
 * Updates all three counters in the UI (Total, Pending, Completed).
 * Reflects overall counts from the master tasks array.
 */
function updateCounters() {
  const total = tasks.length;
  const pending = tasks.filter(task => !task.completed).length;
  const completed = tasks.filter(task => task.completed).length;

  if (totalCount) totalCount.textContent = total;
  if (pendingCount) pendingCount.textContent = pending;
  if (completedCount) completedCount.textContent = completed;
}

/**
 * Combines both status filtering and search query matching dynamically.
 * Works case-insensitively and returns matching tasks from the master array.
 * @returns {Array<Object>} Filtered and searched array of task objects
 */
function getVisibleTasks() {
  const query = searchQuery.trim().toLowerCase();

  return tasks.filter(task => {
    // 1. Filter condition (All, Pending, Done)
    const matchesFilter =
      currentFilter === 'all' ||
      (currentFilter === 'pending' && !task.completed) ||
      (currentFilter === 'done' && task.completed);

    // 2. Search condition (case-insensitive substring match)
    const matchesSearch =
      query === '' || task.title.toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });
}

/**
 * Returns an appropriate contextual empty-state message based on
 * search query, current filter, or total empty list.
 * @returns {string} Contextual empty message
 */
function getEmptyStateMessage() {
  const trimmedQuery = searchQuery.trim();

  // If a search query is active and returns no matches
  if (trimmedQuery) {
    return `No tasks found matching "${trimmedQuery}".`;
  }

  // If there are no tasks in the tracker at all
  if (tasks.length === 0) {
    return 'No tasks to display.';
  }

  // If the active filter has no items
  if (currentFilter === 'pending') {
    return 'No pending tasks.';
  }
  if (currentFilter === 'done') {
    return 'No completed tasks.';
  }

  return 'No tasks match the selected filter.';
}

// ==========================================================================
// 4. DOM Rendering
// ==========================================================================

/**
 * Creates and returns a single task item DOM element.
 * @param {Object} task - Task data object
 * @returns {HTMLElement} <li> element representing the task
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed' : ''}`;
  li.dataset.id = task.id;

  // Left column: checkbox + task details
  const leftDiv = document.createElement('div');
  leftDiv.className = 'task-item-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'pending' : 'complete'}`);

  const infoDiv = document.createElement('div');
  infoDiv.className = 'task-info';

  const titleSpan = document.createElement('span');
  titleSpan.className = 'task-title-text';
  titleSpan.textContent = task.title;

  const dueSpan = document.createElement('span');
  dueSpan.className = 'task-due-text';
  dueSpan.textContent = `Due: ${task.dueDate}`;

  infoDiv.appendChild(titleSpan);
  infoDiv.appendChild(dueSpan);

  leftDiv.appendChild(checkbox);
  leftDiv.appendChild(infoDiv);

  // Right column: delete action
  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'task-actions';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.setAttribute('aria-label', `Delete task "${task.title}"`);

  actionsDiv.appendChild(deleteBtn);

  li.appendChild(leftDiv);
  li.appendChild(actionsDiv);

  return li;
}

/**
 * Re-renders the task list DOM from visible tasks (filtered + searched).
 * Updates the empty state message and task counters.
 */
function renderTasks() {
  const visibleTasks = getVisibleTasks();
  taskList.innerHTML = '';

  if (visibleTasks.length === 0) {
    if (emptyState) {
      emptyState.textContent = getEmptyStateMessage();
      emptyState.style.display = 'block';
    }
  } else {
    if (emptyState) emptyState.style.display = 'none';

    visibleTasks.forEach(task => {
      const taskElement = createTaskElement(task);
      taskList.appendChild(taskElement);
    });
  }

  updateCounters();
}

// ==========================================================================
// 5. Form Handling & Task Creation
// ==========================================================================

/**
 * Handles the task creation form submission.
 * Validates inputs, creates task object, saves to storage, and re-renders list.
 * @param {Event} event - Submit event
 */
function handleAddTask(event) {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const dueDate = taskDueDateInput.value;

  // Validate non-empty, non-whitespace title
  if (!title) {
    showValidationError('Please enter a task title.');
    taskTitleInput.focus();
    return;
  }

  // Validate valid due date
  if (!dueDate) {
    showValidationError('Please select a valid due date.');
    taskDueDateInput.focus();
    return;
  }

  // Clear any existing validation message once inputs are valid
  clearValidationError();

  // Create new task object
  const newTask = {
    id: generateUniqueId(),
    title: title,
    dueDate: dueDate,
    completed: false
  };

  // 1. Update state array
  tasks.push(newTask);

  // 2. Persist updated array to localStorage
  saveTasksToStorage();

  // 3. Update DOM view immediately
  renderTasks();

  // Reset form inputs and return focus to title
  taskForm.reset();
  taskTitleInput.focus();
}

// ==========================================================================
// 6. Complete & Delete Operations (with Persistence)
// ==========================================================================

/**
 * Toggles the completion status of a specific task.
 * Updates the task in array, persists to localStorage, and re-renders view.
 * @param {string} taskId - Unique ID of the task
 * @param {boolean} isCompleted - Desired completion state
 */
function toggleTaskStatus(taskId, isCompleted) {
  const task = tasks.find(item => item.id === taskId);
  if (task) {
    task.completed = isCompleted;
    saveTasksToStorage();
    renderTasks();
  }
}

/**
 * Deletes a single task from the tasks array by ID.
 * Updates localStorage, re-renders view, and updates counters.
 * @param {string} taskId - Unique ID of the task to delete
 */
function deleteTask(taskId) {
  const taskIndex = tasks.findIndex(item => item.id === taskId);
  if (taskIndex !== -1) {
    tasks.splice(taskIndex, 1);
    saveTasksToStorage();
    renderTasks();
  }
}

// ==========================================================================
// 7. Filter & Search Operations
// ==========================================================================

/**
 * Sets the active filter, updates button UI highlighting, and re-renders.
 * @param {string} selectedFilter - 'all' | 'pending' | 'done'
 */
function setFilter(selectedFilter) {
  currentFilter = selectedFilter;

  // Update active state and ARIA attributes for all filter buttons
  filterButtons.forEach(button => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  renderTasks();
}

/**
 * Handles real-time search input changes.
 * @param {Event} event - Input event from search field
 */
function handleSearch(event) {
  searchQuery = event.target.value;
  renderTasks();
}

// ==========================================================================
// 8. Event Listeners & Initialization
// ==========================================================================
taskForm.addEventListener('submit', handleAddTask);

// Clear validation errors selectively when the relevant field is corrected
taskTitleInput.addEventListener('input', () => {
  if (formError && formError.textContent.includes('title') && taskTitleInput.value.trim()) {
    clearValidationError();
  }
});

taskDueDateInput.addEventListener('input', () => {
  if (formError && formError.textContent.includes('date') && taskDueDateInput.value) {
    clearValidationError();
  }
});

// Real-time search event listener
if (taskSearchInput) {
  taskSearchInput.addEventListener('input', handleSearch);
}

// Event Delegation: Toggle completion when a checkbox changes state
taskList.addEventListener('change', (event) => {
  if (event.target.classList.contains('task-checkbox')) {
    const taskItem = event.target.closest('.task-item');
    if (taskItem && taskItem.dataset.id) {
      toggleTaskStatus(taskItem.dataset.id, event.target.checked);
    }
  }
});

// Event Delegation: Delete task when Delete button is clicked
taskList.addEventListener('click', (event) => {
  const deleteBtn = event.target.closest('.btn-delete');
  if (deleteBtn) {
    const taskItem = deleteBtn.closest('.task-item');
    if (taskItem && taskItem.dataset.id) {
      deleteTask(taskItem.dataset.id);
    }
  }
});

// Attach click listeners to filter buttons
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    setFilter(button.dataset.filter);
  });
});

// Initial render: display tasks loaded from localStorage on startup
renderTasks();

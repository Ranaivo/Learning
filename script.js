// Task Manager App Script
// Handles adding, deleting, and toggling tasks

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');

  // Dark mode toggle
  const darkToggle = document.getElementById('dark-mode-toggle');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedDark = localStorage.getItem('darkMode');
  function setDarkMode(on) {
    document.body.classList.toggle('dark-mode', on);
    if (darkToggle) {
      darkToggle.classList.toggle('active', on);
      darkToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      darkToggle.textContent = on ? '☀️ Light Mode' : '🌙 Dark Mode';
    }
    localStorage.setItem('darkMode', on ? '1' : '0');
  }
  if (darkToggle) {
    // Initial state
    setDarkMode(savedDark === null ? prefersDark : savedDark === '1');
    darkToggle.addEventListener('click', function () {
      setDarkMode(!document.body.classList.contains('dark-mode'));
    });
  }

  // Filter system
  const filterNav = document.querySelector('.filter-nav');
  let currentFilter = 'all';

  // Accessibility: Announce changes
  const liveRegion = document.getElementById('live-region');

  function announce(msg) {
    liveRegion.textContent = '';
    setTimeout(() => { liveRegion.textContent = msg; }, 50);
  }

  function createTaskElement(taskText, completed = false) {
    const li = document.createElement('li');
    li.className = 'task-item';

    const label = document.createElement('label');
    label.className = 'task-label' + (completed ? ' completed' : '');
    label.tabIndex = 0;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = completed;
    checkbox.setAttribute('aria-label', 'Mark task as completed');

    const span = document.createElement('span');
    span.textContent = taskText;

    label.appendChild(checkbox);
    label.appendChild(span);
    li.appendChild(label);

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.setAttribute('aria-label', 'Delete task');
    delBtn.innerHTML = '&times;';
    li.appendChild(delBtn);

    // Toggle completed
    checkbox.addEventListener('change', function () {
      label.classList.toggle('completed', checkbox.checked);
      announce(checkbox.checked ? 'Task marked as completed.' : 'Task marked as active.');
      filterTasks();
    });

    // Keyboard accessibility for label
    label.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change'));
        e.preventDefault();
      }
    });

    // Delete task
    delBtn.addEventListener('click', function () {
      li.remove();
      announce('Task deleted.');
      filterTasks();
    });

    return li;
  }

  function filterTasks() {
    const items = list.querySelectorAll('.task-item');
    items.forEach(item => {
      const checkbox = item.querySelector('input[type="checkbox"]');
      if (currentFilter === 'all') {
        item.style.display = '';
      } else if (currentFilter === 'completed') {
        item.style.display = checkbox.checked ? '' : 'none';
      } else if (currentFilter === 'active') {
        item.style.display = !checkbox.checked ? '' : 'none';
      }
    });
  }

  if (filterNav) {
    filterNav.addEventListener('click', function (e) {
      if (e.target.classList.contains('filter-btn')) {
        const filter = e.target.getAttribute('data-filter');
        if (filter !== currentFilter) {
          currentFilter = filter;
          // Update button states
          filterNav.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn === e.target);
            btn.setAttribute('aria-pressed', btn === e.target ? 'true' : 'false');
          });
          filterTasks();
          announce(`Filter set to ${filter === 'all' ? 'all tasks' : filter === 'completed' ? 'completed tasks' : 'pending tasks'}.`);
        }
      }
    });
  }

form.addEventListener('submit', function (e) {
    e.preventDefault();
    let value = input.value.trim();
    if (!value) {
        announce('Task cannot be empty.');
        input.value = '';
        input.focus();
        return;
    }
    const taskEl = createTaskElement(value);
    list.appendChild(taskEl);
    input.value = '';
    input.focus();
    announce('Task added.');
    filterTasks();
});
});

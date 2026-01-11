const list = document.getElementById('habit-list');
const input = document.getElementById('habit-input');
const form = document.getElementById('habit-form');

let habits = [];
const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];


function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); 
  const diff = d.getDate() - (day === 0 ? 6 : day - 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function getTodayIndex() {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

function saveHabits() {
  localStorage.setItem('habits', JSON.stringify(habits));
}

function loadHabits() {
  const saved = localStorage.getItem('habits');
  if (saved) {
    habits = JSON.parse(saved);
  }
}


function addHabit(text) {
  const weekStart = getWeekStart();

  habits.push({
    id: Date.now(),
    title: text,
    weeks: {
      [weekStart]: new Array(7).fill(false)
    }
  });

  saveHabits();
}

function ensureCurrentWeek() {
  const weekStart = getWeekStart();

  habits.forEach(habit => {
    if (!habit.weeks) {
      habit.weeks = {};
    }

    if (!habit.weeks[weekStart]) {
      habit.weeks[weekStart] = new Array(7).fill(false);
    }
  });

  saveHabits();
}

function deleteHabit(id) {
  habits = habits.filter(habit => habit.id !== id);
  saveHabits();
}

function getProgress(days) {
  const completed = days.filter(Boolean).length;
  return Math.round((completed / days.length) * 100);
}


function renderHabits() {
  list.innerHTML = '';
  const weekStart = getWeekStart();

  habits.forEach(habit => {
    const li = document.createElement('li');
    li.classList.add('habit-item');

    const title = document.createElement('span');
    title.textContent = habit.title;

    const daysContainer = document.createElement('div');
    daysContainer.classList.add('days');

    const days = habit.weeks[weekStart];

    const todayIndex = getTodayIndex();

    days.forEach((day, index) => {
      const btn = document.createElement('button');
      btn.classList.add('day');
      btn.textContent = weekDays[index];

      if (index === todayIndex) {
        btn.classList.add('today');
      }

      if (day) btn.classList.add('completed');

      btn.addEventListener('click', () => {
        days[index] = !days[index];
        saveHabits();
        renderHabits();
      });

      daysContainer.appendChild(btn);
    });

    const progress = document.createElement('span');
    progress.classList.add('progress');
    progress.textContent = `${getProgress(days)}%`;

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('delete-button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => {
      deleteHabit(habit.id);
      renderHabits();
    });

    li.append(title, daysContainer, progress, deleteBtn);
    list.appendChild(li);
  });
}


form.addEventListener('submit', e => {
  e.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  addHabit(text);
  input.value = '';
  renderHabits();
});

loadHabits();
ensureCurrentWeek();
renderHabits();

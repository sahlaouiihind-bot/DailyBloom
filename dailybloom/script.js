const $ = id => document.getElementById(id);
const today = new Date();

let view = new Date(today.getFullYear(), today.getMonth(), 1);
let selected = key(today);

let data = JSON.parse(
  localStorage.getItem('dailybloom-coast-v1') || '{}'
);

const rewards = [
  'استمتع بكوب قهوة فمكان كيعجبك ☕',
  'خصص نصف ساعة لكتابك المفضل 📖',
  'دير نزهة قصيرة فالهواء الطلق 🌿',
  'شوف حلقة من مسلسل كتحب 🎬',
  'دلّل راسك بروتين عناية بسيط 🧴',
  'وجد وجبة لذيذة كتشتهيها 🍓',
  'خد وقت للراحة بلا تأنيب 💗',
  'جرّب هواية كتفرحك 🎨',
  'سمع للموسيقى وخذ استراحة 🎧',
  'كتب ثلاثة أشياء ممتن ليها ✨',
  'تمشى وشوف غروب الشمس 🌅',
  'رتّب ركنك المفضل وزيّنو 🌸'
];

const weekdays = [
  'الأحد', 'الإثنين', 'الثلاثاء',
  'الأربعاء', 'الخميس', 'الجمعة', 'السبت'
];

// إنشاء مفتاح التاريخ
function key(d) {
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

// حفظ البيانات
function save() {
  localStorage.setItem(
    'dailybloom-coast-v1',
    JSON.stringify(data)
  );
}

// بيانات كل يوم
function dayData(k) {
  if (!data[k]) {
    data[k] = {
      tasks: [],
      reward: rewards[
        (Number(k.slice(-2)) - 1) % rewards.length
      ],
      opened: false
    };
  }

  return data[k];
}

// تنسيق التاريخ
function label(d) {
  return d.toLocaleDateString('ar-MA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// عرض التقويم
function renderCalendar() {
  let y = view.getFullYear();
  let m = view.getMonth();

  let first = new Date(y, m, 1).getDay();
  let count = new Date(y, m + 1, 0).getDate();

  $('monthLabel').textContent =
    view.toLocaleDateString('ar-MA', {
      month: 'long',
      year: 'numeric'
    });

  let out = '';

  for (let i = 0; i < first; i++) {
    out += '<span></span>';
  }

  for (let n = 1; n <= count; n++) {
    let k = key(new Date(y, m, n));
    let d = dayData(k);

    let done =
      d.tasks.length > 0 &&
      d.tasks.every(t => t.done);

    out += `
      <button class="day
        ${k === selected ? 'active' : ''}
        ${done ? 'done' : ''}"
        data-day="${k}">
        ${n}
      </button>
    `;
  }

  $('calendar').innerHTML = out;

  document.querySelectorAll('[data-day]').forEach(b => {
    b.onclick = () => {
      selected = b.dataset.day;
      render();
    };
  });
}

// عرض المهام
function renderTasks() {
  let d = dayData(selected);

  let total = d.tasks.length;
  let done = d.tasks.filter(t => t.done).length;

  let p = total
    ? Math.round(done / total * 100)
    : 0;

  $('selectedLabel').textContent =
    label(new Date(selected + 'T12:00:00'));

  $('taskList').innerHTML = d.tasks.map((t, i) => `
    <div class="task ${t.done ? 'checked' : ''}">
      <input
        type="checkbox"
        data-check="${i}"
        ${t.done ? 'checked' : ''}
      >

      <span>${escapeHtml(t.text)}</span>

      <button
        class="del"
        data-del="${i}"
        title="حذف"
      >×</button>
    </div>
  `).join('') || `
    <div class="sub" style="padding:20px;text-align:center">
      ما كايناش مهام دابا، زيد أول مهمة ديالك ✨
    </div>
  `;

  // إتمام المهمة
  document.querySelectorAll('[data-check]').forEach(e => {
    e.onchange = () => {
      d.tasks[+e.dataset.check].done = e.checked;
      save();
      render();
    };
  });

  // حذف المهمة
  document.querySelectorAll('[data-del]').forEach(e => {
    e.onclick = () => {
      d.tasks.splice(+e.dataset.del, 1);
      save();
      render();
    };
  });

  $('progress').style.width = p + '%';
  $('progressText').textContent = p + '% مكتمل';

  $('statTasks').textContent = done + ' / ' + total;
  $('statPercent').textContent = p + '%';
  $('statScore').textContent = done + ' / ' + total;

  $('message').textContent =
    p === 100 && total
      ? 'يا سلام! أداء رائع اليوم، تستاهل المكافأة! 🎉'
      : p >= 50
        ? 'تقدّم جميل! بقا غير شوية وتوصل. 💗'
        : 'كل مهمة مكتملة كتقرّبك من الهدف. 🌷';

  $('reveal').disabled = !(total && done === total);

  $('reveal').textContent = d.opened
    ? '🎉 المكافأة تحلات'
    : '🔒 فتح المكافأة';

  $('rewardTitle').textContent = d.opened
    ? 'مبروك! هادي مكافأتك 💝'
    : 'مكافأتك مخبّية!';

  $('rewardText').textContent = d.opened
    ? d.reward
    : 'كمّل مهام اليوم باش تكتاشف المفاجأة ديالك.';
}

// عرض الأرشيف والإحصائيات
function renderArchive() {
  let entries = Object.entries(data)
    .filter(([k, d]) => k < key(today) && d.tasks.length)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 8);

  $('archiveList').innerHTML = entries.length
    ? entries.map(([k, d]) => `
        <div class="archiveitem">
          <span>${label(new Date(k + 'T12:00:00'))}</span>
          <b>${d.tasks.filter(t => t.done).length}/${d.tasks.length} مهام</b>
        </div>
      `).join('')
    : 'مازال ما تسجّل حتى إنجاز.';

  let now = new Date();

  let weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  let weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  let week = 0;
  let month = 0;
  let weekTotal = 0;
  let monthTotal = 0;

  Object.entries(data).forEach(([k, d]) => {
    let dt = new Date(k + 'T12:00:00');
    let done = d.tasks.filter(t => t.done).length;

    if (dt >= weekStart && dt < weekEnd) {
      week += done;
      weekTotal += d.tasks.length;
    }

    if (
      dt.getFullYear() === now.getFullYear() &&
      dt.getMonth() === now.getMonth()
    ) {
      month += done;
      monthTotal += d.tasks.length;
    }
  });

  $('weekDone').textContent = week + ' مهمة';
  $('monthDone').textContent = month + ' مهمة';

  $('weekBar').style.width =
    (weekTotal ? Math.round(week / weekTotal * 100) : 0) + '%';

  $('monthBar').style.width =
    (monthTotal ? Math.round(month / monthTotal * 100) : 0) + '%';
}

// تحديث التطبيق
function render() {
  renderCalendar();
  renderTasks();
  renderArchive();
}

// حماية النصوص
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

// التاريخ الحالي
$('todayLabel').textContent = '✧ ' + label(today);

// إضافة مهمة
$('taskForm').onsubmit = e => {
  e.preventDefault();

  let v = $('taskInput').value.trim();

  if (!v) return;

  dayData(selected).tasks.push({
    text: v,
    done: false
  });

  $('taskInput').value = '';

  save();
  render();
};

// التنقل بين الشهور
$('prev').onclick = () => {
  view.setMonth(view.getMonth() - 1);
  renderCalendar();
};

$('next').onclick = () => {
  view.setMonth(view.getMonth() + 1);
  renderCalendar();
};

// فتح المكافأة
$('reveal').onclick = () => {
  let d = dayData(selected);

  if (d.tasks.length && d.tasks.every(t => t.done)) {
    d.opened = true;

    save();
    renderTasks();

    $('celebrateReward').textContent = d.reward;
    $('celebrate').classList.add('show');

    for (let i = 0; i < 24; i++) {
      let c = document.createElement('span');

      c.className = 'confetti';
      c.textContent = ['✦', '♡', '✿', '✨'][i % 4];

      c.style.left = Math.random() * 100 + 'vw';
      c.style.animationDelay = Math.random() * 0.7 + 's';

      document.body.appendChild(c);

      setTimeout(() => c.remove(), 3500);
    }
  }
};

// إغلاق نافذة المكافأة
$('closeCelebrate').onclick = () => {
  $('celebrate').classList.remove('show');
};

$('celebrate').onclick = e => {
  if (e.target.id === 'celebrate') {
    $('celebrate').classList.remove('show');
  }
};

// الإشعارات الصغيرة
function toast(s) {
  $('toast').textContent = s;
  $('toast').classList.add('show');

  setTimeout(() => {
    $('toast').classList.remove('show');
  }, 2500);
}

// ===================================
// الوضع الليلي والصباحي
// ===================================

const THEME_KEY = 'dailybloom-theme';

function applyTheme(theme) {
  const chosen = theme === 'light' ? 'light' : 'dark';

  document.documentElement.dataset.theme = chosen;

  const light = chosen === 'light';

  $('themeIcon').textContent = light ? '🌙' : '☀️';

  $('themeText').textContent = light
    ? 'الوضع الليلي'
    : 'الوضع الصباحي';

  $('themeToggle').setAttribute(
    'aria-pressed',
    String(!light)
  );

  localStorage.setItem(THEME_KEY, chosen);
}

// استرجاع الوضع المحفوظ
const savedTheme = localStorage.getItem(THEME_KEY);

applyTheme(savedTheme === 'light' ? 'light' : 'dark');

// التبديل بين الوضعين
$('themeToggle').addEventListener('click', () => {
  const current =
    document.documentElement.dataset.theme;

  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// تشغيل التطبيق
render();
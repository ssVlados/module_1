// ============================================================
// КОНФІГУРАЦІЯ — завантажується з config.json
// ============================================================
let CONFIG = {};

async function loadConfig() {
  try {
    const response = await fetch('config.json');
    CONFIG = await response.json();
    log(`Конфігурацію завантажено (v${CONFIG.version})`);
  } catch (e) {
    // Якщо файл не знайдено — використовуємо значення за замовчуванням
    CONFIG = { version: "1.0.0", model: { ngramMin: 1, ngramMax: 2 }, ui: { maxLogEntries: 100, minTextLength: 15 } };
    log('Помилка завантаження config.json, використовується конфіг за замовчуванням', true);
  }
}

// ============================================================
// НАВЧАЛЬНІ ДАНІ (тексти + мітки категорій)
// ============================================================
const TRAINING_DATA = [
  // Фінанси
  ["Квартальний звіт про прибутки та збитки підприємства. Виручка зросла на 15%.", "Фінанси"],
  ["Рахунок-фактура на оплату послуг. Сума до сплати 5000 грн.", "Фінанси"],
  ["Бюджетний план на наступний фінансовий рік. Кошторис витрат і доходів.", "Фінанси"],
  ["Банківська виписка за жовтень. Залишок на рахунку станом на дату.", "Фінанси"],
  ["Аудиторський висновок щодо фінансової звітності компанії за рік.", "Фінанси"],
  ["Податкова декларація з ПДВ за перший квартал поточного року.", "Фінанси"],
  ["Кредитний договір із банком на суму 100000 гривень строком на 3 роки.", "Фінанси"],
  ["Фінансовий аналіз ринку. Інвестиційний портфель та дивіденди.", "Фінанси"],
  ["Відомість нарахування заробітної плати співробітникам за місяць.", "Фінанси"],
  ["Акт звірки взаєморозрахунків між підприємствами за поточний рік.", "Фінанси"],
  ["Прибутковий касовий ордер. Оплата рахунку готівкою.", "Фінанси"],
  ["Собівартість продукції. Калькуляція витрат на виробництво.", "Фінанси"],

  // Юридичне
  ["Договір купівлі-продажу нерухомості. Права та обов'язки сторін.", "Юридичне"],
  ["Судова позовна заява щодо відшкодування збитків.", "Юридичне"],
  ["Статут товариства з обмеженою відповідальністю. Засновники.", "Юридичне"],
  ["Ліцензійна угода на використання програмного забезпечення.", "Юридичне"],
  ["Трудовий договір між роботодавцем та працівником. Умови праці.", "Юридичне"],
  ["Протокол загальних зборів акціонерів. Порядок денний та рішення.", "Юридичне"],
  ["Довіреність на представлення інтересів у судових органах.", "Юридичне"],
  ["Угода про конфіденційність та нерозголошення комерційної таємниці.", "Юридичне"],
  ["Патентна заявка на винахід. Формула та опис технічного рішення.", "Юридичне"],
  ["Наказ про накладення дисциплінарного стягнення на працівника.", "Юридичне"],
  ["Претензія до постачальника щодо неналежного виконання договору.", "Юридичне"],

  // HR
  ["Резюме кандидата на посаду менеджера з продажів. Досвід роботи 5 років.", "HR"],
  ["Оголошення про вакансію розробника Python у відділі ІТ.", "HR"],
  ["Наказ про прийняття на роботу нового співробітника.", "HR"],
  ["Заява на відпустку з 10 по 24 листопада 2024 року.", "HR"],
  ["Атестаційний лист оцінювання компетентності працівника.", "HR"],
  ["Посадова інструкція головного бухгалтера підприємства.", "HR"],
  ["Заява про звільнення за власним бажанням.", "HR"],
  ["Графік відпусток співробітників відділу на наступний рік.", "HR"],
  ["Звіт HR-відділу про плинність кадрів та рекрутинг за квартал.", "HR"],
  ["Наказ про підвищення кваліфікації та направлення на навчання.", "HR"],
  ["Анкета кандидата для проходження співбесіди на вакантну посаду.", "HR"],

  // Технічне
  ["Технічне завдання на розробку вебсайту інтернет-магазину.", "Технічне"],
  ["Інструкція з встановлення та налаштування серверного програмного забезпечення.", "Технічне"],
  ["Документація API: методи, параметри, коди відповіді та приклади.", "Технічне"],
  ["Звіт про тестування програмного забезпечення. Виявлені дефекти та помилки.", "Технічне"],
  ["Специфікація вимог до інформаційної системи управління підприємством.", "Технічне"],
  ["Технічний паспорт обладнання. Характеристики та умови експлуатації.", "Технічне"],
  ["Схема мережевої інфраструктури. Топологія та протоколи передачі даних.", "Технічне"],
  ["Протокол технічного обслуговування устаткування та планові ремонти.", "Технічне"],
  ["Інструкція користувача програмного комплексу. Функції та інтерфейс.", "Технічне"],
  ["Архітектура мікросервісів. Контейнеризація Docker та оркестрація.", "Технічне"],
  ["Алгоритм сортування масивів. Складність O(n log n). Реалізація.", "Технічне"],

  // Медичне
  ["Медична картка пацієнта. Діагноз, призначення лікаря та результати аналізів.", "Медичне"],
  ["Висновок лікаря-терапевта про стан здоров'я та рекомендації.", "Медичне"],
  ["Направлення на медичне обстеження та здачу клінічних аналізів крові.", "Медичне"],
  ["Протокол операційного втручання. Анестезія та хірургічні маніпуляції.", "Медичне"],
  ["Рецепт лікаря на лікарські препарати. Дозування та режим прийому.", "Медичне"],
  ["Епікриз пацієнта після стаціонарного лікування у відділенні кардіології.", "Медичне"],
  ["Результати лабораторних досліджень: загальний аналіз крові та сечі.", "Медичне"],
  ["Медичний висновок комісії про придатність до роботи.", "Медичне"],

  // Навчальне
  ["Навчальна програма курсу з математики для 10 класу середньої школи.", "Навчальне"],
  ["Залікова відомість студентів групи ІТ-21 за зимову сесію.", "Навчальне"],
  ["Науково-дослідна робота студента на тему штучного інтелекту.", "Навчальне"],
  ["Конспект лекції з теми алгоритмів сортування та пошуку даних.", "Навчальне"],
  ["Дипломна робота бакалавра на тему розробки мобільного додатку.", "Навчальне"],
  ["Розклад занять на перший семестр 2024-2025 навчального року.", "Навчальне"],
  ["Методичні рекомендації до виконання лабораторних робіт з фізики.", "Навчальне"],
  ["Звіт про проходження виробничої практики на підприємстві.", "Навчальне"],
];

// ============================================================
// ЛОГУВАННЯ
// ============================================================
const logs = [];

function log(message, isError = false) {
  const ts = new Date().toLocaleTimeString('uk');
  const entry = `[${ts}] ${message}`;
  logs.push(entry);

  // Зберігаємо у localStorage
  try {
    const saved = JSON.parse(localStorage.getItem('doc_classifier_logs') || '[]');
    saved.push(entry);
    if (saved.length > 100) saved.shift();
    localStorage.setItem('doc_classifier_logs', JSON.stringify(saved));
  } catch (e) {}

  // Виводимо в UI
  const box = document.getElementById('logBox');
  const div = document.createElement('div');
  if (isError) div.className = 'err';
  div.textContent = entry;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  updateLogBtn();
}

// ============================================================
// ТОКЕНІЗАТОР: розбиває текст на слова + біграми
// ============================================================
function tokenize(text) {
  const words = text.toLowerCase()
    .replace(/[^а-яіїєёa-z0-9\s]/gi, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1);

  const tokens = [...words];
  // Біграми — пари сусідніх слів
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(words[i] + '_' + words[i + 1]);
  }
  return tokens;
}

// ============================================================
// NAIVE BAYES КЛАСИФІКАТОР
// ============================================================
class NaiveBayesClassifier {
  constructor() {
    this.categories = [];
    this.catWordCounts = {};  // { категорія: { слово: кількість } }
    this.catTotals = {};      // { категорія: загальна кількість слів }
    this.catDocCounts = {};   // { категорія: кількість документів }
    this.vocab = new Set();   // словник усіх унікальних слів
    this.totalDocs = 0;
  }

  // НАВЧАННЯ
  train(data) {
    this.totalDocs = data.length;

    for (const [text, category] of data) {
      // Ініціалізуємо категорію якщо нова
      if (!this.catWordCounts[category]) {
        this.catWordCounts[category] = {};
        this.catTotals[category] = 0;
        this.catDocCounts[category] = 0;
        this.categories.push(category);
      }

      this.catDocCounts[category]++;
      const tokens = tokenize(text);

      for (const token of tokens) {
        this.vocab.add(token);
        this.catWordCounts[category][token] = (this.catWordCounts[category][token] || 0) + 1;
        this.catTotals[category]++;
      }
    }

    log(`Модель навчено. Категорій: ${this.categories.length}, прикладів: ${this.totalDocs}`);
  }

  // КЛАСИФІКАЦІЯ
  classify(text) {
    if (!text.trim()) throw new Error("Порожній текст");

    const tokens = tokenize(text);
    const vocabSize = this.vocab.size;
    const scores = {};

    for (const cat of this.categories) {
      // Логарифм апріорної ймовірності категорії
      const logPrior = Math.log(this.catDocCounts[cat] / this.totalDocs);

      // Логарифм правдоподібності з Laplace smoothing (+1)
      let logLikelihood = 0;
      for (const token of tokens) {
        const wordCount = (this.catWordCounts[cat][token] || 0) + 1;
        const total = this.catTotals[cat] + vocabSize;
        logLikelihood += Math.log(wordCount / total);
      }

      scores[cat] = logPrior + logLikelihood;
    }

    // Знаходимо кращу категорію
    const best = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const bestCat = best[0][0];

    // Softmax — перетворюємо scores у відсотки
    const maxScore = best[0][1];
    const expScores = {};
    let expSum = 0;
    for (const [cat, score] of Object.entries(scores)) {
      expScores[cat] = Math.exp(score - maxScore);
      expSum += expScores[cat];
    }
    const probs = {};
    for (const cat of this.categories) {
      probs[cat] = expScores[cat] / expSum;
    }

    return { category: bestCat, confidence: probs[bestCat], scores: probs };
  }
}

// ============================================================
// ІНІЦІАЛІЗАЦІЯ МОДЕЛІ
// ============================================================
const classifier = new NaiveBayesClassifier();
let lastResult = null;

// ============================================================
// ФУНКЦІЇ ІНТЕРФЕЙСУ
// ============================================================

function classify() {
  const text = document.getElementById('docText').value.trim();

  if (!text) {
    alert('⚠️ Введіть текст документа для класифікації.');
    log('Помилка: порожній текст', true);
    return;
  }
  if (text.length < 15) {
    alert('⚠️ Текст занадто короткий. Введіть більше інформації.');
    log('Помилка: текст занадто короткий', true);
    return;
  }

  try {
    const result = classifier.classify(text);
    lastResult = { ...result, textPreview: text.slice(0, 200), timestamp: new Date().toISOString() };

    // Оновлюємо UI
    document.getElementById('resultCat').textContent = result.category;
    const pct = Math.round(result.confidence * 100);
    document.getElementById('progressBar').style.width = pct + '%';
    document.getElementById('confPct').textContent = pct + '%';

    // Оцінки всіх категорій
    const list = document.getElementById('scoresList');
    list.innerHTML = '';
    const sorted = Object.entries(result.scores).sort((a, b) => b[1] - a[1]);
    for (const [cat, prob] of sorted) {
      const p = Math.round(prob * 100);
      list.innerHTML += `
        <div class="score-row">
          <div class="score-name"><span>${cat}</span><span>${p}%</span></div>
          <div class="score-track"><div class="score-fill" style="width:${p}%"></div></div>
        </div>`;
    }

    log(`Класифіковано як «${result.category}» (${pct}% впевненість)`);

  } catch (e) {
    alert('❌ Помилка класифікації: ' + e.message);
    log('Помилка: ' + e.message, true);
  }
}

function loadFile() {
  document.getElementById('fileInput').click();
}

function onFileSelected(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.name.endsWith('.txt')) {
    alert('⚠️ Підтримуються лише .txt файли.');
    log('Помилка: невірний формат файлу', true);
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('docText').value = e.target.result;
    log(`Файл завантажено: ${file.name}`);
  };
  reader.onerror = () => {
    alert('❌ Помилка читання файлу.');
    log('Помилка читання файлу: ' + file.name, true);
  };
  reader.readAsText(file, 'UTF-8');

  event.target.value = '';
}

function saveResult() {
  if (!lastResult) {
    alert('ℹ️ Спочатку виконайте класифікацію.');
    return;
  }

  const json = JSON.stringify(lastResult, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  a.href = url;
  a.download = `result_${ts}.json`;
  a.click();
  URL.revokeObjectURL(url);

  log(`Результат збережено у result_${ts}.json`);
}

function clearAll() {
  document.getElementById('docText').value = '';
  document.getElementById('resultCat').textContent = '—';
  document.getElementById('progressBar').style.width = '0%';
  document.getElementById('confPct').textContent = '0%';
  document.getElementById('scoresList').innerHTML = '<div class="empty-state">Результат з\'явиться тут</div>';
  lastResult = null;
  // BUG-001 fix: очищуємо журнал разом з іншими полями
  logs.length = 0;
  document.getElementById('logBox').innerHTML = '';
  try { localStorage.removeItem('doc_classifier_logs'); } catch (e) {}
  updateLogBtn();
  log('Очищено');
}

// BUG-002 fix: оновлюємо стан кнопки залежно від наявності логів
function updateLogBtn() {
  const btn = document.querySelector('.btn-log');
  if (!btn) return;
  if (logs.length === 0) {
    btn.style.opacity = '0.4';
    btn.style.cursor = 'not-allowed';
  } else {
    btn.style.opacity = '1';
    btn.style.cursor = 'pointer';
  }
}

function downloadLog() {
  if (logs.length === 0) {
    alert('ℹ️ Журнал порожній.');
    return;
  }
  const content = logs.join('\n');
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  a.href = url;
  a.download = `app_${ts}.log`;
  a.click();
  URL.revokeObjectURL(url);
  log(`Лог збережено у app_${ts}.log`);
}

// ============================================================
// ЗАПУСК: спочатку завантажуємо конфіг, потім навчаємо модель
// ============================================================
async function init() {
  await loadConfig();
  classifier.train(TRAINING_DATA);
}

init();

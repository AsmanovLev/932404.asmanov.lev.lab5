/* ЛР2: переключение темы. JS меняет значение атрибута data-theme,
   а все цвета берутся из CSS-переменных в style.css. */
const themeToggle = document.getElementById("theme-toggle");
const root = document.documentElement;

themeToggle.addEventListener("click", () => {
  const dark = root.dataset.theme === "dark";
  if (dark) {
    delete root.dataset.theme;
    themeToggle.textContent = "Тёмная тема";
  } else {
    root.dataset.theme = "dark";
    themeToggle.textContent = "Светлая тема";
  }
});

/* Треугольная призма: стрелки вверх/вниз переключают грани */
const prism = document.getElementById("prism");
const label = document.getElementById("prism-label");
const names = ["Навыки", "Проекты", "Язык, который учу сейчас"];
let angleIndex = 0; /* не зацикливаем: призма всегда крутится в одну сторону */

function showFace(index) {
  angleIndex = index;
  const face = ((index % 3) + 3) % 3;
  prism.style.setProperty("--i", angleIndex);
  label.textContent = `${names[face]} ${face + 1}/3`;
}

document.getElementById("prism-up").addEventListener("click", () => showFace(angleIndex - 1));
document.getElementById("prism-down").addEventListener("click", () => showFace(angleIndex + 1));

showFace(0);

/* ЛР3: аудио-иконка — озвучка фразы недели (Web Speech API) */
const speakBtn = document.getElementById("speak-phrase");

if (speakBtn) {
  speakBtn.addEventListener("click", () => {
    const phrase = document.querySelector("#phrase blockquote[lang='de']").textContent;
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = "de-DE";
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  });
}

/* ---------- Лабораторная работа №4. Основы JavaScript ---------- */

/* Данные варианта 17: новые слова, выученные за день */
const wordsPerDay = [12, 55, 8, 63, 4, 27, 51];

function findMax(arr) {
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) max = arr[i];
  }
  return max;
}

function filterHighProgress(arr) {
  return arr.filter((n) => n > 50);
}

function calculateSum(arr) {
  return arr.reduce((sum, n) => sum + n, 0);
}

const highDays = filterHighProgress(wordsPerDay);
const totalWords = calculateSum(wordsPerDay);
const maxWords = findMax(wordsPerDay);
const averageWords = totalWords / wordsPerDay.length;

/* Цикл: дни с малым прогрессом (≤ 10 слов) и их процент */
let lowDaysCount = 0;
for (let i = 0; i < wordsPerDay.length; i++) {
  if (wordsPerDay[i] <= 10) {
    lowDaysCount++;
  }
}
const lowDaysPercent = Math.round((lowDaysCount / wordsPerDay.length) * 1000) / 10;

console.log(
  `Дней с малым прогрессом (≤ 10 слов): ${lowDaysCount} (${lowDaysPercent}% от всех дней)`
);

if (averageWords > 30) {
  console.log("Отличный темп изучения языка!");
}

/* Вывод на страницу (то же, что в alert и console) */
const wordsArray = document.getElementById("words-array");
const progressList = document.getElementById("progress-list");

if (wordsArray && progressList) {
  wordsArray.textContent = `[${wordsPerDay.join(", ")}]`;
  progressList.innerHTML = "";
  [
    `Всего выучено: ${totalWords} слов`,
    `Дней с высоким прогрессом (> 50 слов): ${highDays.length}`,
    `Максимум за день: ${maxWords} слов`,
    `Дней с малым прогрессом (≤ 10 слов): ${lowDaysCount} (${lowDaysPercent}%)`,
    `Среднее за день: ${averageWords.toFixed(1)} слов`,
  ].forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    progressList.appendChild(li);
  });
}

/* Ввод имени (prompt) и вывод результата (alert) по кнопке */
const lab4Run = document.getElementById("lab4-run");

if (lab4Run) {
  lab4Run.addEventListener("click", () => {
    const studentName = prompt("Как вас зовут?", "");
    const greeting = studentName ? `${studentName}, всего` : "Всего";
    alert(
      `${greeting} выучено ${totalWords} слов, в ${highDays.length} днях прогресс был высоким.`
    );
  });
}

/* ---------- Лабораторная работа №5. DOM и localStorage ---------- */

const DICT_KEY = "dictionary";
const THEME_KEY = "theme";

/* Тема: сохраняем выбор в localStorage и восстанавливаем при загрузке */
if (localStorage.getItem(THEME_KEY) === "dark") {
  root.dataset.theme = "dark";
  themeToggle.textContent = "Светлая тема";
}

themeToggle.addEventListener("click", () => {
  localStorage.setItem(THEME_KEY, root.dataset.theme === "dark" ? "dark" : "light");
});

/* Словарь: элементы страницы */
const dictRows = document.getElementById("dict-rows");
const dictWord = document.getElementById("dict-word");
const dictTranslation = document.getElementById("dict-translation");
const dictAdd = document.getElementById("dict-add");
const dictClear = document.getElementById("dict-clear");
const dictToggle = document.getElementById("dict-toggle");
const dictBody = document.getElementById("dict-body");
const dictCount = document.getElementById("dict-count");

let dictionary = [];

function saveDictionary() {
  localStorage.setItem(DICT_KEY, JSON.stringify(dictionary));
}

function updateCount() {
  if (dictCount) dictCount.textContent = dictionary.length;
  if (dictBody) dictBody.setAttribute("aria-label", `Слов в словаре: ${dictionary.length}`);
}

function renderDictionary() {
  if (!dictRows) return;
  dictRows.innerHTML = "";

  dictionary.forEach((item, index) => {
    const row = document.createElement("tr");

    const wordCell = document.createElement("td");
    wordCell.textContent = item.word;
    wordCell.setAttribute("lang", "de");

    const translationCell = document.createElement("td");
    translationCell.textContent = item.translation;

    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.className = "btn";
    removeButton.type = "button";
    removeButton.textContent = "Удалить";
    removeButton.addEventListener("click", () => {
      dictionary.splice(index, 1);
      saveDictionary();
      renderDictionary();
    });
    actionCell.appendChild(removeButton);

    row.appendChild(wordCell);
    row.appendChild(translationCell);
    row.appendChild(actionCell);
    dictRows.appendChild(row);
  });

  updateCount();
}

function addWord() {
  if (!dictRows || !dictWord || !dictTranslation) {
    console.log("Элемент не найден: словарь");
    return;
  }

  const word = dictWord.value.trim();
  const translation = dictTranslation.value.trim();

  if (!word || !translation) {
    alert("Заполните оба поля: слово и перевод.");
    return;
  }

  dictionary.push({ word, translation });
  saveDictionary();
  renderDictionary();

  dictWord.value = "";
  dictTranslation.value = "";
  dictWord.focus();
}

function clearDictionary() {
  if (!dictRows) {
    console.log("Элемент не найден: #dict-rows");
    return;
  }

  if (dictionary.length === 0) {
    alert("Словарь уже пуст.");
    return;
  }

  dictionary = [];
  saveDictionary();
  renderDictionary();
}

function toggleDictionary() {
  if (!dictBody || !dictToggle) {
    console.log("Элемент не найден: #dict-body или #dict-toggle");
    return;
  }

  const isHidden = dictBody.classList.toggle("hidden");
  dictToggle.textContent = isHidden ? "Показать словарь" : "Скрыть словарь";
  dictToggle.setAttribute("aria-expanded", String(!isHidden));
}

if (dictAdd) dictAdd.addEventListener("click", addWord);
if (dictClear) dictClear.addEventListener("click", clearDictionary);
if (dictToggle) dictToggle.addEventListener("click", toggleDictionary);

/* Восстановление словаря при загрузке страницы */
try {
  const saved = JSON.parse(localStorage.getItem(DICT_KEY) || "[]");
  if (Array.isArray(saved)) dictionary = saved;
} catch (error) {
  console.log("Не удалось прочитать словарь из localStorage:", error);
  dictionary = [];
}
renderDictionary();

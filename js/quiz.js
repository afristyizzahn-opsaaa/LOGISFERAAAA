const questions = [
  {
    question: 'Rumus volume kubus adalah...',
    options: ['s²', 's³', '6s²', 'p × l × t'],
    answer: 1,
    correctInfo: 'Benar. Volume kubus memakai s × s × s (s³).',
    wrongInfo: 'Kurang tepat. s² adalah luas satu sisi, bukan volume.',
  },
  {
    question: 'Bangun ruang dengan dua alas lingkaran adalah...',
    options: ['Limas', 'Tabung', 'Prisma', 'Balok'],
    answer: 1,
    correctInfo: 'Benar. Tabung memiliki dua alas lingkaran.',
    wrongInfo: 'Salah. Limas/prisma/balok tidak memiliki dua alas lingkaran.',
  },
  {
    question: 'Luas permukaan balok adalah...',
    options: ['2(pl + pt + lt)', 'p × l × t', '6s²', 'πr²t'],
    answer: 0,
    correctInfo: 'Benar. Balok memiliki 3 pasang sisi: 2(pl + pt + lt).',
    wrongInfo: 'Salah. p × l × t adalah volume balok.',
  },
  {
    question: 'Volume limas segiempat adalah...',
    options: ['L alas × t', '1/3 × L alas × t', '2πr(r + t)', 's³'],
    answer: 1,
    correctInfo: 'Benar. Limas = 1/3 × luas alas × tinggi.',
    wrongInfo: 'Salah. Volume limas selalu 1/3 dari prisma sejenis.',
  },
  {
    question: 'Prisma segitiga memiliki alas berbentuk...',
    options: ['Lingkaran', 'Persegi', 'Segitiga', 'Trapesium'],
    answer: 2,
    correctInfo: 'Benar. Prisma segitiga beralas segitiga.',
    wrongInfo: 'Salah. Nama prisma mengikuti bentuk alasnya.',
  },
];

const quizContainer = document.getElementById('quiz-questions');
const submitBtn = document.getElementById('submit-quiz');
const resultBox = document.getElementById('quiz-result');
const STORAGE_KEY = 'logisferaProgress';
const TOTAL_LEVELS = 5;
const MIN_PASS_SCORE = 3;
const REMEDIAL_KEY = 'logisferaRemedial';
const MIN_PASS_PER_LEVEL = [3, 3, 4, 4, 4];

function defaultProgress() {
  return {
    levels: Array.from({ length: TOTAL_LEVELS }, (_, i) => ({
      status: i === 0 ? 'aktif' : 'terkunci',
    })),
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed.levels || !Array.isArray(parsed.levels)) return defaultProgress();
    return parsed;
  } catch {
    return defaultProgress();
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function loadRemedial() {
  try {
    const raw = localStorage.getItem(REMEDIAL_KEY);
    if (!raw) return Array(TOTAL_LEVELS).fill(false);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : Array(TOTAL_LEVELS).fill(false);
  } catch {
    return Array(TOTAL_LEVELS).fill(false);
  }
}

function saveRemedial(remedial) {
  localStorage.setItem(REMEDIAL_KEY, JSON.stringify(remedial));
}

if (quizContainer && submitBtn && resultBox) {
  quizContainer.innerHTML = questions
    .map((item, index) => {
      const options = item.options
        .map(
          (opt, i) =>
            `<label><input type="radio" name="q${index}" value="${i}" />${opt}</label>`
        )
        .join('');
      return `
        <div class="quiz-card">
          <h4>${index + 1}. ${item.question}</h4>
          <div class="quiz-options">${options}</div>
          <div class="calc-result" data-feedback="q${index}" style="display: none;"></div>
        </div>
      `;
    })
    .join('');

  quizContainer.addEventListener('change', (event) => {
    const target = event.target;
    if (!target || target.type !== 'radio') return;

    const match = target.name.match(/^q(\d+)$/);
    if (!match) return;
    const index = Number(match[1]);
    const item = questions[index];
    const feedback = quizContainer.querySelector(`[data-feedback="q${index}"]`);
    if (!item || !feedback) return;

    const isCorrect = Number(target.value) === item.answer;
    feedback.style.display = 'block';
    feedback.textContent = isCorrect ? item.correctInfo : item.wrongInfo;
  });

  submitBtn.addEventListener('click', () => {
    let score = 0;
    questions.forEach((item, index) => {
      const selected = document.querySelector(`input[name="q${index}"]:checked`);
      if (selected && Number(selected.value) === item.answer) {
        score += 1;
      }
    });

    resultBox.style.display = 'block';
    const progress = loadProgress();
    const activeIndex = progress.levels.findIndex((lvl) => lvl.status === 'aktif');
    const minScore = MIN_PASS_PER_LEVEL[activeIndex] ?? MIN_PASS_SCORE;
    const remedial = loadRemedial();

    if (score >= minScore) {
      resultBox.textContent = `Skor kamu: ${score} dari ${questions.length}. Kamu lulus! Level berikutnya terbuka.`;
      if (activeIndex !== -1) {
        progress.levels[activeIndex].status = 'selesai';
        if (progress.levels[activeIndex + 1]) {
          progress.levels[activeIndex + 1].status = 'aktif';
        }
        saveProgress(progress);
      }
      if (activeIndex !== -1) {
        remedial[activeIndex] = false;
        saveRemedial(remedial);
      }
    } else {
      resultBox.textContent = `Skor kamu: ${score} dari ${questions.length}. Belum lulus (minimal ${minScore}). Coba lagi ya!`;
      if (activeIndex !== -1) {
        remedial[activeIndex] = true;
        saveRemedial(remedial);
      }
    }
  });
}

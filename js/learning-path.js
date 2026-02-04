const items = document.querySelectorAll('.path-item[data-progress]');
const STORAGE_KEY = 'logisferaProgress';
const TOTAL_LEVELS = 5;
const REMEDIAL_KEY = 'logisferaRemedial';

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
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function ensureProgress() {
  const existing = loadProgress();
  if (!existing || !Array.isArray(existing.levels)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProgress()));
  }
}

function applyProgress() {
  const saved = loadProgress();
  if (!saved || !Array.isArray(saved.levels)) return;

  items.forEach((item, index) => {
    const level = saved.levels[index];
    if (!level) return;
    item.dataset.progress = level.status;
  });
}

function updateBadges() {
  items.forEach((item) => {
    const status = item.dataset.progress;
    const badge = item.querySelector('[data-progress-badge]');
    if (!badge) return;

    if (status === 'selesai') badge.textContent = '✓ Selesai';
    if (status === 'aktif') badge.textContent = '● Aktif';
    if (status === 'terkunci') badge.textContent = '🔒 Terkunci';
  });
}

function getRemedialFlags() {
  try {
    const raw = localStorage.getItem(REMEDIAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function updateRemedialBadges() {
  const remedial = getRemedialFlags();
  items.forEach((item, index) => {
    let badge = item.querySelector('[data-remedial-badge]');
    if (badge) {
      badge.remove();
    }
    if (remedial[index]) {
      badge = document.createElement('div');
      badge.className = 'badge remedial';
      badge.setAttribute('data-remedial-badge', 'true');
      badge.textContent = 'Remedial / Coba Lagi';
      const progressBadge = item.querySelector('[data-progress-badge]');
      if (progressBadge) {
        progressBadge.insertAdjacentElement('afterend', badge);
      } else {
        item.insertBefore(badge, item.querySelector('h3'));
      }
    }
  });
}

function resetProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProgress()));
  localStorage.removeItem(REMEDIAL_KEY);
  applyProgress();
  updateBadges();
  updateRemedialBadges();
}

ensureProgress();
applyProgress();
updateBadges();
updateRemedialBadges();

const resetButton = document.getElementById('reset-progress');
if (resetButton) {
  resetButton.addEventListener('click', resetProgress);
}

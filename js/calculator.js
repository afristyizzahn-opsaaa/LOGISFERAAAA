const inputsContainer = document.getElementById('inputs');
const shapeSelect = document.getElementById('shape');
const calcForm = document.getElementById('calc-form');
const resultBox = document.getElementById('calc-result');

const inputConfigs = {
  kubus: [
    { id: 's', label: 'Sisi (s)', placeholder: 'contoh: 5' },
  ],
  balok: [
    { id: 'p', label: 'Panjang (p)', placeholder: 'contoh: 10' },
    { id: 'l', label: 'Lebar (l)', placeholder: 'contoh: 6' },
    { id: 't', label: 'Tinggi (t)', placeholder: 'contoh: 4' },
  ],
  limas: [
    { id: 's', label: 'Sisi alas (s)', placeholder: 'contoh: 8' },
    { id: 't', label: 'Tinggi limas (t)', placeholder: 'contoh: 9' },
    { id: 'm', label: 'Sisi miring (m)', placeholder: 'contoh: 10' },
  ],
  tabung: [
    { id: 'r', label: 'Jari-jari (r)', placeholder: 'contoh: 7' },
    { id: 't', label: 'Tinggi (t)', placeholder: 'contoh: 12' },
  ],
  prisma: [
    { id: 'a', label: 'Sisi alas a', placeholder: 'contoh: 6' },
    { id: 'b', label: 'Sisi alas b', placeholder: 'contoh: 5' },
    { id: 'c', label: 'Sisi alas c', placeholder: 'contoh: 7' },
    { id: 't', label: 'Tinggi prisma (t)', placeholder: 'contoh: 10' },
  ],
};

function renderInputs(shape) {
  inputsContainer.innerHTML = inputConfigs[shape]
    .map(
      (input) => `
        <label>
          ${input.label}
          <input type="number" step="any" id="${input.id}" placeholder="${input.placeholder}" required />
        </label>
      `
    )
    .join('');
}

function getValues(shape) {
  const values = {};
  inputConfigs[shape].forEach((input) => {
    const field = document.getElementById(input.id);
    values[input.id] = field.value;
  });
  return values;
}

function validateValues(values) {
  const entries = Object.entries(values);
  const hasEmpty = entries.some(([, value]) => String(value).trim() === '');
  if (hasEmpty) {
    return { ok: false, message: 'Mohon isi semua input sebelum menghitung.' };
  }

  const numericValues = {};
  for (const [key, value] of entries) {
    const num = Number(value);
    if (Number.isNaN(num)) {
      return { ok: false, message: 'Input harus berupa angka.' };
    }
    if (num < 0) {
      return { ok: false, message: 'Nilai tidak boleh negatif.' };
    }
    numericValues[key] = num;
  }

  return { ok: true, values: numericValues };
}

function formatNumber(num) {
  if (!Number.isFinite(num)) return '0';
  return Number(num.toFixed(3));
}

function calculate(shape, values) {
  const pi = Math.PI;

  switch (shape) {
    case 'kubus': {
      const volume = values.s ** 3;
      const area = 6 * values.s ** 2;
      return { volume, area };
    }
    case 'balok': {
      const volume = values.p * values.l * values.t;
      const area = 2 * (values.p * values.l + values.p * values.t + values.l * values.t);
      return { volume, area };
    }
    case 'limas': {
      const volume = (values.s ** 2 * values.t) / 3;
      const area = values.s ** 2 + 2 * values.s * values.m;
      return { volume, area };
    }
    case 'tabung': {
      const volume = pi * values.r ** 2 * values.t;
      const area = 2 * pi * values.r * (values.r + values.t);
      return { volume, area };
    }
    case 'prisma': {
      const s = (values.a + values.b + values.c) / 2;
      const baseArea = Math.sqrt(s * (s - values.a) * (s - values.b) * (s - values.c));
      const volume = baseArea * values.t;
      const area = 2 * baseArea + (values.a + values.b + values.c) * values.t;
      return { volume, area };
    }
    default:
      return { volume: 0, area: 0 };
  }
}

if (shapeSelect && inputsContainer) {
  renderInputs(shapeSelect.value);

  shapeSelect.addEventListener('change', (event) => {
    renderInputs(event.target.value);
  });
}

if (calcForm) {
  calcForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const shape = shapeSelect.value;
    const rawValues = getValues(shape);
    const validation = validateValues(rawValues);
    if (!validation.ok) {
      resultBox.textContent = validation.message;
      return;
    }

    const { volume, area } = calculate(shape, validation.values);
    resultBox.textContent = `Volume: ${formatNumber(volume)} | Luas Permukaan: ${formatNumber(area)}`;
  });
}

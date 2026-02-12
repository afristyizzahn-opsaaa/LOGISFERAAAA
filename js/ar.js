const AR_GEOMETRY_MAP = {
  kubus: { primitive: 'box', width: 1, height: 1, depth: 1 },
  balok: { primitive: 'box', width: 1.4, height: 0.8, depth: 0.9 },
  limas: { primitive: 'cone', radiusBottom: 0.75, radiusTop: 0, height: 1.2, segmentsRadial: 4 },
  tabung: { primitive: 'cylinder', radius: 0.45, height: 1.2 },
  prisma: { primitive: 'cylinder', radius: 0.65, height: 1.1, segmentsRadial: 3 },
};

const SHAPE_LABEL_MAP = {
  kubus: 'Kubus',
  balok: 'Balok',
  limas: 'Limas Segiempat',
  tabung: 'Tabung',
  prisma: 'Prisma Segitiga',
};

function getAframeGeometry(name) {
  return AR_GEOMETRY_MAP[name] || AR_GEOMETRY_MAP.kubus;
}

function getShapeLabel(name) {
  return SHAPE_LABEL_MAP[name] || SHAPE_LABEL_MAP.kubus;
}

const arShape = document.getElementById('ar-shape');
const arSelect = document.getElementById('ar-shape-select');
const arControls = document.querySelectorAll('[data-rotate]');
const arScaleControls = document.querySelectorAll('[data-scale]');
const arMoveControls = document.querySelectorAll('[data-move]');
const arLabelToggle = document.querySelector('[data-label-toggle]');
const arFallback = document.getElementById('ar-fallback');

const rotation = { x: 0, y: 0, z: 0 };
const position = { x: 0, y: 0.5, z: 0 };
let scale = 1;
let labelVisible = false;
let labelEntity = null;

function applyShape(name) {
  if (!arShape) return;
  const config = getAframeGeometry(name);
  arShape.setAttribute('geometry', config);
  arShape.setAttribute('material', { color: '#ff8a3d', metalness: 0.1, roughness: 0.4 });
  updateLabel(name);
}

function setRotation() {
  if (!arShape) return;
  arShape.setAttribute('rotation', `${rotation.x} ${rotation.y} ${rotation.z}`);
}

function setTransform() {
  if (!arShape) return;
  arShape.setAttribute('position', `${position.x} ${position.y} ${position.z}`);
  arShape.setAttribute('scale', `${scale} ${scale} ${scale}`);
}

function resetRotation() {
  rotation.x = 0;
  rotation.y = 0;
  rotation.z = 0;
  setRotation();
}

function resetTransform() {
  position.x = 0;
  position.y = 0.5;
  position.z = 0;
  scale = 1;
  setTransform();
}

function updateLabel(name) {
  if (!arShape) return;
  if (!labelEntity) {
    labelEntity = document.createElement('a-entity');
    labelEntity.setAttribute('position', '0 0.85 0');
    arShape.appendChild(labelEntity);
  }
  labelEntity.setAttribute('text', {
    value: getShapeLabel(name),
    align: 'center',
    color: '#0b2b4b',
    width: 4,
  });
  labelEntity.setAttribute('visible', labelVisible);
}

if (arSelect) {
  const hash = window.location.hash.replace('#', '');
  if (hash) {
    arSelect.value = hash;
  }
  applyShape(arSelect.value);
  setTransform();

  arSelect.addEventListener('change', (event) => {
    applyShape(event.target.value);
  });
}

if (arControls.length) {
  arControls.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.rotate;
      if (action === 'x+') rotation.x += 15;
      if (action === 'x-') rotation.x -= 15;
      if (action === 'y+') rotation.y += 15;
      if (action === 'y-') rotation.y -= 15;
      if (action === 'reset') {
        resetRotation();
        resetTransform();
      }
      setRotation();
    });
  });
}

if (arScaleControls.length) {
  arScaleControls.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = btn.dataset.scale;
      if (dir === '+') scale = Math.min(scale + 0.1, 2);
      if (dir === '-') scale = Math.max(scale - 0.1, 0.4);
      setTransform();
    });
  });
}

if (arMoveControls.length) {
  arMoveControls.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = btn.dataset.move;
      if (dir === 'x+') position.x += 0.1;
      if (dir === 'x-') position.x -= 0.1;
      if (dir === 'y+') position.y += 0.1;
      if (dir === 'y-') position.y -= 0.1;
      if (dir === 'z+') position.z += 0.1;
      if (dir === 'z-') position.z -= 0.1;
      setTransform();
    });
  });
}

if (arLabelToggle) {
  arLabelToggle.addEventListener('click', () => {
    labelVisible = !labelVisible;
    updateLabel(arSelect ? arSelect.value : 'kubus');
  });
}

async function checkCameraPermission() {
  if (!arFallback) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    arFallback.textContent = 'Browser ini belum mendukung akses kamera untuk AR.';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach((track) => track.stop());
    arFallback.classList.add('hidden');
  } catch (error) {
    arFallback.classList.remove('hidden');
    if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')) {
      arFallback.textContent =
        'Akses kamera ditolak. Silakan izinkan kamera di browser agar AR bisa digunakan.';
    } else {
      arFallback.textContent = 'Kamera belum siap. Coba refresh atau periksa izin kamera.';
    }
  }
}

checkCameraPermission();

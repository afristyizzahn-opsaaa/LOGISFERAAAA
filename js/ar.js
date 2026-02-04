const arShape = document.getElementById('ar-shape');
const arSelect = document.getElementById('ar-shape-select');
const arControls = document.querySelectorAll('[data-rotate]');
const arFallback = document.getElementById('ar-fallback');

const shapes = {
  kubus: { primitive: 'box', width: 1, height: 1, depth: 1 },
  balok: { primitive: 'box', width: 1.4, height: 0.8, depth: 1 },
  limas: { primitive: 'cone', radiusBottom: 0.8, radiusTop: 0, height: 1.2, segmentsRadial: 4 },
  tabung: { primitive: 'cylinder', radius: 0.6, height: 1.2 },
  prisma: { primitive: 'cylinder', radius: 0.7, height: 1.2, segmentsRadial: 3 },
};

const rotation = { x: 0, y: 0, z: 0 };

function applyShape(name) {
  if (!arShape) return;
  const config = shapes[name] || shapes.kubus;
  arShape.setAttribute('geometry', config);
  arShape.setAttribute('material', { color: '#ff8a3d', metalness: 0.1, roughness: 0.4 });
}

function setRotation() {
  if (!arShape) return;
  arShape.setAttribute('rotation', `${rotation.x} ${rotation.y} ${rotation.z}`);
}

function resetRotation() {
  rotation.x = 0;
  rotation.y = 0;
  rotation.z = 0;
  setRotation();
}

if (arSelect) {
  const hash = window.location.hash.replace('#', '');
  if (hash && shapes[hash]) {
    arSelect.value = hash;
  }
  applyShape(arSelect.value);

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
      if (action === 'reset') resetRotation();
      setRotation();
    });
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

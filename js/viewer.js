import * as THREE from './lib/three.module.js';
import { OrbitControls } from './lib/OrbitControls.js';

import { createThreeGeometry } from './geometry/shapes.js';
import { createUnfoldController } from './geometry/unfold.js';

const container = document.getElementById('viewer-canvas');
const shapeSelect = document.getElementById('shape-select');
const toggleUnfold = document.getElementById('toggle-unfold');
const resetView = document.getElementById('reset-view');
const netView = document.getElementById('net-view');

if (container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f1f7ff');

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(2.2, 2, 2.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
  controls.mouseButtons = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN
};

  controls.enableDamping = true;
  controls.enableRotate = true;   // pastiin bisa rotate
controls.enableZoom = true;     // optional, boleh zoom
  controls.enablePan = false;
  controls.minDistance = 1.8;
  controls.maxDistance = 5;
  controls.target.set(0, 0, 0);
  controls.update();

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(3, 4, 2);
  scene.add(dir);

  let currentMesh = null;
  let currentShape = 'kubus';
  let cubeRig = null;
  let cubeUnfold = { isActive: false, toggle: () => {}, reset: () => {} };

  function createMaterial() {
    return new THREE.MeshStandardMaterial({
      color: '#ff8a3d',
      roughness: 0.35,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
  }

  function buildCubeRig(size = 1) {
    const group = new THREE.Group();
    const faceMaterial = createMaterial();
    const plane = new THREE.PlaneGeometry(size, size);

    const top = new THREE.Mesh(plane, faceMaterial);
    top.rotation.x = -Math.PI / 2;
    top.position.y = size / 2;
    group.add(top);

    const pivots = {};
    function addSide(name, pivotPos, axis, foldedRotation) {
      const pivot = new THREE.Group();
      pivot.position.copy(pivotPos);
      const face = new THREE.Mesh(plane, faceMaterial);
      face.position.y = -size / 2;
      pivot.add(face);
      group.add(pivot);
      pivots[name] = { pivot, axis, foldedRotation, face };
    }

    addSide('front', new THREE.Vector3(0, size / 2, size / 2), 'x', -Math.PI / 2);
    addSide('back', new THREE.Vector3(0, size / 2, -size / 2), 'x', Math.PI / 2);
    addSide('right', new THREE.Vector3(size / 2, size / 2, 0), 'z', Math.PI / 2);
    addSide('left', new THREE.Vector3(-size / 2, size / 2, 0), 'z', -Math.PI / 2);

    const bottomPivot = new THREE.Group();
    bottomPivot.position.set(0, -size / 2, -size / 2);
    const bottom = new THREE.Mesh(plane, faceMaterial);
    bottom.position.y = -size / 2;
    bottomPivot.add(bottom);
    pivots.bottom = { pivot: bottomPivot, axis: 'x', foldedRotation: Math.PI };
    pivots.back.pivot.add(bottomPivot);

    return { group, pivots };
  }

  function createCubeUnfoldController(rig) {
    let progress = 0;
    let target = 0;
    let animating = false;
    const duration = 400;

    function setRotationForPivot(pivot, axis, angle) {
      if (axis === 'x') pivot.rotation.x = angle;
      if (axis === 'z') pivot.rotation.z = angle;
    }

    function apply(progressValue) {
      Object.values(rig.pivots).forEach(({ pivot, axis, foldedRotation }) => {
        const angle = foldedRotation * (1 - progressValue);
        setRotationForPivot(pivot, axis, angle);
      });
    }

    function animate() {
      if (!animating) return;
      const step = 16 / duration;
      if (progress < target) {
        progress = Math.min(progress + step, target);
      } else {
        progress = Math.max(progress - step, target);
      }
      apply(progress);
      if (progress === target) {
        animating = false;
      } else {
        requestAnimationFrame(animate);
      }
    }

    apply(progress);

    return {
      toggle() {
        target = target === 1 ? 0 : 1;
        animating = true;
        requestAnimationFrame(animate);
      },
      reset() {
        target = 0;
        progress = 0;
        apply(progress);
      },
      setFolded() {
        target = 0;
        progress = 0;
        apply(progress);
      },
    };
  }

  function createShape(name) {
if (name === 'kubus') {
  const size = 1;
  cubeRig = buildCubeRig(size);
  cubeUnfold = createCubeUnfoldController(cubeRig);
  return cubeRig.group;
}
    const known = ['balok', 'limas', 'tabung', 'prisma'];
    if (!known.includes(name)) {
      const geometry = new THREE.BoxGeometry(1, 1, 1);
      return new THREE.Mesh(geometry, createMaterial());
    }
    const geometry = createThreeGeometry(name, THREE);
    return new THREE.Mesh(geometry, createMaterial());
  }

  function disposeObject(object) {
    object.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => mat.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }

  function setShape(name) {
    if (currentMesh) {
      scene.remove(currentMesh);
      disposeObject(currentMesh);
    }
    currentShape = name;
    currentMesh = createShape(name);
    scene.add(currentMesh);
    if (toggleUnfold) {
      toggleUnfold.textContent = 'Unfold Jaring';
    }
if (name === 'kubus') {
  // 1. paksa kubus balik ke folded
  cubeUnfold.setFolded();

  // 2. reset rotasi group (INI YANG HILANG)
  currentMesh.rotation.set(0, 0, 0);

  // 3. pastikan SVG net mati
  if (netView) {
    netView.style.display = 'none';
    netView.classList.remove('active');
  }

  // 4. pastikan canvas tampil
  container.classList.remove('viewer-hidden');
}

    if (name !== 'kubus' && netView) {
      netView.style.display = 'none';
      netView.classList.remove('active');
    }
    if (name !== 'kubus') {
      unfoldController.reset();
      container.classList.remove('viewer-hidden');
    }
  }

  function setNet(name) {
    if (!netView || name === 'kubus') return;
    netView.querySelectorAll('svg').forEach((svg) => {
      svg.style.display = svg.dataset.net === name ? 'block' : 'none';
    });
  }

  function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    const width = rect.width || 320;
    const height = rect.height || 320;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  resize();
  window.addEventListener('resize', resize);

  const unfoldController = createUnfoldController({
    container,
    netView,
    toggleButton: toggleUnfold,
  });

  if (shapeSelect) {
    const hash = window.location.hash.replace('#', '');
    if (hash && shapeSelect.querySelector(`option[value="${hash}"]`)) {
      shapeSelect.value = hash;
    }
    setShape(shapeSelect.value);
    setNet(shapeSelect.value);

    shapeSelect.addEventListener('change', (event) => {
      setShape(event.target.value);
      setNet(event.target.value);
    });
  } else {
    setShape('kubus');
    setNet('kubus');
  }

  if (toggleUnfold) {
    toggleUnfold.addEventListener('click', () => {
      if (currentShape === 'kubus') {
        if (netView) {
          netView.style.display = 'none';
          netView.classList.remove('active');
        }
        container.classList.remove('viewer-hidden');
        cubeUnfold.toggle();
        toggleUnfold.textContent = toggleUnfold.textContent === 'Unfold Jaring' ? 'Kembali ke 3D' : 'Unfold Jaring';
      } else {
        unfoldController.toggle();
      }
    });
  }

  if (resetView) {
    resetView.addEventListener('click', () => {
      controls.reset();
      camera.position.set(2.2, 2, 2.8);

      if (currentShape === 'kubus') {
        cubeUnfold.reset();
        currentMesh.rotation.set(0, 0, 0);
        
        if (toggleUnfold) toggleUnfold.textContent = 'Unfold Jaring';
      } else {
        unfoldController.reset();
      }
    });
  }

  animate();
}

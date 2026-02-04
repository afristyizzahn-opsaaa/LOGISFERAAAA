import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const container = document.getElementById('viewer-canvas');
const shapeSelect = document.getElementById('shape-select');
const toggleUnfold = document.getElementById('toggle-unfold');
const resetView = document.getElementById('reset-view');
const netView = document.getElementById('net-view');

if (container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f1f7ff');

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(2.2, 2, 2.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 1.8;
  controls.maxDistance = 5;

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(3, 4, 2);
  scene.add(dir);

  let currentMesh = null;

  function createMaterial() {
    return new THREE.MeshStandardMaterial({ color: '#ff8a3d', roughness: 0.4, metalness: 0.1 });
  }

  function createShape(name) {
    let geometry = null;
    switch (name) {
      case 'kubus':
        geometry = new THREE.BoxGeometry(1, 1, 1);
        break;
      case 'balok':
        geometry = new THREE.BoxGeometry(1.5, 0.9, 1.1);
        break;
      case 'limas':
        geometry = new THREE.ConeGeometry(0.8, 1.2, 4);
        break;
      case 'tabung':
        geometry = new THREE.CylinderGeometry(0.6, 0.6, 1.3, 32);
        break;
      case 'prisma':
        geometry = new THREE.CylinderGeometry(0.7, 0.7, 1.2, 3);
        break;
      default:
        geometry = new THREE.BoxGeometry(1, 1, 1);
    }

    const mesh = new THREE.Mesh(geometry, createMaterial());
    return mesh;
  }

  function setShape(name) {
    if (currentMesh) {
      scene.remove(currentMesh);
      currentMesh.geometry.dispose();
      currentMesh.material.dispose();
    }
    currentMesh = createShape(name);
    scene.add(currentMesh);
  }

  function setNet(name) {
    if (!netView) return;
    netView.querySelectorAll('svg').forEach((svg) => {
      svg.style.display = svg.dataset.net === name ? 'block' : 'none';
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    if (currentMesh) {
      currentMesh.rotation.y += 0.005;
    }
    controls.update();
    renderer.render(scene, camera);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener('resize', resize);

  let isUnfold = false;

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
  }

  if (toggleUnfold) {
    toggleUnfold.addEventListener('click', () => {
      isUnfold = !isUnfold;
      if (isUnfold) {
        container.style.display = 'none';
        netView.classList.add('active');
        toggleUnfold.textContent = 'Kembali ke 3D';
      } else {
        container.style.display = 'block';
        netView.classList.remove('active');
        toggleUnfold.textContent = 'Unfold Jaring';
      }
    });
  }

  if (resetView) {
    resetView.addEventListener('click', () => {
      controls.reset();
      camera.position.set(2.2, 2, 2.8);
    });
  }

  animate();
}

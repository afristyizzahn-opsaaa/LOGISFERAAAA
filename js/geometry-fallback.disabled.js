import * as THREE from './lib/three.module.js';
import { OrbitControls } from './lib/OrbitControls.js';

const container = document.getElementById('viewer-canvas');

function renderFallbackCube() {
  if (!container) return;
  if (container.querySelector('canvas')) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f1f7ff');

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(2, 2, 2.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(container.clientWidth || 320, container.clientHeight || 320);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(3, 4, 2);
  scene.add(dir);

  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({ color: '#ff8a3d' });
  const cube = new THREE.Mesh(geometry, material);
  scene.add(cube);

  renderer.render(scene, camera);
}

// Fallback should be triggered manually only if main viewer fails
window.renderGeometryFallback = renderFallbackCube;

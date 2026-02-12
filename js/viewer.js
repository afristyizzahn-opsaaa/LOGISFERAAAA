import * as THREE from './lib/three.module.js';
import { OrbitControls } from './lib/OrbitControls.js';

/* =========================
   CUBE SIZE (SATU SUMBER)
========================= */
let sideLength = 1;

/* =========================
   SCENE & CAMERA
========================= */
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(2, 2, 3);
camera.lookAt(0, 0, 0);


/* =========================
   RENDERER
========================= */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000);
document.body.appendChild(renderer.domElement);

console.log('Renderer OK', renderer.domElement);

/* =========================
   TOOLTIP
========================= */
const tooltip = document.createElement('div');
tooltip.style.position = 'fixed';
tooltip.style.padding = '6px 10px';
tooltip.style.background = 'rgba(0,0,0,0.7)';
tooltip.style.color = '#fff';
tooltip.style.borderRadius = '6px';
tooltip.style.fontSize = '12px';
tooltip.style.pointerEvents = 'none';
tooltip.style.display = 'none';
document.body.appendChild(tooltip);
tooltip.style.zIndex = '10';


// slider ukuran sisi
const sliderWrap = document.createElement('div');
sliderWrap.style.position = 'fixed';
sliderWrap.style.left = '12px';
sliderWrap.style.bottom = '12px';
sliderWrap.style.background = 'rgba(0,0,0,0.7)';
sliderWrap.style.padding = '10px';
sliderWrap.style.borderRadius = '8px';
sliderWrap.style.color = '#fff';
sliderWrap.style.fontSize = '12px';
sliderWrap.style.zIndex = '10';

sliderWrap.innerHTML = `
  <label>
    panjang sisi:
    <input id="sizeSlider" type="range" min="0.5" max="3" step="0.1" value="1" />
    <span id="sizeValue">1</span>
  </label>
`;
document.body.appendChild(sliderWrap);

const sizeSlider = sliderWrap.querySelector('#sizeSlider');
const sizeValue = sliderWrap.querySelector('#sizeValue');

// aktifkan slider ke ukuran faces
sizeSlider.addEventListener('input', (e) => {
  updateFacesSize(parseFloat(e.target.value));
});

// panel info tetap
const infoPanel = document.createElement('div');
infoPanel.style.position = 'fixed';
infoPanel.style.right = '12px';
infoPanel.style.top = '12px';
infoPanel.style.width = '180px';
infoPanel.style.background = 'rgba(0,0,0,0.75)';
infoPanel.style.color = '#fff';
infoPanel.style.padding = '12px';
infoPanel.style.borderRadius = '10px';
infoPanel.style.fontSize = '12px';
infoPanel.style.zIndex = '10';
infoPanel.innerHTML = `
  <strong>Info Sisi</strong>
  <hr style="border-color:#444"/>
  <div>klik sisi kubus</div>
`;
document.body.appendChild(infoPanel);

/* =========================
   MATERIAL PER SISI
========================= */
const materials = [
  new THREE.MeshBasicMaterial({ color: 0xff5555 }), // kanan
  new THREE.MeshBasicMaterial({ color: 0x55ff55 }), // kiri
  new THREE.MeshBasicMaterial({ color: 0x5555ff }), // atas
  new THREE.MeshBasicMaterial({ color: 0xffff55 }), // bawah
  new THREE.MeshBasicMaterial({ color: 0xff55ff }), // depan
  new THREE.MeshBasicMaterial({ color: 0x55ffff })  // belakang
];

// simpan warna awal tiap sisi
const baseColors = [
  0xff5555, // kanan
  0x55ff55, // kiri
  0x5555ff, // atas
  0xffff55, // bawah
  0xff55ff, // depan
  0x55ffff  // belakang
];


/* =========================
   GEOMETRY & CUBE (SATU KALI)
========================= */
// group utama kubus
const cubeGroup = new THREE.Group();
scene.add(cubeGroup);

// helper buat satu sisi
function makeFace(material) {
  const geo = new THREE.PlaneGeometry(sideLength, sideLength);
  return new THREE.Mesh(geo, material);
}

// buat 6 sisi (kanan, kiri, atas, bawah, depan, belakang)
const faces = materials.map(m => makeFace(m));

// posisi folded (kubus utuh)
faces[0].position.set( sideLength/2, 0, 0);
faces[0].rotation.y =  Math.PI/2;

faces[1].position.set(-sideLength/2, 0, 0);
faces[1].rotation.y = -Math.PI/2;

faces[2].position.set(0,  sideLength/2, 0);
faces[2].rotation.x = -Math.PI/2;

faces[3].position.set(0, -sideLength/2, 0);
faces[3].rotation.x =  Math.PI/2;

faces[4].position.set(0, 0,  sideLength/2);

faces[5].position.set(0, 0, -sideLength/2);
faces[5].rotation.y =  Math.PI;

// masukkan ke group
faces.forEach(face => cubeGroup.add(face));

// simpan posisi & rotasi awal (folded)
const foldedTransforms = faces.map(f => ({
  position: f.position.clone(),
  rotation: f.rotation.clone()
}));

// state unfold
let isUnfolded = false;

// target posisi unfold
const unfoldTransforms = [
  { pos: [ sideLength, 0, 0], rot: [0, 0, 0] },    // kanan
  { pos: [-sideLength, 0, 0], rot: [0, 0, 0] },    // kiri
  { pos: [0,  sideLength, 0], rot: [0, 0, 0] },    // atas
  { pos: [0, -sideLength, 0], rot: [0, 0, 0] },    // bawah
  { pos: [0, 0, 0],           rot: [0, 0, 0] },    // depan (pusat)
  { pos: [0, -2 * sideLength, 0], rot: [0, 0, 0] }
];


function animateUnfold() {
  faces.forEach((face, i) => {
    const target = isUnfolded
      ? unfoldTransforms[i]
      : foldedTransforms[i];

    // posisi
    face.position.lerp(
      isUnfolded
        ? new THREE.Vector3(...target.pos)
        : target.position,
      0.15
    );

    // rotasi
    face.rotation.x = THREE.MathUtils.lerp(
      face.rotation.x,
      isUnfolded ? target.rot[0] : target.rotation.x,
      0.15
    );
    face.rotation.y = THREE.MathUtils.lerp(
      face.rotation.y,
      isUnfolded ? target.rot[1] : target.rotation.y,
      0.15
    );
    face.rotation.z = THREE.MathUtils.lerp(
      face.rotation.z,
      isUnfolded ? target.rot[2] : target.rotation.z,
      0.15
    );
  });
}

/* =========================
   NAMA SISI
========================= */
const faceNames = [
  'kanan',
  'kiri',
  'atas',
  'bawah',
  'depan',
  'belakang'
];

function resetFaceColors() {
  materials.forEach((mat, i) => {
    mat.color.set(baseColors[i]);
  });
}

/* =========================
   ORBIT CONTROLS
   ========================= */
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true;
controls.enablePan = false;

/* =========================
   RAYCASTER
========================= */
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(faces);

  if (intersects.length > 0) {
    // plane yang diklik
    const faceMesh = intersects[0].object;
    const faceIndex = faces.indexOf(faceMesh);
    const name = faceNames[faceIndex];

    const area = sideLength * sideLength;
    const volume = sideLength ** 3;

    // reset semua warna
    resetFaceColors();

    // highlight sisi terpilih
    materials[faceIndex].color.set(0xffffff);

    // tooltip
    tooltip.innerHTML = `
      <strong>sisi ${name}</strong><br/>
      luas = ${area}
    `;
    tooltip.style.left = `${event.clientX + 10}px`;
    tooltip.style.top = `${event.clientY + 10}px`;
    tooltip.style.display = 'block';

    // panel info tetap
    infoPanel.innerHTML = `
      <strong>Info Sisi</strong>
      <hr style="border-color:#444"/>
      <div><b>Sisi:</b> ${name}</div>
      <div><b>Panjang sisi:</b> ${sideLength}</div>
      <div><b>Luas sisi:</b> ${area}</div>
      <div><b>Volume kubus:</b> ${volume}</div>
    `;
  } else {
    tooltip.style.display = 'none';
  }
});


window.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(faces);

  if (intersects.length > 0) {
    const faceMesh = intersects[0].object;
    const faceIndex = faces.indexOf(faceMesh);
    const name = faceNames[faceIndex];
    const area = sideLength * sideLength;

    tooltip.innerHTML = `
      <strong>sisi ${name}</strong><br/>
      luas = ${area}
    `;
    tooltip.style.left = `${event.clientX + 12}px`;
    tooltip.style.top = `${event.clientY + 12}px`;
    tooltip.style.display = 'block';
  } else {
    tooltip.style.display = 'none';
  }
});


/* =========================
   UNFOLD BUTTON 
========================= */
const unfoldBtn = document.createElement('button');
unfoldBtn.textContent = 'Unfold';
unfoldBtn.style.position = 'fixed';
unfoldBtn.style.left = '12px';
unfoldBtn.style.top = '12px';
unfoldBtn.style.zIndex = '10';
document.body.appendChild(unfoldBtn);

unfoldBtn.onclick = () => {
  isUnfolded = !isUnfolded;
  unfoldBtn.textContent = isUnfolded ? 'Fold' : 'Unfold';
};

/* =========================
   RESIZE
========================= */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* =========================
   ANIMATE
========================= */
function animate() {
  requestAnimationFrame(animate);
  animateUnfold();
  controls.update();
  renderer.render(scene, camera);
}

animate();

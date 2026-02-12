import * as THREE from '../lib/three.module.js';

export function createCube() {
  const size = 1;
  const half = size / 2;

  const cubeRoot = new THREE.Group();
  cubeRoot.name = 'CubeRoot';

  const material = new THREE.MeshStandardMaterial({
    color: 0x8b4513,
    side: THREE.DoubleSide
  });

  // create a plane mesh (plane lies in XY, normal +Z)
  function makeMesh(name) {
    const geo = new THREE.PlaneGeometry(size, size);
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    return mesh;
  }

  // FRONT (anchor pivot kept at cube center)
  const front = new THREE.Group();
  front.name = 'front';
  const frontMesh = makeMesh('frontMesh');
  frontMesh.position.set(0, 0, half); // face center at +Z
  front.add(frontMesh);
  cubeRoot.add(front);

  // TOP (hinge along front top edge) - parented to front
  const top = new THREE.Group();
  top.name = 'top';
  top.position.set(0, half, half); // hinge at (0, +half, +half)
  const topMesh = makeMesh('topMesh');
  topMesh.position.set(0, 0, -half); // mesh center relative to hinge
  topMesh.rotation.x = -Math.PI / 2; // normal -> +Y
  top.add(topMesh);
  front.add(top);

  // BOTTOM (hinge along front bottom edge) - parented to front
  const bottom = new THREE.Group();
  bottom.name = 'bottom';
  bottom.position.set(0, -half, half); // hinge at (0, -half, +half)
  const bottomMesh = makeMesh('bottomMesh');
  bottomMesh.position.set(0, 0, -half);
  bottomMesh.rotation.x = Math.PI / 2; // normal -> -Y
  bottom.add(bottomMesh);
  front.add(bottom);

  // LEFT (hinge along front left edge) - parented to front
  const left = new THREE.Group();
  left.name = 'left';
  left.position.set(-half, 0, half); // hinge at (-half, 0, +half)
  const leftMesh = makeMesh('leftMesh');
  leftMesh.position.set(0, 0, -half);
  leftMesh.rotation.y = -Math.PI / 2; // normal -> -X
  left.add(leftMesh);
  front.add(left);

  // RIGHT (hinge along front right edge) - parented to front
  const right = new THREE.Group();
  right.name = 'right';
  right.position.set(half, 0, half); // hinge at (+half, 0, +half)
  const rightMesh = makeMesh('rightMesh');
  rightMesh.position.set(0, 0, -half);
  rightMesh.rotation.y = Math.PI / 2; // normal -> +X
  right.add(rightMesh);
  front.add(right);

  // BACK (hinge attached to bottom's back edge so net stays connected)
  const back = new THREE.Group();
  back.name = 'back';
  // bottom pivot is at (0, -half, +half). Back hinge global should be (0, -half, -half).
  // So relative to bottom pivot it's (0, 0, -size).
  back.position.set(0, 0, -size);
  const backMesh = makeMesh('backMesh');
  backMesh.position.set(0, half, 0); // hinge->center relative vector
  backMesh.rotation.y = Math.PI; // normal -> -Z
  back.add(backMesh);
  bottom.add(back); // parent back to bottom to keep connectivity

  return {
    cubeRoot,
    faces: { front, back, right, left, top, bottom }
  };
}

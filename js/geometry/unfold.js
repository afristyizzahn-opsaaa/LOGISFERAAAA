export function unfoldCube(faces) {
  faces.right.rotation.y = 0;
  faces.left.rotation.y = 0;
  faces.top.rotation.x = 0;
  faces.bottom.rotation.x = 0;
}

export function foldCube(faces) {
  faces.right.rotation.y = -Math.PI / 2;
  faces.left.rotation.y = Math.PI / 2;
  faces.top.rotation.x = Math.PI / 2;
  faces.bottom.rotation.x = -Math.PI / 2;
}

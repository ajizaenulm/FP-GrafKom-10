// Transformasi objek terpisah dari perubahan kamera.
export function rotateObject(object, axis, radians) {
  if (!['x', 'y', 'z'].includes(axis)) throw new Error('Sumbu rotasi tidak valid.');
  object.rotation[axis] += radians;
}

export function scaleObject(object, factor) {
  object.scale.setScalar(Math.min(2, Math.max(0.5, factor)));
}

export function translateObject(object, x, y, z) {
  object.position.set(x, y, z);
}

export function resetObject(object) {
  object.position.set(0, 0, 0);
  object.rotation.set(0, 0, 0);
  object.scale.set(1, 1, 1);
}

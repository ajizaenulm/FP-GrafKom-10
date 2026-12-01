import { TrackballControls } from 'three/addons/controls/TrackballControls.js';

export function createControls(camera, element) {
  const controls = new TrackballControls(camera, element);
  controls.rotateSpeed = 2;
  controls.zoomSpeed = 1.2;
  controls.minDistance = 1;
  controls.maxDistance = 10;
  controls.noPan = true;
  return controls;
}

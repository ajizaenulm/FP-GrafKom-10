import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DEFAULT_CAMERA_POSITION, DEFAULT_CAMERA_TARGET } from "./scene.js";

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function createControls(camera, domElement) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 1.25;
  controls.maxDistance = 6.2;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI - 0.12;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.6;
  controls.target.copy(DEFAULT_CAMERA_TARGET);
  controls.update();

  const offset = new THREE.Vector3();
  const spherical = new THREE.Spherical();

  function rotateBy(yaw = 0, pitch = 0) {
    offset.copy(camera.position).sub(controls.target);
    spherical.setFromVector3(offset);
    spherical.theta += yaw;
    spherical.phi = THREE.MathUtils.clamp(
      spherical.phi + pitch,
      controls.minPolarAngle,
      controls.maxPolarAngle
    );
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
    camera.lookAt(controls.target);
    controls.update();
  }

  function zoomBy(factor) {
    offset.copy(camera.position).sub(controls.target);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      controls.minDistance,
      controls.maxDistance
    );
    if (currentDist > 0.0001) {
      offset.multiplyScalar(nextDist / currentDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    }
  }

  function zoomIn() {
    zoomBy(0.85);
  }

  function zoomOut() {
    zoomBy(1.18);
  }

  function setAutoRotate(enabled) {
    if (enabled && prefersReducedMotion()) {
      controls.autoRotate = false;
      return false;
    }
    controls.autoRotate = Boolean(enabled);
    return controls.autoRotate;
  }

  function resetView() {
    controls.autoRotate = false;
    camera.position.copy(DEFAULT_CAMERA_POSITION);
    controls.target.copy(DEFAULT_CAMERA_TARGET);
    camera.lookAt(DEFAULT_CAMERA_TARGET);
    controls.update();
  }

  function update() {
    controls.update();
  }

  function dispose() {
    controls.dispose();
  }

  return {
    controls,
    rotateBy,
    zoomIn,
    zoomOut,
    setAutoRotate,
    resetView,
    update,
    dispose
  };
}

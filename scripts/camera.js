import * as THREE from "three";

export function createCameraController(camera, element) {
  const target = new THREE.Vector3(0, 1.55, 0);
  const presets = {
    home:      { radius: 8.6, yaw: 0.14,  pitch: 0.14 },
    studio:    { radius: 6.4, yaw: 0.42,  pitch: 0.22 },
    journal:   { radius: 7.2, yaw: -0.34, pitch: 0.16 },
    around:    { radius: 6.2, yaw: -0.52, pitch: 0.12 },
    frequency: { radius: 6.8, yaw: 0.28,  pitch: 0.26 },
    about:     { radius: 7.4, yaw: 0.0,   pitch: 0.18 }
  };

  let goal = { ...presets.home };
  let curr = { ...presets.home };
  let drag = false;
  let lastX = 0;
  let lastY = 0;
  let hoverYaw = 0;
  let hoverPitch = 0;
  let entered = false;

  element.addEventListener("pointerdown", (e) => {
    drag = true;
    lastX = e.clientX;
    lastY = e.clientY;
    element.classList.add("dragging");
  });

  window.addEventListener("pointerup", () => {
    drag = false;
    element.classList.remove("dragging");
  });

  element.addEventListener("pointermove", (e) => {
    const r = element.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;

    if (!drag) {
      hoverYaw = -nx * 0.14;
      hoverPitch = THREE.MathUtils.clamp(-ny * 0.08, -0.1, 0.12);
      return;
    }

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    goal.yaw = THREE.MathUtils.clamp(goal.yaw - dx * 0.0065, -0.95, 0.95);
    goal.pitch = THREE.MathUtils.clamp(goal.pitch + dy * 0.005, -0.05, 0.58);
  });

  element.addEventListener("wheel", (e) => {
    e.preventDefault();
    goal.radius = THREE.MathUtils.clamp(goal.radius + e.deltaY * 0.005, 4.6, 12.5);
  }, { passive: false });

  function update(time) {
    const ease = drag ? 0.18 : 0.06;
    curr.radius = THREE.MathUtils.lerp(curr.radius, goal.radius, ease);
    curr.yaw = THREE.MathUtils.lerp(curr.yaw, goal.yaw + hoverYaw, ease);
    curr.pitch = THREE.MathUtils.lerp(curr.pitch, goal.pitch + hoverPitch, ease);

    const breath = entered ? 0.08 : 0.035;
    const yaw = curr.yaw + Math.sin(time * 0.00035) * breath;
    const pitch = curr.pitch;

    const cosP = Math.cos(pitch);
    camera.position.set(
      target.x + Math.sin(yaw) * cosP * curr.radius,
      target.y + Math.sin(pitch) * curr.radius,
      target.z + Math.cos(yaw) * cosP * curr.radius
    );
    camera.lookAt(target);
  }

  function enter() {
    entered = true;
    goal = { radius: 7.4, yaw: 0.1, pitch: 0.15 };
  }

  function focus(key) {
    entered = true;
    goal = { ...(presets[key] || presets.home) };
  }

  return { update, enter, focus };
}

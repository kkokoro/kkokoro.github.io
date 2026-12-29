import { createWorld } from "./world.js";
import { ZONES } from "./zones.js";

const canvas = document.querySelector("#worldCanvas");
const zoneLabel = document.querySelector("#zoneLabel");
const inspector = document.querySelector("#inspector");
const dockButtons = [...document.querySelectorAll(".hud-dock button")];

const world = createWorld(canvas);

function goToZone(index) {
  const z = ZONES[index] ?? ZONES[0];
  world.setZone(index);
  zoneLabel.textContent = z.name;
  dockButtons.forEach((b, i) => b.classList.toggle("active", i === index));
}

dockButtons.forEach((btn) => {
  btn.addEventListener("click", () => goToZone(Number(btn.dataset.zone)));
});

document.querySelector("#resetCam").addEventListener("click", () => {
  goToZone(0);
  inspector.hidden = true;
});

document.querySelector("#closeInspector").addEventListener("click", () => {
  inspector.hidden = true;
});

canvas.addEventListener("click", (e) => {
  const hit = world.pick(e.clientX, e.clientY);
  if (!hit) return;
  document.querySelector("#inspectorTag").textContent = hit.zone.tag;
  document.querySelector("#inspectorTitle").textContent = hit.label;
  document.querySelector("#inspectorBody").textContent = hit.zone.body;
  inspector.hidden = false;
});

addEventListener("resize", world.resize);

function frame(t) {
  world.update(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

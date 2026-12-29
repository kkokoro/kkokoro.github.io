import { createWorld } from "./world.js";
import { ZONES } from "./zones.js";
import { createIdleController } from "./idle.js";
import { createCats } from "./cats.js";

const canvas = document.querySelector("#worldCanvas");
const zoneLabel = document.querySelector("#zoneLabel");
const inspector = document.querySelector("#inspector");
const dockButtons = [...document.querySelectorAll(".hud-dock button")];
const iSlot = document.querySelector("#iSlot");
const streetLamp = document.querySelector("#streetLamp");
const resetCamBtn = document.querySelector("#resetCam");

const world = createWorld(canvas);
const idle = createIdleController(8000);
const cats = createCats(document.querySelector("#catLayer"), idle);

let overview = false;

function positionStreetLamp() {
  if (!iSlot || !streetLamp) return;
  const rect = iSlot.getBoundingClientRect();
  const top = rect.top + rect.height * 0.24;
  streetLamp.style.left = `${rect.left + rect.width / 2}px`;
  streetLamp.style.top = `${top}px`;
  streetLamp.style.height = `${Math.max(120, innerHeight - top + 10)}px`;
}

function goToZone(index) {
  const z = ZONES[index] ?? ZONES[0];
  overview = false;
  resetCamBtn.textContent = "Overview";
  world.setZone(index, { overview: false });
  zoneLabel.textContent = z.name;
  dockButtons.forEach((b, i) => b.classList.toggle("active", i === index));
}

dockButtons.forEach((btn) => {
  btn.addEventListener("click", () => goToZone(Number(btn.dataset.zone)));
});

resetCamBtn.addEventListener("click", () => {
  overview = !overview;
  const activeIdx = dockButtons.findIndex((b) => b.classList.contains("active"));
  world.setZone(Math.max(0, activeIdx), { overview });
  resetCamBtn.textContent = overview ? "Street Cam" : "Overview";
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

addEventListener("resize", () => {
  world.resize();
  positionStreetLamp();
});
document.fonts?.ready.then(positionStreetLamp);
positionStreetLamp();

let last = performance.now();
function frame(t) {
  const dt = Math.min((t - last) / 1000, 0.05);
  last = t;
  try { world.update(t); } catch (err) { console.error(err); }
  try { cats.update(dt); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const intro = document.getElementById("intro");
const main = document.getElementById("main");
const door = document.getElementById("enterButton");
const skip = document.getElementById("skipIntro");
const coffeeTransition = document.getElementById("coffeeTransition");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function enterSite() {
  if (intro.classList.contains("is-leaving")) return;
  if (reducedMotion) {
    intro.hidden = true;
    main.hidden = false;
    window.scrollTo(0, 0);
    return;
  }
  door.classList.add("is-open");
  window.setTimeout(() => {
    intro.classList.add("is-leaving");
    window.setTimeout(() => {
      intro.hidden = true;
      main.hidden = false;
      window.scrollTo(0, 0);
      observeReveals();
    }, 550);
  }, 520);
}

door.addEventListener("click", enterSite);
skip.addEventListener("click", enterSite);

// Reveal editorial images and entries gently as they enter the viewport.
let revealObserver;
function observeReveals() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reducedMotion) {
    items.forEach(item => item.classList.add("visible"));
    return;
  }
  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(item => revealObserver.observe(item));
}

// A small coffee-ring wipe when navigating between internal sections.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target || main.hidden || reducedMotion) return;
    event.preventDefault();
    coffeeTransition.classList.add("active");
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => coffeeTransition.classList.remove("active"), 550);
    }, 180);
    closeMobileMenu();
  });
});

const menuToggle = document.getElementById("menuToggle");
const nav = document.querySelector(".main-nav");
function closeMobileMenu() {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "MENU +";
}
menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "CLOSE −" : "MENU +";
});

// Salem's tiny tail/ear movement is intentionally rare and subtle.
const sleepingCat = document.querySelector(".cat-sleep");
if (sleepingCat && !reducedMotion) {
  window.setInterval(() => {
    sleepingCat.classList.add("cat-stir");
    window.setTimeout(() => sleepingCat.classList.remove("cat-stir"), 900);
  }, 18000);
}

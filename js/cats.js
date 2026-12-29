function createCatMarkup(id, label, bodyColors, headColors, eyeColor, ruffMarkup = "") {
  return `
    <div class="cat-actor" id="${id}" role="button" tabindex="0" aria-label="${label}">
      <div class="cat-shadow"></div>
      <div class="cat-bubble">meow!</div>
      <div class="zzz-wrap"><span class="zzz zzz-1">z</span><span class="zzz zzz-2">z</span><span class="zzz zzz-3">Z</span></div>
      <div class="cat-flip">
        <svg class="cat-svg" viewBox="0 0 140 96">
          <defs>
            <radialGradient id="${id}Body" cx="40%" cy="30%" r="72%">
              <stop offset="0%" stop-color="${bodyColors[0]}"/><stop offset="50%" stop-color="${bodyColors[1]}"/><stop offset="100%" stop-color="${bodyColors[2]}"/>
            </radialGradient>
            <radialGradient id="${id}Head" cx="38%" cy="28%" r="75%">
              <stop offset="0%" stop-color="${headColors[0]}"/><stop offset="55%" stop-color="${headColors[1]}"/><stop offset="100%" stop-color="${headColors[2]}"/>
            </radialGradient>
          </defs>
          <g class="cat-walk-group">
            <path class="leg-b" d="M40 58 C38 66,37 74,38 80 C38 84,45 84,46 80 C47 73,47 65,48 58 Z" fill="${bodyColors[2]}"/>
            <path class="leg-a" d="M84 58 C84 66,85 74,84 80 C84 84,91 84,92 80 C93 73,93 65,92 58 Z" fill="${bodyColors[2]}"/>
            <path class="cat-tail" d="M35 50 C16 46,12 28,17 16 C19 11,25 13,24 19 C21 29,24 39,40 44 Z" fill="url(#${id}Body)"/>
            <g class="cat-body-bob">
              <path d="M31 53 C31 38,48 34,68 36 C82 37,96 42,97 53 C98 63,84 66,64 66 C44 66,31 63,31 53 Z" fill="url(#${id}Body)"/>
              <path class="leg-a" d="M48 60 C46 68,45 76,46 82 C46 86,54 86,55 82 C56 75,56 67,56 60 Z" fill="url(#${id}Body)"/>
              <path class="leg-b" d="M77 60 C77 68,78 76,77 82 C77 86,85 86,86 82 C87 75,87 67,86 60 Z" fill="url(#${id}Body)"/>
              ${ruffMarkup}
              <path d="M84 40 C83 28,92 22,102 22 C112 22,118 30,117 39 C116 48,108 52,98 52 C89 52,85 48,84 40 Z" fill="url(#${id}Head)"/>
              <path class="cat-ear-l" d="M88 26 L90 10 L99 22 Z" fill="url(#${id}Head)"/>
              <path d="M101 22 L111 9 L114 27 Z" fill="url(#${id}Head)"/>
              <ellipse cx="107" cy="36" rx="3.4" ry="3" fill="${eyeColor}"/>
              <ellipse cx="108" cy="36" rx="1.4" ry="2.2" fill="#0d0e14"/>
              <circle cx="106.5" cy="34.7" r=".8" fill="#fff"/>
            </g>
          </g>
          <g class="cat-sleep-group">
            <g class="sleep-breathe">
              <path class="sleep-tail" d="M36 78 C20 75,18 62,25 56 C32 50,42 56,42 62" fill="none" stroke="url(#${id}Body)" stroke-width="10" stroke-linecap="round"/>
              <path d="M30 72 C30 52,52 46,74 48 C96 50,112 58,112 72 C112 82,92 84,70 84 C46 84,30 82,30 72 Z" fill="url(#${id}Body)"/>
              <path d="M78 65 C77 53,86 47,96 47 C106 47,113 54,112 64 C111 73,102 76,92 76 C83 76,78 72,78 65 Z" fill="url(#${id}Head)"/>
              <path d="M82 51 L84 38 L93 48 Z" fill="url(#${id}Head)"/>
              <path d="M96 48 L105 38 L108 52 Z" fill="url(#${id}Head)"/>
              <path d="M94 64 Q99 67 104 64" fill="none" stroke="${eyeColor}" stroke-width="1.9" stroke-linecap="round"/>
            </g>
          </g>
        </svg>
      </div>
    </div>
  `;
}

export function createCats(layer, idle) {
  layer.innerHTML =
    createCatMarkup("catBlack", "Black cat", ["#3a3d4d", "#191b24", "#0b0c10"], ["#444859", "#181a22", "#0a0b0f"], "#d4ff00") +
    createCatMarkup(
      "catGray",
      "Gray fluffy cat",
      ["#c8cdd6", "#8b919c", "#535761"],
      ["#d5dae2", "#9298a4", "#595e69"],
      "#211812",
      `<path d="M84 44 C82 52,85 60,94 61 C102 62,107 54,106 46 C105 40,90 38,84 44 Z" fill="#e6eaf2"/>`
    );

  const actors = [
    { el: layer.querySelector("#catBlack"), x: Math.min(180, innerWidth * 0.18), dir: 1, speed: 62, msg: "meow!", sleepMsg: "purr..." },
    { el: layer.querySelector("#catGray"), x: Math.max(80, innerWidth * 0.72), dir: -1, speed: 46, msg: "mrrp!", sleepMsg: "zzz..." }
  ];

  idle.onSleepChange((sleeping) => {
    actors.forEach((c) => c.el.classList.toggle("sleeping", sleeping));
  });

  actors.forEach((c) => {
    const bubble = c.el.querySelector(".cat-bubble");
    let timer;
    const speak = () => {
      idle.wake();
      bubble.textContent = idle.isSleeping() ? c.sleepMsg : c.msg;
      c.el.classList.add("say");
      clearTimeout(timer);
      timer = setTimeout(() => c.el.classList.remove("say"), 1400);
    };
    c.el.addEventListener("click", speak);
    c.el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        speak();
      }
    });
  });

  return {
    update(dt) {
      if (idle.reducedMotion) {
        actors[0].el.style.transform = "translateX(24px)";
        actors[1].el.style.transform = `translateX(${Math.max(120, innerWidth - 160)}px)`;
        actors[1].el.classList.add("face-left");
        return;
      }
      const sleeping = idle.update();
      const minX = 16;
      const maxX = Math.max(minX + 40, innerWidth - 150);
      actors.forEach((c) => {
        if (!sleeping) {
          c.x += c.dir * c.speed * dt;
          if (c.x >= maxX) { c.x = maxX; c.dir = -1; }
          if (c.x <= minX) { c.x = minX; c.dir = 1; }
        }
        c.el.classList.toggle("face-left", c.dir < 0);
        c.el.style.transform = `translateX(${c.x}px)`;
      });
    }
  };
}

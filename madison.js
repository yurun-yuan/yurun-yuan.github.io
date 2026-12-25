// The pointer supplies the motion. Only the headlights fade after it stops.
(() => {
  const scene = document.querySelector(".madison");
  const lake = scene.querySelector(".lake-area");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const flock = scene.querySelector(".flock");
  const birds = flock.querySelectorAll("use");
  const boats = scene.querySelectorAll(".boat");
  const glint = scene.querySelector(".glint");
  const ripples = scene.querySelector(".ripples");
  const waves = ripples.querySelectorAll("path");
  const kayak = scene.querySelector(".kayak");
  const paddle = kayak.querySelector(".paddle");
  const arms = kayak.querySelector(".arms");
  const racket = scene.querySelector(".racket");
  const rim = racket.querySelector(".rim");
  const strings = racket.querySelector(".strings");
  const shuttle = scene.querySelector(".shuttle");
  const glass = scene.querySelector(".windshield");
  const pines = scene.querySelector(".boughs");
  const { sin, cos } = Math;
  let distance = 0;
  let horizontal = 0;
  let lightTimer;

  function lightsOff() {
    clearTimeout(lightTimer);
    scene.classList.remove("lit");
  }

  lake.addEventListener("pointerleave", lightsOff);
  window.addEventListener("blur", lightsOff);
  reduced.addEventListener("change", lightsOff);

  function paddleStroke(t, drift) {
    const stroke = cos(t * 2.4);
    const angle = -0.475 * stroke;
    const x = 20 * cos(angle);
    const y = 20 * sin(angle);
    kayak.setAttribute("transform", `translate(${22 * sin(drift)} ${2 * sin(t * 4.8)})`);
    paddle.setAttribute("transform", `rotate(${27.1 * (1 - stroke)} -2 -28)`);
    // Both hands stay on the shaft as the blades alternate.
    arms.setAttribute(
      "d",
      `M-8-30L-15 ${-23 - y / 3}L${-2 - x} ${-28 - y}M7-31L15 ${-23 + y / 3}L${-2 + x} ${-28 + y}`,
    );
  }

  function lakeside(t, drift) {
    // Keep the grip and cork in contact with the deck and table.
    const light = sin(t);
    racket.setAttribute("transform", `rotate(${1.6 * sin(t * 1.6)})`);
    rim.setAttribute("opacity", 0.42 + 0.42 * light);
    strings.setAttribute("opacity", 0.58 + 0.27 * light);
    shuttle.setAttribute("transform", `rotate(${7 * (cos(3 * t) - 1)} 0 2)`);

    glass.setAttribute("transform", `translate(${27 * light} 0)`);
    glass.setAttribute("opacity", 0.12 + 0.72 * light ** 2);
    pines.setAttribute("transform", `translate(${3 * sin(drift)} 0)`);
  }

  lake.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reduced.matches || !document.hasFocus() || document.hidden) return;
    const step = Math.hypot(event.movementX, event.movementY);
    if (!step) return;
    scene.classList.add("lit");
    clearTimeout(lightTimer);
    lightTimer = setTimeout(lightsOff, 90);
    distance += Math.min(step, 30);
    horizontal += Math.max(-30, Math.min(30, event.movementX));
    const t = distance / 100;
    const drift = horizontal / 200;

    paddleStroke(t, drift);
    lakeside(t, drift);

    flock.setAttribute("transform", `translate(${19 * sin(drift)} ${-6 * sin(t * 0.7)})`);
    birds.forEach((bird, i) => {
      const beat = t * (3.4 + i * 0.18);
      bird.setAttribute("transform", `rotate(${4 * sin(beat / 2)}) scale(1 ${0.68 + 0.32 * cos(beat)})`);
    });
    boats.forEach((boat, i) => {
      const phase = t * (1.6 + i * 0.5);
      const x = (i ? -12 : 9) * sin(drift);
      boat.setAttribute("transform", `translate(${x} ${1.5 * sin(phase)})`);
      boat.firstElementChild.setAttribute("transform", `rotate(${4 * sin(phase)})`);
      boat.lastElementChild.setAttribute("opacity", 0.72 + 0.28 * cos(phase * 2));
    });
    glint.setAttribute("opacity", (0.5 - 0.5 * cos(2 * t)) ** 4);
    ripples.setAttribute("opacity", Math.min(1, t));
    waves.forEach((wave, i) => {
      const phase = t * 2 + (i * Math.PI) / 2;
      wave.setAttribute("transform", `translate(${10 * sin(phase)} 0)`);
      wave.setAttribute("opacity", 0.42 + 0.38 * cos(phase));
    });
  });
})();

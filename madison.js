// The pointer supplies the motion. No clock, transitions or follow-through.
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
  const { sin, cos } = Math;
  let distance = 0;
  let horizontal = 0;

  lake.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reduced.matches || !document.hasFocus() || document.hidden) return;
    const step = Math.hypot(event.movementX, event.movementY);
    if (!step) return;
    distance += Math.min(step, 30);
    horizontal += Math.max(-30, Math.min(30, event.movementX));
    const t = distance / 100;
    const drift = horizontal / 200;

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

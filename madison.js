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
  const kayak = scene.querySelector(".kayak");
  const paddle = kayak.querySelector(".paddle");
  const arms = kayak.querySelector(".arms");
  const rackets = scene.querySelectorAll(".racket");
  const shuttle = scene.querySelector(".shuttle");
  const lights = scene.querySelector(".headlights");
  const { sin, cos } = Math;
  let distance = 0;
  let horizontal = 0;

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

  function rally(t) {
    // Each half-cycle is a flight between the two racket heads.
    const phase = (t / 1.25 + 0.5) % 2;
    const u = 1 - Math.abs(phase - 1);
    const x = 1271 + 35 * u;
    const y = 374 - 64 * u * (1 - u);
    const angle = (Math.atan2(64 * (2 * u - 1), 35) * 180) / Math.PI;
    shuttle.setAttribute("transform", `translate(${x} ${y}) rotate(${angle + (phase >= 1 ? 180 : 0)})`);
    rackets.forEach((racket, i) => {
      const swing = ((phase - i + 3) % 2) - 1;
      const rotation = 42 * sin(swing * 6) * Math.exp(-12 * swing * swing);
      racket.setAttribute("transform", `rotate(${rotation} 1 -14)`);
    });
  }

  lake.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reduced.matches || !document.hasFocus() || document.hidden) return;
    const step = Math.hypot(event.movementX, event.movementY);
    if (!step) return;
    distance += Math.min(step, 30);
    horizontal += Math.max(-30, Math.min(30, event.movementX));
    const t = distance / 100;
    const drift = horizontal / 200;

    paddleStroke(t, drift);
    rally(t);
    lights.setAttribute("opacity", (0.5 - 0.5 * cos(2.3 * t)) ** 2);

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

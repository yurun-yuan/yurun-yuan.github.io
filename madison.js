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
  const jumper = scene.querySelector(".jumper");
  const leading = jumper.querySelector(".leading-leg");
  const trailing = jumper.querySelector(".trailing-leg");
  const smash = jumper.querySelector(".smash");
  const elbow = jumper.querySelector(".elbow");
  const balance = jumper.querySelector(".balance");
  const receiver = scene.querySelector(".receiver");
  const forehand = receiver.querySelector(".forehand");
  const shuttle = scene.querySelector(".shuttle");
  const glass = scene.querySelector(".windshield");
  const pines = scene.querySelector(".boughs");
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
    // A short, steep smash followed by a longer, high defensive lift.
    const phase = (t / 4 + 0.044) % 1;
    const hit = 0.35;
    const lifting = phase >= hit;
    const u = lifting ? (1 - phase) / (1 - hit) : 1 - (1 - phase / hit) ** 1.75;
    const arc = lifting ? 108 : 10;
    const x = 1235.5 + 57.5 * u;
    const y = 374.1 + 31.4 * u - arc * u * (1 - u);
    const angle = (Math.atan2(31.4 - arc * (1 - 2 * u), 57.5) * 180) / Math.PI;
    shuttle.setAttribute("transform", `translate(${x} ${y}) rotate(${angle + (lifting ? 180 : 0)})`);

    // The back leg kicks out during the jump. On landing the elbow folds
    // so the racket comes back in front of the body for the next shot.
    const swing = phase < 0.55 ? phase : phase - 1;
    const jump = Math.max(0, 1 - (swing / 0.24) ** 2);
    jumper.setAttribute("transform", `translate(0 ${-9.25 - 6.75 * jump})`);
    rotate(trailing, -9 + 39 * jump);
    rotate(leading, -9 - 23 * jump);

    const forward = smoothStep(-0.037, 0.163, swing);
    const reset = smoothStep(0.13, 0.29, swing);
    const windup = smoothStep(-0.32, -0.12, swing);
    const backswing = windup * (1 - smoothStep(-0.12, -0.01, swing));
    rotate(smash, -9 + 143 * forward - 6 * reset + 137 * (1 - windup) - 47 * backswing);
    elbow.setAttribute("transform", `rotate(${-91 * (1 - windup + reset) + 49 * backswing} 0 -4)`);
    balance.setAttribute("transform", `rotate(${-56 * backswing + 35 * (forward - reset)} 1 -6)`);

    const reach = 1 - smoothStep(0, 0.34, Math.abs(phase - hit));
    rotate(receiver, 10 * (1 - reach));
    rotate(forehand, 12 * (1 - reach) + 260 * (phase - hit) * reach);
  }

  function smoothStep(start, end, value) {
    const x = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return x * x * (3 - 2 * x);
  }

  function rotate(part, degrees) {
    part.setAttribute("transform", `rotate(${degrees})`);
  }

  function lakeside(t, drift) {
    rally(t);
    const light = sin(t);
    glass.setAttribute("transform", `translate(${27 * light} 0)`);
    glass.setAttribute("opacity", 0.12 + 0.72 * light ** 2);
    pines.setAttribute("transform", `translate(${3 * sin(drift)} 0)`);
  }

  rally(0);

  lake.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reduced.matches || !document.hasFocus() || document.hidden) return;
    const step = Math.hypot(event.movementX, event.movementY);
    if (!step) return;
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

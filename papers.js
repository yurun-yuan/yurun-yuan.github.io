// A single short demonstration on first view, replayable with mouse or keyboard.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function play(plate) {
    if (reduced.matches || plate.classList.contains("playing")) return;
    plate.classList.add("playing");
    setTimeout(() => plate.classList.remove("playing"), 1250);
  }
  document.querySelectorAll(".idea-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const opening = button.getAttribute("aria-expanded") === "false";
      button.setAttribute("aria-expanded", String(opening));
      if (opening) play(button.closest("article").querySelector(".plate"));
    });
  });

  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio < 0.65) continue;
        observer.unobserve(entry.target);
        play(entry.target);
      }
    },
    { threshold: 0.65 },
  );
  document.querySelectorAll(".plate").forEach((plate) => {
    const article = plate.closest("article");
    observer.observe(plate);
    article.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") play(plate);
    });
    article.addEventListener("focusin", (event) => {
      if (!article.contains(event.relatedTarget)) play(plate);
    });
  });
})();

// A single short demonstration on first view, replayable with mouse or keyboard.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function play(plate) {
    if (reduced.matches || plate.classList.contains("playing")) return;
    plate.classList.add("playing");
    setTimeout(() => plate.classList.remove("playing"), 1250);
  }

  // Use the unscaled heading height so its line breaks stay fixed during the move.
  const measure = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const property = target.matches("p") ? "--authors-height" : "--title-height";
      target.closest("article").style.setProperty(property, contentRect.height + "px");
    }
  });
  document.querySelectorAll(".paper-info h3 a, .paper-info p").forEach((element) => measure.observe(element));

  let active;
  function select(button) {
    if (active) {
      active.setAttribute("aria-expanded", "false");
      active.closest("article").classList.remove("show-idea");
    }
    active = button;
    if (!button) return;
    const article = button.closest("article");
    article.classList.add("show-idea");
    button.setAttribute("aria-expanded", "true");
    play(article.querySelector(".plate"));
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".idea-toggle");
    if (button) {
      select(button === active ? null : button);
    } else if (
      active &&
      (!active.closest("article").contains(event.target) || event.target.closest("a, button"))
    ) {
      select(null);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (active && event.key === "Escape") select(null);
  });
  document.addEventListener("focusin", (event) => {
    if (active && !active.closest("article").contains(event.target)) select(null);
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

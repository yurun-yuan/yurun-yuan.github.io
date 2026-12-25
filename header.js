// Measure the stationary slot, then animate one portrait and heading in viewport coordinates.
(() => {
  const header = document.querySelector("header");
  const slot = header.querySelector(".identity");
  const home = slot.querySelector(".home-link");
  const photo = home.querySelector(".portrait");
  const name = home.querySelector("h1");
  const nav = header.querySelector("nav");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame, layout, lastScroll;
  const mix = (a, b, t) => a + (b - a) * t;

  const sections = [...document.querySelectorAll("main section")].reverse();
  const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
  let activeLink;

  function highlightSection() {
    const line = Math.max(110, innerHeight * 0.25);
    const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = sections.find((section) => section.getBoundingClientRect().top <= line);
    // Tall screens may reach the footer before Teaching reaches the bar.
    const next = atEnd
      ? sectionLinks[sectionLinks.length - 1]
      : sectionLinks.find((link) => link.hash === "#" + current?.id);
    if (next === activeLink) return;
    activeLink?.removeAttribute("aria-current");
    next?.setAttribute("aria-current", "location");
    activeLink = next;
  }

  function measure() {
    resetPull();
    const rect = slot.getBoundingClientRect();
    const style = getComputedStyle(slot);
    const px = (prop) => parseFloat(style.getPropertyValue(prop));
    const barEnd = px("--compact-height");
    const top = rect.top + scrollY + rect.height / 2;
    const compactPhoto = px("--compact-photo");
    const compactGap = px("--compact-gap");
    const room = nav.getBoundingClientRect().left - rect.left - 14;
    const nameWidth = name.offsetWidth;
    const nameScale = Math.min(
      px("--compact-name") / parseFloat(getComputedStyle(name).fontSize),
      Math.max(0, room - compactPhoto - compactGap) / nameWidth,
    );
    const fullWidth = rect.height + px("column-gap") + nameWidth;
    // The transform origin leaves 20% of the growth on the portrait side.
    const maxGrowth = Math.max(
      0,
      Math.min(
        0.18,
        (rect.left - 8) / (fullWidth * 0.2),
        (document.documentElement.clientWidth - rect.left - fullWidth - 10) / (fullWidth * 0.8),
      ),
    );
    layout = {
      maxGrowth,
      top,
      travel: top - barEnd / 2,
      barEnd,
      barStart: px("--nav-height"),
      photoSize: rect.height,
      compactPhoto,
      gap: px("column-gap"),
      compactGap,
      nameWidth,
      nameScale,
      // Finish shrinking sooner when the last part of the journey is tight.
      scaleEnd: room - (compactPhoto + compactGap + nameWidth * nameScale) < 55 ? 0.65 : 1,
    };
    lastScroll = undefined;
    draw();
  }

  // WebKit exposes the rubber-band distance directly through negative scrollY.
  // Where scrollY is clamped, move the page and scale the identity together.
  const root = document.documentElement;
  const nativeBounce =
    navigator.vendor === "Apple Computer, Inc." || CSS.supports("-webkit-touch-callout", "none");
  const limit = 118;
  let pull = 0,
    velocity = 0,
    springFrame,
    previousTime,
    touchStart;

  function renderPull(pixels, native = false) {
    pull = pixels;
    if (!native && pixels > 0) {
      document.body.style.setProperty("--pull", `0 ${pixels}px`);
    } else {
      document.body.style.removeProperty("--pull");
    }
    home.style.scale = pixels ? String(1 + layout.maxGrowth * Math.min(pixels / limit, 1)) : "";
  }

  function resetPull() {
    if (springFrame === undefined && !pull && !velocity && touchStart === undefined) return;
    cancelAnimationFrame(springFrame);
    springFrame = touchStart = undefined;
    velocity = 0;
    renderPull(0);
  }

  // Critically damped motion, integrated with elapsed time so the return is
  // identical at 60 and 120 Hz. A wheel impulse starts settling immediately.
  function settle(now) {
    springFrame = undefined;
    if (scrollY !== 0 || reduced.matches) return resetPull();
    const t = Math.max(0, now - previousTime) / 48;
    previousTime = now;
    const decay = Math.exp(-t);
    const change = (velocity + pull) * t;
    const next = (pull + change) * decay;
    velocity = (velocity - change) * decay;
    if (next < 0.05 && Math.abs(velocity) < 0.05) {
      velocity = 0;
      renderPull(0);
      return;
    }
    renderPull(next);
    springFrame = requestAnimationFrame(settle);
  }

  function startSpring() {
    if (springFrame) return;
    previousTime = performance.now();
    springFrame = requestAnimationFrame(settle);
  }

  function wheel(event) {
    if (
      scrollY !== 0 ||
      reduced.matches ||
      event.ctrlKey ||
      event.shiftKey ||
      event.deltaY >= 0 ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
    )
      return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const resistance = Math.max(0, 1 - pull / limit);
    velocity = Math.min(velocity - event.deltaY * unit * 0.85 * resistance, 2 * (limit - pull));
    startSpring();
  }

  function touch(event) {
    if (scrollY !== 0 || reduced.matches || event.touches.length !== 1) return resetPull();
    const y = event.touches[0].clientY;
    if (event.type === "touchstart" || touchStart === undefined) {
      resetPull();
      touchStart = y;
      return;
    }
    touchStart = Math.min(touchStart, y);
    renderPull(limit * (1 - Math.exp(-(y - touchStart) / (limit * 2))));
  }

  function releaseTouch() {
    touchStart = undefined;
    if (pull) startSpring();
  }

  if (!nativeBounce) {
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchmove", touch, { passive: true });
    window.addEventListener("touchend", releaseTouch);
    window.addEventListener("touchcancel", releaseTouch);
  }
  window.addEventListener("blur", resetPull);

  function draw() {
    frame = 0;
    highlightSection();
    const m = layout;
    root.classList.toggle("elastic-top", !nativeBounce && !reduced.matches && scrollY === 0);
    if (scrollY < 0 && !reduced.matches) {
      renderPull(-scrollY, true);
    } else if (scrollY > 0 || reduced.matches || (pull && !springFrame && touchStart === undefined)) {
      resetPull();
    }
    const distance = m.travel * 1.12;
    const y = Math.max(0, Math.min(scrollY, distance));
    if (y === lastScroll) return;
    lastScroll = y;
    const t = y / distance;
    // Ease into the bar. Give the name a head start on narrow screens.
    const instant = reduced.matches;
    const docked = y >= m.top - m.barStart;
    const scale = instant ? Number(docked) : 1 - Math.max(0, 1 - t / m.scaleEnd) ** 2;
    const rise = t + t * t * (1 - t);
    const center = instant ? (docked ? m.barEnd / 2 : m.top - y) : m.top - m.travel * rise;
    home.classList.toggle("behind-nav", instant && !docked);
    const size = mix(m.photoSize, m.compactPhoto, scale);
    const offset = size + mix(m.gap, m.compactGap, scale);
    const textScale = mix(1, m.nameScale, scale);
    // Fade out the divider before the name reaches it, then reveal the glass.
    const surface = instant ? scale : Math.max(0, (t - 0.77) / 0.23);
    const rule = instant ? 1 - scale : Math.max(0, 1 - t * 3);
    header.style.setProperty("--bar-height", mix(m.barStart, m.barEnd, scale) + "px");
    header.style.setProperty("--surface", surface);
    header.style.setProperty("--rule", rule * 0.15);
    home.classList.toggle("at-top", y === 0);
    home.style.transform = `translateY(${y === 0 ? 0 : center - size / 2}px)`;
    home.style.height = size + "px";
    home.style.width = offset + m.nameWidth * textScale + "px";
    photo.style.transform = `translateY(-50%) scale(${size / m.photoSize})`;
    name.style.transform = `translate(${offset}px, -50%) scale(${textScale})`;
  }

  header.classList.add("tracking");
  measure();
  window.addEventListener(
    "scroll",
    () => {
      if (!frame) frame = requestAnimationFrame(draw);
    },
    { passive: true },
  );
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  reduced.addEventListener("change", measure);
  document.fonts.ready.then(measure);
})();

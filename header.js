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

  let wheelPull = 0,
    releaseTimer,
    touchStart;
  function stretch(amount, native = false) {
    const growth = layout.maxGrowth * (1 - Math.exp(-amount / 85));
    home.classList.toggle("native-pull", native);
    home.classList.toggle("pulling", !native);
    home.style.setProperty("--stretch", 1 + growth);
  }

  function release() {
    clearTimeout(releaseTimer);
    wheelPull = 0;
    home.classList.remove("native-pull", "pulling");
    home.style.removeProperty("--stretch");
  }

  // Some browsers report zero throughout the bounce. Observe the gesture
  // passively there, leaving scrolling, zoom and pull-to-refresh to the browser.
  window.addEventListener(
    "wheel",
    (event) => {
      if (
        scrollY !== 0 ||
        reduced.matches ||
        event.ctrlKey ||
        event.deltaY >= 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      )
        return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      wheelPull = Math.min(420, wheelPull - event.deltaY * unit * 0.55);
      stretch(wheelPull);
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(release, 110);
    },
    { passive: true },
  );

  function endTouch() {
    touchStart = undefined;
    if (scrollY >= 0) release();
  }
  window.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length === 1 && scrollY === 0) touchStart = event.touches[0].clientY;
      else endTouch();
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    (event) => {
      if (reduced.matches || scrollY !== 0 || event.touches.length !== 1) return;
      const y = event.touches[0].clientY;
      touchStart = Math.min(touchStart ?? y, y);
      if (y > touchStart) stretch((y - touchStart) * 0.7);
      else if (home.classList.contains("pulling")) release();
    },
    { passive: true },
  );
  window.addEventListener("touchend", endTouch);
  window.addEventListener("touchcancel", endTouch);
  window.addEventListener("blur", endTouch);

  function draw() {
    frame = 0;
    highlightSection();
    const m = layout;
    if (scrollY < 0 && !reduced.matches) {
      clearTimeout(releaseTimer);
      stretch(-scrollY, true);
    } else if (home.classList.contains("native-pull") || scrollY > 0 || reduced.matches) {
      if (home.style.getPropertyValue("--stretch")) release();
      touchStart = undefined;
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

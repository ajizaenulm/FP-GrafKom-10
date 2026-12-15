(function initPhotoRow() {
  const wrap = document.querySelector("[data-photo-row]");
  if (!wrap) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = window.matchMedia("(min-width: 860px)");
  let frame = null;

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function ease(value) {
    return value * value * (3 - 2 * value);
  }

  function update() {
    frame = null;
    if (reduceMotion.matches || !desktop.matches) {
      ["--p0", "--p1", "--p2"].forEach((name) => wrap.style.removeProperty(name));
      return;
    }
    const rect = wrap.getBoundingClientRect();
    const distance = Math.max(1, wrap.offsetHeight - window.innerHeight);
    const progress = clamp01(-rect.top / distance);
    wrap.style.setProperty("--p0", ease(clamp01(progress / 0.36)).toFixed(3));
    wrap.style.setProperty("--p1", ease(clamp01((progress - 0.32) / 0.36)).toFixed(3));
    wrap.style.setProperty("--p2", ease(clamp01((progress - 0.64) / 0.36)).toFixed(3));
  }

  function schedule() {
    if (frame === null) frame = requestAnimationFrame(update);
  }

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  reduceMotion.addEventListener?.("change", schedule);
  desktop.addEventListener?.("change", schedule);
})();

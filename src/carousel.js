// This function also runs in the exported theme. Keep it self-contained.
export function setupCarousel(carousel) {
  const track = carousel.querySelector("[data-slide-track]");
  if (!track || carousel.dataset.ready) return;
  carousel.dataset.ready = "true";
  const slides = Array.from(track.children);
  const status = carousel.querySelector("[data-slide-status]");
  const controls = carousel.querySelector("[data-slide-controls]");
  const dots = carousel.querySelector("[data-slide-dots]");
  const arrows = carousel.querySelectorAll("[data-slide-step]");
  if (!slides.length) {
    carousel.hidden = true;
    return;
  }
  const step = () =>
    slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
  const visible = () =>
    Math.max(1, Math.min(slides.length, Math.round(track.clientWidth / Math.max(1, step()))));
  const lastStart = () => Math.max(0, slides.length - visible());
  const current = () =>
    Math.min(lastStart(), Math.round(Math.abs(track.scrollLeft) / Math.max(1, step())));
  function updateDots() {
    if (!dots) return;
    const count = lastStart() + 1;
    if (dots.children.length !== count) {
      dots.replaceChildren();
      for (let index = 0; index < count; index++) {
        const button = carousel.ownerDocument.createElement("button");
        button.type = "button";
        button.className = "slide-dot";
        button.addEventListener("click", () => go(index));
        dots.append(button);
      }
    }
    Array.from(dots.children).forEach((button, index) => {
      const first = index + 1;
      button.setAttribute(
        "aria-label",
        visible() > 1
          ? "Show slides " + first + " through " + Math.min(slides.length, first + visible() - 1)
          : "Show slide " + first,
      );
      if (index === current()) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  function show() {
    if (controls) controls.hidden = slides.length <= visible();
    const mode = carousel.getAttribute("data-lf-nav") || "pages";
    arrows.forEach((button) => { button.hidden = mode === "dots"; });
    if (status) status.hidden = mode !== "pages";
    if (dots) dots.hidden = mode !== "dots";
    const first = current() + 1;
    if (status) {
      status.textContent = visible() > 1
        ? first + "–" + Math.min(slides.length, first + visible() - 1) + " / " + slides.length
        : first + " / " + slides.length;
    }
    updateDots();
  }
  function go(i) {
    const count = lastStart() + 1;
    const target = slides[((i % count) + count) % count];
    track.scrollLeft = target.offsetLeft - slides[0].offsetLeft;
    show();
  }
  arrows.forEach((button) => {
    button.addEventListener("click", () =>
      go(current() + Number(button.dataset.slideStep)),
    );
  });
  track.addEventListener("scroll", show, { passive: true });
  window.addEventListener("resize", show);
  carousel.addEventListener("shopify:block:select", (e) => {
    const index = slides.indexOf(e.target);
    if (index >= 0) go(Math.min(index, lastStart()));
  });
  show();
}

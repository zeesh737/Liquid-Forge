// This function also runs in the exported theme. Keep it self-contained.
export function setupCarousel(carousel) {
  const track = carousel.querySelector("[data-slide-track]");
  if (!track || carousel.dataset.ready) return;
  carousel.dataset.ready = "true";
  const slides = Array.from(track.children);
  const status = carousel.querySelector("[data-slide-status]");
  const controls = carousel.querySelector("[data-slide-controls]");
  if (!slides.length) {
    carousel.hidden = true;
    return;
  }
  if (controls) controls.hidden = slides.length < 2;
  const current = () =>
    Math.round(Math.abs(track.scrollLeft) / Math.max(1, track.clientWidth));
  function show() {
    if (status) status.textContent = current() + 1 + " / " + slides.length;
  }
  function go(i) {
    const target = slides[(i + slides.length) % slides.length];
    track.scrollLeft = target.offsetLeft - slides[0].offsetLeft;
    show();
  }
  carousel.querySelectorAll("[data-slide-step]").forEach((button) => {
    button.addEventListener("click", () =>
      go(current() + Number(button.dataset.slideStep)),
    );
  });
  track.addEventListener("scroll", show, { passive: true });
  carousel.addEventListener("shopify:block:select", (e) => {
    const index = slides.indexOf(e.target);
    if (index >= 0) go(index);
  });
  show();
}

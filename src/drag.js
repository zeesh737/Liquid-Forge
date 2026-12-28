// Fixed handles keep the preview's flex/grid children and image markup intact.
export function enableDrag(doc, blocks, scale, drop) {
  const win = doc.defaultView;
  if (!win || !scale) return;
  const items = [];
  let drag, raf;
  const layer = doc.createElement("div");
  layer.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden";
  const marker = doc.createElement("div");
  marker.style.cssText =
    "position:absolute;background:#7041ef;box-shadow:0 0 0 2px white;border-radius:10px;display:none";
  layer.append(marker);
  const size = Math.min(64, 30 / scale);
  function position() {
    for (const { el, handle } of items) {
      const r = el.getBoundingClientRect();
      const track = el.closest("[data-slide-track]")?.getBoundingClientRect();
      const visible =
        !track ||
        (r.left + r.width / 2 >= track.left &&
          r.left + r.width / 2 < track.right);
      handle.style.display = visible && r.width && r.height ? "grid" : "none";
      const top = r.top + Math.min(6, (r.height - size) / 2);
      handle.style.top =
        Math.min(Math.max(top, 4), Math.max(top, r.bottom - size - 4)) + "px";
      handle.style.left = Math.max(0, r.right - size - 6) + "px";
    }
  }
  function targetAt(x, y) {
    const node = doc.elementFromPoint(x, y)?.closest("[data-lf-block]");
    return items.find(
      (it) =>
        it !== drag.source && it.el === node && it.type === drag.source.type,
    );
  }
  function track() {
    const { source, x, y } = drag;
    const target = targetAt(x, y);
    marker.style.display = target ? "block" : "none";
    if (target) {
      const r = target.el.getBoundingClientRect(),
        a = source.el.getBoundingClientRect();
      const row = a.top < r.bottom && a.bottom > r.top;
      const thickness = 3 / scale;
      Object.assign(marker.style, {
        left:
          (row
            ? (a.left < r.left ? r.right : r.left) - thickness / 2
            : r.left) + "px",
        top:
          (row ? r.top : (a.top < r.top ? r.bottom : r.top) - thickness / 2) +
          "px",
        width: (row ? thickness : r.width) + "px",
        height: (row ? r.height : thickness) + "px",
      });
    }
  }
  function scroll() {
    if (!drag) return;
    const { x, y } = drag;
    const edge = Math.min(48 / scale, win.innerHeight / 5);
    if (x >= 0 && x <= win.innerWidth && y >= 0 && y <= win.innerHeight) {
      const speed = y < edge ? -10 : y > win.innerHeight - edge ? 10 : 0;
      if (speed) {
        win.scrollBy(0, speed);
        track();
      }
    }
    raf = win.requestAnimationFrame(scroll);
  }
  function finish(e) {
    if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
    const { source, id } = drag;
    const target =
      e?.type === "pointerup" ? targetAt(e.clientX, e.clientY) : null;
    drag = null;
    win.cancelAnimationFrame(raf);
    marker.style.display = "none";
    source.el.removeAttribute("data-lf-moving");
    for (const item of items) item.handle.style.pointerEvents = "auto";
    if (source.handle.hasPointerCapture(id))
      source.handle.releasePointerCapture(id);
    if (target) drop(source.index, target.index);
  }
  function escape(e) {
    if (drag && e.key === "Escape") {
      e.stopImmediatePropagation();
      finish();
    }
  }
  const observer = new ResizeObserver(position);
  for (const el of doc.querySelectorAll("[data-lf-block]")) {
    const index = Number(el.dataset.lfBlock),
      type = blocks[index]?.type;
    if (!type || blocks.filter((b) => b.type === type).length < 2) continue;
    const handle = doc.createElement("button");
    handle.type = "button";
    handle.dataset.lfDrag = String(index);
    handle.title = "Drag to reorder block " + (index + 1);
    handle.setAttribute("aria-label", handle.title);
    handle.style.cssText =
      "all:initial;position:absolute;display:grid;place-items:center;pointer-events:auto;touch-action:none;user-select:none;cursor:grab;background:#6940df;color:white;border-radius:22%;box-shadow:0 0 0 1px white,0 2px 6px #21183e45;width:" +
      size +
      "px;height:" +
      size +
      "px";
    handle.innerHTML =
      '<svg width="70%" height="70%" viewBox="0 0 16 20" fill="white">' +
      [4, 12]
        .flatMap((cx) =>
          [3, 10, 17].map(
            (cy) => '<circle cx="' + cx + '" cy="' + cy + '" r="1.8"/>',
          ),
        )
        .join("") +
      "</svg>";
    const item = { index, type, el, handle };
    items.push(item);
    layer.append(handle);
    observer.observe(el);
    handle.onpointerdown = (e) => {
      if (drag || e.button !== 0) return;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      drag = { source: item, id: e.pointerId, x: e.clientX, y: e.clientY };
      el.setAttribute("data-lf-moving", "");
      for (const it of items) it.handle.style.pointerEvents = "none";
      scroll();
    };
    handle.onpointermove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      drag.x = e.clientX;
      drag.y = e.clientY;
      track();
    };
    handle.onpointerup =
      handle.onpointercancel =
      handle.onlostpointercapture =
        finish;
  }
  doc.body.append(layer);
  position();
  doc.addEventListener("scroll", position, true);
  win.addEventListener("resize", position);
  win.addEventListener("keydown", escape, true);
  return () => {
    finish();
    observer.disconnect();
    doc.removeEventListener("scroll", position, true);
    win.removeEventListener("resize", position);
    win.removeEventListener("keydown", escape, true);
    layer.remove();
  };
}

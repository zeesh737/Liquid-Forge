import { setupCarousel } from "./carousel.js";
import { Images } from "./ImagePicker";
import { enableDrag } from "./drag";
import { moveBlock } from "./blockOrder";
import React, { useEffect, useRef, useState } from "react";
import Settings from "./Settings";
import {
  SlidersHorizontal,
  Monitor,
  Smartphone,
  Maximize2,
  Minimize2,
} from "lucide-react";

function previewDocument(html, files) {
  const template = document.createElement("template");
  template.innerHTML = html;
  template.content
    .querySelectorAll("script,iframe,object,embed,meta,base,link")
    .forEach((el) => el.remove());
  template.content.querySelectorAll("a,area").forEach((el) => {
    el.removeAttribute("href");
    el.removeAttribute("xlink:href");
  });
  for (const img of template.content.querySelectorAll("img")) {
    const local = files[img.getAttribute("src")];
    if (local?.url) {
      img.src = local.url;
      img.removeAttribute("srcset");
      img
        .closest("picture")
        ?.querySelectorAll("source")
        .forEach((source) => source.remove());
    }
  }
  return `<!doctype html><html><head><meta charset="utf-8">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https: data: blob:; base-uri 'none'; form-action 'none'">
 <meta name="referrer" content="no-referrer">
 <style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#20202a}*,*::before,*::after{box-sizing:border-box}img{max-width:100%;height:auto}a{color:#5042c0;text-decoration:underline}</style>
 </head><body><div id="shopify-section-preview" class="shopify-section">${template.innerHTML}</div><style>
 [data-lf-block], [data-lf-block] * { cursor:pointer!important }
 [data-lf-block]:hover,[data-lf-block]:focus-visible { outline:2px dashed #7953ed!important; outline-offset:-2px!important }
 [data-lf-block][data-lf-selected] { outline:3px solid #6842e5!important; outline-offset:-3px!important; box-shadow:inset 0 0 0 5px #ffffff99!important }
 [data-lf-moving]{opacity:.45!important;outline:3px dashed #6842e5!important}
 </style></body></html>`;
}

export default function Preview({
  code,
  schema,
  busy,
  startEditing,
  valid,
  errors,
  update,
  download,
}) {
  const { files } = React.useContext(Images);
  const [history, setHistory] = useState([]);
  function save(data) {
    const json = JSON.stringify(data, null, 2).replaceAll("{%", "\\u007b%");
    setHistory((h) => [...h.slice(-29), code]);
    update(
      code.replace(
        /{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/,
        () => "{% schema %}\n" + json + "\n{% endschema %}",
      ),
    );
  }
  const [selection, select] = useState(null);
  const [documentNode, setDocumentNode] = useState(null);
  const frame = useRef(null);
  const [editing, edit] = useState(startEditing);
  function close() {
    select(null);
    edit(false);
    setExpanded(false);
  }
  const [mobile, setMobile] = useState(false),
    [expanded, setExpanded] = useState(startEditing);
  const [result, setResult] = useState({}),
    [bounds, setBounds] = useState({ width: 0, height: 0 });
  const panel = useRef(),
    stage = useRef();

  // The iframe allows DOM access by the editor, but never runs pasted scripts.
  useEffect(() => {
    if (!documentNode || !valid || !schema || busy) return;
    documentNode.querySelectorAll("[data-lf-carousel]").forEach(setupCarousel);
    const data = JSON.parse(schema);
    const blocks = data.presets?.[0]?.blocks || [];
    const elements = Array.from(
      documentNode.querySelectorAll("[data-lf-block]"),
    );
    for (const el of elements) {
      const index = Number(el.dataset.lfBlock);
      const block = blocks[index];
      if (!block) continue;
      const type = data.blocks?.find((t) => t.type === block.type);
      el.tabIndex = 0;
      el.setAttribute(
        "aria-label",
        "Edit " + (type?.name || "block") + " " + (index + 1),
      );
    }
    function pick(event) {
      if (event.target.closest?.("[data-lf-drag],[data-slide-controls]"))
        return;
      if (event.type === "keydown") {
        if (event.key === "Escape") {
          close();
          return;
        }
        if (!["Enter", " "].includes(event.key)) return;
      }
      const el = event.target.closest?.("[data-lf-block]");
      if (!el) {
        if (event.type === "click") select(null);
        return;
      }
      event.preventDefault();
      const index = Number(el.dataset.lfBlock);
      if (!Number.isInteger(index) || !blocks[index]) return;
      select(index);
      edit(true);
      setExpanded(true);
      panel.current
        ?.querySelector(".lf-name[aria-expanded=true]")
        ?.scrollIntoView({ block: "nearest" });
    }
    documentNode.addEventListener("click", pick, true);
    documentNode.addEventListener("keydown", pick, true);
    return () => {
      documentNode.removeEventListener("click", pick, true);
      documentNode.removeEventListener("keydown", pick, true);
    };
  }, [documentNode, valid, schema, busy]);

  useEffect(() => {
    if (!documentNode) return;
    const active =
      editing && selection !== null
        ? documentNode.querySelector('[data-lf-block="' + selection + '"]')
        : null;
    documentNode
      .querySelectorAll("[data-lf-selected]")
      .forEach((el) => el.removeAttribute("data-lf-selected"));
    if (!active) return;
    active.setAttribute("data-lf-selected", "");
    if (active.parentElement?.hasAttribute("data-slide-track"))
      active.dispatchEvent(
        new documentNode.defaultView.Event("shopify:block:select", {
          bubbles: true,
        }),
      );
    const reveal = () => {
      const rect = active.getBoundingClientRect();
      const viewport = documentNode.defaultView?.innerHeight;
      if (rect.bottom > viewport || rect.top < 0)
        documentNode.scrollingElement.scrollTop +=
          rect.top - Math.max(0, (viewport - rect.height) / 2);
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(documentNode.documentElement);
    reveal();
    return () => observer.disconnect();
  }, [documentNode, selection, editing, mobile, expanded]);

  const width = mobile ? 390 : 1280;
  const scale = Math.min(1, bounds.width / width);
  const zoomPct = Math.round(scale * 100);

  useEffect(() => {
    if (!documentNode || !valid || !schema || busy || !scale) return;
    const data = JSON.parse(schema);
    const blocks = data.presets?.[0]?.blocks || [];
    return enableDrag(documentNode, blocks, scale, (from, to) => {
      if (!moveBlock(blocks, from, to)) return;
      save(data);
      select(to);
      edit(true);
      setExpanded(true);
    });
  }, [documentNode, scale, code, schema, busy, valid]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setBounds(entry.contentRect),
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const escape = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded]);

  useEffect(() => {
    if (busy || !schema) {
      setHistory([]);
      setDocumentNode(null);
      select(null);
      setResult({});
      return;
    }
    let stop;
    const delay = setTimeout(() => {
      const worker = new Worker(
        new URL("./preview.worker.js", import.meta.url),
        {
          type: "module",
        },
      );
      const finish = (result) => {
        clearTimeout(timer);
        worker.terminate();
        setResult(result);
      };
      const timer = setTimeout(
        () => finish({ error: "Preview timed out. Try a smaller section." }),
        4000,
      );
      worker.onmessage = ({ data }) =>
        finish(data.error ? data : { doc: previewDocument(data.html, files) });
      worker.onerror = () =>
        finish({ error: "Preview could not load. Please reopen the tab." });
      worker.postMessage({ code, schema });
      stop = () => {
        clearTimeout(timer);
        worker.terminate();
      };
    }, 80);
    return () => {
      clearTimeout(delay);
      stop?.();
    };
  }, [code, schema, busy, files]);

  return (
    <div ref={panel} className={"preview" + (expanded ? " expanded" : "")}>
      <div className="preview-tools">
        <div className="device-switch">
          <button aria-pressed={!mobile} onClick={() => setMobile(false)}>
            <Monitor size={14} />
            Desktop
          </button>
          <button aria-pressed={mobile} onClick={() => setMobile(true)}>
            <Smartphone size={14} />
            Mobile
          </button>
        </div>
        <small className="preview-dims">
          {width}px{zoomPct > 0 && zoomPct < 100 ? ` · ${zoomPct}%` : ""}
        </small>
        <button
          className="lf-toggle"
          title="Settings"
          aria-expanded={editing}
          disabled={!valid || busy || !schema}
          onClick={() => {
            select(null);
            edit(!editing);
            setExpanded(true);
          }}
        >
          <SlidersHorizontal size={15} />
          <span>{editing ? "Hide settings" : "Settings"}</span>
        </button>
        <button
          className="expand-btn"
          title={expanded ? "Collapse preview" : "Expand preview"}
          aria-label={expanded ? "Collapse preview" : "Expand preview"}
          onClick={() => (expanded ? close() : setExpanded(true))}
        >
          {expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>
      <div className="lf-workspace">
        {editing && schema && (
          <Settings
            mobile={mobile}
            setMobile={setMobile}
            errors={errors}
            selection={selection}
            select={select}
            save={save}
            history={history}
            setHistory={setHistory}
            schema={schema}
            update={update}
            done={close}
            download={download}
          />
        )}
        <div className="stage" ref={stage}>
          {result.doc && scale > 0 ? (
            <iframe
              ref={frame}
              data-device={mobile ? "mobile" : "desktop"}
              onLoad={() => setDocumentNode(frame.current?.contentDocument)}
              sandbox="allow-same-origin"
              referrerPolicy="no-referrer"
              title="Section preview"
              srcDoc={result.doc}
              style={{
                width,
                height: Math.max(120, Math.floor(bounds.height / scale)),
                transform: "translateX(-50%) scale(" + scale + ")",
              }}
            />
          ) : (
            <span>
              {busy
                ? "Updating preview…"
                : !schema
                  ? "A valid schema is required."
                  : result.error || "Rendering preview…"}
            </span>
          )}
        </div>
      </div>
      <div className="preview-info">
        Click to edit · Drag the six-dot handles to reorder blocks
      </div>
    </div>
  );
}

import { setupCarousel } from "./carousel.js";
import { Images } from "./ImagePicker";
import { enableDrag } from "./drag";
import { moveBlock } from "./blockOrder";
import { removeSectionMarkup, reorderSectionMarkup } from "./markers.js";
import React, { useEffect, useRef, useState } from "react";
import Settings from "./Settings";
import {
  SlidersHorizontal,
  Monitor,
  Smartphone,
  Maximize2,
  Minimize2,
  Columns2,
  X,
  Copy,
  Trash2,
  ChevronRight,
} from "lucide-react";

export function previewDocument(html, files) {
  const template = document.createElement("template");
  template.innerHTML = html;
  // A single-root section should keep the same DOM depth as the downloaded
  // Liquid file. The editor marker is useful for selection, but wrapping the
  // source would make root-scoped Shopify settings (padding, width, color)
  // apply to the marker instead of the actual section element. Move the marker
  // onto that root when there is only one meaningful child; multi-root output
  // keeps the wrapper so the whole region remains selectable.
  template.content
    .querySelectorAll('[data-lf-section-settings]')
    .forEach((region) => {
      const meaningful = [...region.childNodes].filter(
        (node) => node.nodeType !== Node.TEXT_NODE || node.textContent.trim(),
      );
      if (meaningful.length !== 1 || meaningful[0].nodeType !== Node.ELEMENT_NODE) return;
      const child = meaningful[0];
      ["data-lf-section-settings", "data-lf-section-key", "tabindex", "aria-label"].forEach((name) => {
        if (region.hasAttribute(name)) child.setAttribute(name, region.getAttribute(name));
      });
      region.replaceWith(child);
    });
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
  const sectionRegions = template.content.querySelector("[data-lf-section-settings]");
  const fallbackBase = sectionRegions ? "" : ' data-lf-section-settings data-lf-section-key="base"';
  return `<!doctype html><html><head><meta charset="utf-8">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https: data: blob:; base-uri 'none'; form-action 'none'">
 <meta name="referrer" content="no-referrer">
 <style>html{scrollbar-width:thin;scrollbar-color:#b49aff transparent}*{scrollbar-width:thin;scrollbar-color:#b49aff transparent}*::-webkit-scrollbar{width:6px;height:6px}*::-webkit-scrollbar-track{background:transparent}*::-webkit-scrollbar-thumb{border-radius:999px;background:#b49aff}*::-webkit-scrollbar-thumb:hover{background:#9d7ced}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#20202a}*,*::before,*::after{box-sizing:border-box}img{max-width:100%;height:auto}a{color:#5042c0;text-decoration:underline}</style>
 </head><body><div id="shopify-section-preview" class="shopify-section"${fallbackBase}>${template.innerHTML}</div><style>
 body:not(.lf-no-outlines) [data-lf-block], body:not(.lf-no-outlines) [data-lf-block] * { cursor:pointer!important }
 body:not(.lf-no-outlines) [data-lf-block]:hover, body:not(.lf-no-outlines) [data-lf-block]:focus-visible { outline:2px dashed #7953ed!important; outline-offset:-2px!important }
 body:not(.lf-no-outlines) [data-lf-block][data-lf-selected] { outline:3px solid #6842e5!important; outline-offset:-3px!important; box-shadow:inset 0 0 0 5px #ffffff99!important }
 body:not(.lf-no-outlines) [data-lf-section-settings] { cursor:pointer!important }
 body:not(.lf-no-outlines) [data-lf-section-settings]:hover, body:not(.lf-no-outlines) [data-lf-section-settings]:focus-visible { outline:2px dashed #7953ed!important; outline-offset:-2px!important }
 body:not(.lf-no-outlines) [data-lf-section-key][data-lf-section-selected] { outline:3px solid #6842e5!important; outline-offset:-3px!important }
 body:not(.lf-no-outlines) [data-lf-moving]{opacity:.45!important;outline:3px dashed #6842e5!important}
 body:not(.lf-no-outlines) [data-lf-source-field]{outline:3px solid #b49aff!important;outline-offset:3px!important}
 body.lf-mobile-menu::before{content:"Mobile menu preview";position:fixed;z-index:9999;top:12px;right:12px;padding:10px 14px;border-radius:8px;background:#6842e5;color:#fff;font:600 12px system-ui,sans-serif;box-shadow:0 8px 24px #20113d55}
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
  sectionName,
  sourceSelection,
}) {
  const { files } = React.useContext(Images);
  const [history, setHistory] = useState([]);
  function save(data, sectionOrder) {
    const json = JSON.stringify(data, null, 2).replaceAll("{%", "\\u007b%");
    setHistory((h) => [...h.slice(-29), code]);
    let nextCode = code.replace(
        /{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/,
        () => "{% schema %}\n" + json + "\n{% endschema %}",
      );
    if (sectionOrder) nextCode = reorderSectionMarkup(nextCode, sectionOrder);
    update(nextCode);
  }
  function removeSection(key, data, sectionOrder) {
    const json = JSON.stringify(data, null, 2).replaceAll("{%", "\\u007b%");
    setHistory((h) => [...h.slice(-29), code]);
    let nextCode = code.replace(
      /{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/,
      () => "{% schema %}\n" + json + "\n{% endschema %}",
    );
    nextCode = removeSectionMarkup(nextCode, key);
    nextCode = reorderSectionMarkup(nextCode, sectionOrder);
    update(nextCode);
  }
  const [selection, select] = useState(null);
  const [sourceField, setSourceField] = useState(null);
  const handledSourceToken = useRef(null);
  const [documentNodes, setDocumentNodes] = useState([]);
  const frames = useRef([]);
  const [editing, edit] = useState(startEditing);
  function close() {
    select(null);
    edit(false);
    setExpanded(false);
    setInlineCompare(false);
    setCompareOpen(false);
  }
  const [mobile, setMobile] = useState(false),
    [expanded, setExpanded] = useState(startEditing);
  const [device, setDevice] = useState("desktop");
  const [customWidth, setCustomWidth] = useState(0);
  const [darkPreview, setDarkPreview] = useState(false);
  const [outlines, setOutlines] = useState(true);
  const [interaction, setInteraction] = useState("none");
  const [compareOpen, setCompareOpen] = useState(false);
  const [inlineCompare, setInlineCompare] = useState(false);
  const compareFrames = useRef([]);
  const compareStage = useRef();
  const [compareBounds, setCompareBounds] = useState({ width: 0, height: 0 });
  const [result, setResult] = useState({}),
    [bounds, setBounds] = useState({ width: 0, height: 0 });
  const panel = useRef(),
    stage = useRef();

  useEffect(() => setMobile(device === "mobile"), [device]);

  useEffect(() => {
    documentNodes.forEach((documentNode) => {
      const body = documentNode.body;
      if (!body) return;
      body.classList.toggle("lf-no-outlines", !outlines);
      body.classList.toggle("lf-dark-preview", darkPreview);
      body.classList.toggle("lf-mobile-menu", interaction === "menu");
      body.dataset.lfInteraction = interaction;
      body.style.background = darkPreview ? "#17131f" : "";
      body.style.color = darkPreview ? "#f8f5ff" : "";
      if (interaction === "hover") documentNode.querySelector("[data-lf-block]")?.classList.add("lf-simulated-hover");
      else documentNode.querySelectorAll(".lf-simulated-hover").forEach((el) => el.classList.remove("lf-simulated-hover"));
      if (interaction === "focus") documentNode.querySelector("[data-lf-block]")?.focus?.();
    });
  }, [documentNodes, outlines, darkPreview, interaction]);

  // The iframe allows DOM access by the editor, but never runs pasted scripts.
  useEffect(() => {
    if (!documentNodes.length || !valid || !schema || busy) return;
    const data = JSON.parse(schema);
    const blocks = data.presets?.[0]?.blocks || [];
    const cleanups = [];
    for (const documentNode of documentNodes) {
      documentNode
        .querySelectorAll("[data-lf-carousel]")
        .forEach(setupCarousel);
      documentNode.querySelectorAll("[data-lf-section-settings]").forEach((el) => {
        el.tabIndex = 0;
        el.setAttribute("aria-label", `Edit ${el.dataset.lfSectionKey === "base" ? "main" : el.dataset.lfSectionKey || "current"} section`);
      });
      for (const el of Array.from(
        documentNode.querySelectorAll("[data-lf-block]"),
      )) {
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
        const sectionSettings = event.target.closest?.("[data-lf-section-settings]");
        const el = event.target.closest?.("[data-lf-block]");
        if (sectionSettings && !el) {
          event.preventDefault();
          select(`section:${sectionSettings.dataset.lfSectionKey || "base"}`);
          setSourceField(null);
          edit(true);
          setExpanded(true);
          panel.current?.querySelector(".lf-tree-parent.is-selected")?.scrollIntoView({ block: "nearest" });
          return;
        }
        if (!el) {
          if (event.type === "click") select("section:base");
          return;
        }
        event.preventDefault();
        const index = Number(el.dataset.lfBlock);
        if (!Number.isInteger(index) || !blocks[index]) return;
        select(index);
        setSourceField(event.target.closest?.("img,svg") ? "image" : event.target.closest?.("a") ? "link_text" : event.target.closest?.("h1,h2,h3,h4,h5,h6") ? "heading" : event.target.closest?.("p") ? "description" : null);
        edit(true);
        setExpanded(true);
        panel.current
          ?.querySelector(".lf-name[aria-expanded=true]")
          ?.scrollIntoView({ block: "nearest" });
      }
      documentNode.addEventListener("click", pick, true);
      documentNode.addEventListener("keydown", pick, true);
      cleanups.push(() => {
        documentNode.removeEventListener("click", pick, true);
        documentNode.removeEventListener("keydown", pick, true);
      });
    }
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [documentNodes, valid, schema, busy]);

  useEffect(() => {
    if (!sourceSelection || !valid || !schema || handledSourceToken.current === sourceSelection.token) return;
    handledSourceToken.current = sourceSelection.token;
    const data = JSON.parse(schema);
    const blocks = data.presets?.[0]?.blocks || [];
    let index = blocks.findIndex((block) => block.settings?.heading && sourceSelection.text.includes(block.settings.heading));
    if (index < 0 && sourceSelection.ordinal >= 0) index = sourceSelection.ordinal;
    select(index >= 0 && index < blocks.length ? index : "section:base");
    setSourceField(sourceSelection.field);
    edit(true);
    setExpanded(true);
  }, [sourceSelection, valid, schema]);

  useEffect(() => {
    if (!documentNodes.length) return;
    const observers = [];
    for (const documentNode of documentNodes) {
      const active =
        editing && typeof selection === "number" && selection >= 0
          ? documentNode.querySelector('[data-lf-block="' + selection + '"]')
          : null;
      const activeSection =
        editing && typeof selection === "string" && selection.startsWith("section:")
          ? documentNode.querySelector('[data-lf-section-key="' + selection.slice("section:".length) + '"]')
          : null;
      documentNode
        .querySelectorAll("[data-lf-selected],[data-lf-section-selected],[data-lf-source-field]")
        .forEach((el) => {
          el.removeAttribute("data-lf-selected");
          el.removeAttribute("data-lf-section-selected");
          el.removeAttribute("data-lf-source-field");
        });
      if (activeSection) activeSection.setAttribute("data-lf-section-selected", "");
      const activeTarget = active || activeSection;
      if (!activeTarget) continue;
      if (active) active.setAttribute("data-lf-selected", "");
      if (sourceField) {
        const selector = sourceField === "image" ? "img,svg" : sourceField === "link_text" ? "a" : sourceField === "heading" ? "h1,h2,h3,h4,h5,h6" : "p";
        (activeTarget.querySelector(selector) || activeTarget).setAttribute("data-lf-source-field", "");
      }
      if (active?.parentElement?.hasAttribute("data-slide-track"))
        active.dispatchEvent(
          new documentNode.defaultView.Event("shopify:block:select", {
            bubbles: true,
          }),
        );
      const reveal = () => {
        const rect = activeTarget.getBoundingClientRect();
        const viewport = documentNode.defaultView?.innerHeight;
        if (rect.bottom > viewport || rect.top < 0)
          documentNode.scrollingElement.scrollTop +=
            rect.top - Math.max(0, (viewport - rect.height) / 2);
      };
      const observer = new ResizeObserver(reveal);
      observer.observe(documentNode.documentElement);
      observers.push(observer);
      reveal();
    }
    return () => observers.forEach((observer) => observer.disconnect());
  }, [documentNodes, selection, sourceField, editing, mobile, expanded]);

  const width = customWidth || (device === "mobile" ? 390 : device === "tablet" ? 768 : 1280);
  const scale = Math.min(1, Math.max(0, bounds.width - 44) / (1280 + 390));
  const singleScale = Math.min(1, bounds.width / width);
  const compareScale = Math.min(1, Math.max(0, compareBounds.width - 44) / (1280 + 390));

  useEffect(() => {
    if (!compareStage.current) return;
    const observer = new ResizeObserver(([entry]) => setCompareBounds(entry.contentRect));
    observer.observe(compareStage.current);
    return () => observer.disconnect();
  }, [compareOpen]);

  useEffect(() => {
    if (!compareOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setCompareOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [compareOpen]);

  useEffect(() => {
    const dragScale = inlineCompare ? scale : singleScale;
    if (!documentNodes.length || !valid || !schema || busy || !dragScale) return;
    const data = JSON.parse(schema);
    const blocks = data.presets?.[0]?.blocks || [];
    const cleanups = documentNodes.map((documentNode) =>
      enableDrag(documentNode, blocks, dragScale, (from, to) => {
        if (!moveBlock(blocks, from, to)) return;
        save(data);
        select(to);
        edit(true);
        setExpanded(true);
      }),
    );
    return () => cleanups.forEach((cleanup) => cleanup?.());
  }, [documentNodes, scale, singleScale, inlineCompare, code, schema, busy, valid]);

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
      setDocumentNodes([]);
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

  const selectionData = valid && schema ? JSON.parse(schema) : null;
  const selectedBlock = typeof selection === "number" ? selectionData?.presets?.[0]?.blocks?.[selection] : null;
  const selectedDefinition = selectedBlock && selectionData?.blocks?.find((item) => item.type === selectedBlock.type);
  const selectedSectionKey = typeof selection === "string" ? selection.slice("section:".length) : "base";
  const selectedSectionName = selectedBlock?.type === "lf_section_slider_slide" || selectedSectionKey === "slider" ? "Image slider"
    : selectedSectionKey.startsWith("banner-") ? `Announcement banner · ${selectedSectionKey.slice(7)}`
      : selectedSectionKey.startsWith("lf_s_") ? "Added section"
        : sectionName || selectionData?.name || "Section";
  const selectedBlockName = selectedBlock?.settings?.heading || selectedDefinition?.name || "Block";
  const canDuplicateSelected = !!selectedBlock && !!selectionData &&
    selectionData.presets[0].blocks.length < (selectionData.max_blocks || 50) &&
    selectionData.presets[0].blocks.filter((block) => block.type === selectedBlock.type).length < (selectedDefinition?.limit || 50);
  function duplicateSelectedBlock() {
    if (!selectedBlock || !selectionData) return;
    const preset = selectionData.presets[0];
    const count = preset.blocks.filter((block) => block.type === selectedBlock.type).length;
    if (preset.blocks.length >= (selectionData.max_blocks || 50) || (selectedDefinition?.limit && count >= selectedDefinition.limit)) return;
    preset.blocks.splice(selection + 1, 0, structuredClone(selectedBlock));
    save(selectionData);
    select(selection + 1);
  }
  function removeSelectedBlock() {
    if (!selectedBlock || !selectionData) return;
    selectionData.presets[0].blocks.splice(selection, 1);
    save(selectionData);
    select(null);
    setSourceField(null);
  }

  return (
    <div ref={panel} className={"preview" + (expanded ? " expanded" : "")}>
      <div className="preview-tools">
        <button
          className="compare-toggle"
          aria-haspopup={expanded ? undefined : "dialog"}
          aria-expanded={expanded ? inlineCompare : compareOpen}
          disabled={!result.doc || busy}
          onClick={() => expanded ? setInlineCompare((value) => !value) : setCompareOpen(true)}
          title={expanded ? (inlineCompare ? "Show one preview" : "Compare desktop and mobile") : "Compare desktop and mobile previews"}
        >
          <Columns2 size={14} /> {expanded && inlineCompare ? "Single view" : "Compare"}
        </button>
        <div className="device-switch">
          <button aria-pressed={device === "desktop"} onClick={() => { setDevice("desktop"); setCustomWidth(0); }}>
            <Monitor size={14} />
            Desktop
          </button>
          <button aria-pressed={device === "tablet"} onClick={() => { setDevice("tablet"); setCustomWidth(0); }}>
            <Monitor size={14} />
            Tablet
          </button>
          <button aria-pressed={device === "mobile"} onClick={() => { setDevice("mobile"); setCustomWidth(0); }}>
            <Smartphone size={14} />
            Mobile
          </button>
        </div>
        <label className="preview-viewport-field"><span>Width</span><input type="number" min="320" max="1600" step="10" value={customWidth || width} onChange={(event) => { const next = Math.max(320, Math.min(1600, Number(event.target.value) || width)); setCustomWidth(next); setDevice(next <= 480 ? "mobile" : next <= 900 ? "tablet" : "desktop"); }} aria-label="Custom preview width" /></label>
        <button className="preview-mode-toggle" type="button" aria-pressed={darkPreview} onClick={() => setDarkPreview((value) => !value)}>{darkPreview ? "Light" : "Dark"}</button>
        <button className="preview-mode-toggle" type="button" aria-pressed={!outlines} onClick={() => setOutlines((value) => !value)}>{outlines ? "Outlines" : "Clean"}</button>
        <select className="preview-interaction" value={interaction} onChange={(event) => setInteraction(event.target.value)} aria-label="Simulate interaction"><option value="none">Interact</option><option value="hover">Hover state</option><option value="focus">Focus state</option><option value="menu">Mobile menu</option></select>
        <small className="preview-dims">
          {expanded && inlineCompare ? "1280px + 390px" : `${width}px${Math.round(singleScale * 100) > 0 && singleScale < 1 ? ` · ${Math.round(singleScale * 100)}%` : ""}`}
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
      {editing && selection !== null && (
        <div className="preview-selection-bar" aria-label="Selected preview element">
          <div className="preview-selection-path">
            <span>{selectedSectionName}</span>
            {selectedBlock && <><ChevronRight size={13} aria-hidden="true" /><strong>{selectedBlockName}</strong></>}
            {sourceField && <><ChevronRight size={13} aria-hidden="true" /><strong>{sourceField === "link_text" ? "Link" : sourceField[0].toUpperCase() + sourceField.slice(1)}</strong></>}
          </div>
          {selectedBlock && <div className="preview-selection-actions">
            <button type="button" onClick={duplicateSelectedBlock} disabled={!canDuplicateSelected} aria-label={`Duplicate ${selectedBlockName}`} title="Duplicate block"><Copy size={14} /></button>
            <button type="button" onClick={removeSelectedBlock} aria-label={`Remove ${selectedBlockName}`} title="Remove block"><Trash2 size={14} /></button>
          </div>}
        </div>
      )}
      <div className="lf-workspace">
        {editing && schema && (
          <Settings
            mobile={mobile}
            setMobile={(value) => { setMobile(value); setDevice(value ? "mobile" : "desktop"); setCustomWidth(0); }}
            errors={errors}
            code={code}
            selection={selection}
            focusField={sourceField}
            select={select}
            save={save}
            removeSection={removeSection}
            history={history}
            setHistory={setHistory}
            schema={schema}
            update={update}
            done={close}
            download={download}
          />
        )}
        <div className="stage" ref={stage}>
          {result.doc && (inlineCompare ? scale > 0 : singleScale > 0) ? (
            inlineCompare ? (
              <div className="stage-compare">
                {[['desktop', 1280], ['mobile', 390]].map(([device, frameWidth], index) => (
                  <div className="compare-frame" key={device} style={{ width: frameWidth * scale, height: bounds.height - 20 }}>
                    <b>{device === "desktop" ? <Monitor size={13} /> : <Smartphone size={13} />} {device === "desktop" ? "Desktop" : "Mobile"} · {frameWidth}px</b>
                    <iframe ref={(node) => { compareFrames.current[index] = node; }} data-device={device} onLoad={(event) => event.currentTarget.contentDocument?.querySelectorAll("[data-lf-carousel]").forEach(setupCarousel)} sandbox="allow-same-origin" referrerPolicy="no-referrer" title={`${device} comparison preview`} srcDoc={result.doc} style={{ width: frameWidth, height: Math.max(120, Math.floor((bounds.height - 30) / scale)), transform: "translateX(-50%) scale(" + scale + ")" }} />
                  </div>
                ))}
              </div>
            ) : (
              <iframe
                ref={(node) => {
                  frames.current[0] = node;
                }}
                data-device={device}
                onLoad={() =>
                  setDocumentNodes(
                    [frames.current[0]?.contentDocument].filter(Boolean),
                  )
                }
                sandbox="allow-same-origin"
                referrerPolicy="no-referrer"
                title="Section preview"
                srcDoc={result.doc}
                style={{
                  width,
                  height: Math.max(120, Math.floor(bounds.height / singleScale)),
                  transform: "translateX(-50%) scale(" + singleScale + ")",
                }}
              />
            )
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
      {!expanded && compareOpen && result.doc && (
        <div className="compare-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCompareOpen(false); }}>
          <section className="compare-dialog" role="dialog" aria-modal="true" aria-label="Compare desktop and mobile previews">
            <header className="compare-dialog-head"><div><strong>Preview comparison</strong><span>See your section at desktop and mobile sizes</span></div><button type="button" className="compare-close" aria-label="Close comparison" onClick={() => setCompareOpen(false)}><X size={18} /></button></header>
            <div className="compare-modal-stage" ref={compareStage}>
              <div className="stage-compare">
                {[["desktop", 1280], ["mobile", 390]].map(([device, frameWidth], index) => (
                  <div className="compare-frame" key={device} style={{ width: frameWidth * compareScale, height: compareBounds.height - 34 }}>
                    <b>{device === "desktop" ? <Monitor size={14} /> : <Smartphone size={14} />} {device === "desktop" ? "Desktop" : "Mobile"} · {frameWidth}px</b>
                    <iframe ref={(node) => { compareFrames.current[index] = node; }} data-device={device} onLoad={(event) => event.currentTarget.contentDocument?.querySelectorAll("[data-lf-carousel]").forEach(setupCarousel)} sandbox="allow-same-origin" referrerPolicy="no-referrer" title={`${device} comparison preview`} srcDoc={result.doc} style={{ width: frameWidth, height: Math.max(120, Math.floor((compareBounds.height - 40) / Math.max(compareScale, .01))), transform: "translateX(-50%) scale(" + compareScale + ")" }} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
      <div className="preview-info">
        Click to edit · Drag handles to reorder sections and blocks
      </div>
    </div>
  );
}

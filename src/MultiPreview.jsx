import React, { useContext, useEffect, useMemo, useState } from "react";
import { Archive, Check, LoaderCircle } from "lucide-react";
import { setupCarousel } from "./carousel.js";
import { Images } from "./ImagePicker";
import { previewDocument } from "./Preview";
import { validate } from "./validate";

export default function MultiPreview({ sections }) {
  const { files } = useContext(Images);
  const [previews, setPreviews] = useState({});
  const readySections = useMemo(
    () => sections.filter((section) => section.code),
    [sections],
  );

  useEffect(() => {
    let active = true;
    const workers = [];
    setPreviews({});

    for (const section of readySections) {
      const validation = validate(section.code);
      if (!validation.schema || validation.errors.length) {
        setPreviews((current) => ({
          ...current,
          [section.id]: { error: "This section needs a valid schema." },
        }));
        continue;
      }

      const worker = new Worker(
        new URL("./preview.worker.js", import.meta.url),
        { type: "module" },
      );
      workers.push(worker);
      worker.onmessage = ({ data }) => {
        if (!active) return;
        setPreviews((current) => ({
          ...current,
          [section.id]: data.error
            ? { error: data.error }
            : { doc: previewDocument(data.html, files) },
        }));
        worker.terminate();
      };
      worker.onerror = () => {
        if (!active) return;
        setPreviews((current) => ({
          ...current,
          [section.id]: { error: "Preview could not load." },
        }));
        worker.terminate();
      };
      worker.postMessage({ code: section.code, schema: validation.schema });
    }

    return () => {
      active = false;
      workers.forEach((worker) => worker.terminate());
    };
  }, [readySections, files]);

  return (
    <div className="multi-preview-list" aria-label="All generated section previews">
      <div className="multi-preview-intro">
        <div>
          <strong>All sections</strong>
          <span>Each preview represents a separate Shopify section file.</span>
        </div>
        <span className="multi-preview-count">
          <Archive size={13} /> {readySections.length} sections
        </span>
      </div>
      {readySections.map((section, index) => {
        const name = section.form.name.trim() || `Section ${index + 1}`;
        const preview = previews[section.id];
        return (
          <section className="multi-preview-section" key={section.id}>
            <header>
              <div className="multi-preview-title">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{name}</strong>
              </div>
              <span className="multi-preview-status" data-ready={!!preview?.doc}>
                {preview?.doc ? <Check size={13} /> : <LoaderCircle size={13} className="spin" />}
                {preview?.doc ? "Ready" : preview?.error ? "Unavailable" : "Rendering"}
              </span>
            </header>
            <div className="multi-preview-frame">
              {preview?.doc ? (
                <iframe
                  title={`${name} section preview`}
                  srcDoc={preview.doc}
                  sandbox="allow-same-origin"
                  referrerPolicy="no-referrer"
                  onLoad={(event) =>
                    event.currentTarget.contentDocument
                      ?.querySelectorAll("[data-lf-carousel]")
                      .forEach(setupCarousel)
                  }
                />
              ) : (
                <p role={preview?.error ? "alert" : "status"}>
                  {preview?.error || "Rendering preview…"}
                </p>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

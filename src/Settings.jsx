import ImagePicker from "./ImagePicker";
import { valueError } from "./values.js";
import { moveBlock } from "./blockOrder";
import React, { useState, useRef, useEffect } from "react";
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Plus,
  Undo2,
  Check,
  Download,
  Search,
  ChevronDown,
  ChevronRight,
  GripVertical,
} from "lucide-react";

function Field({ setting: s, value, onChange, draft, changeDraft }) {
  const errorId = React.useId();
  const issue = draft?.message || valueError(s, value);
  function apply(next) {
    let parsed = next;
    if (s.type === "number") {
      parsed =
        next === ""
          ? undefined
          : /^-?(?:\d+|\d*\.\d+)$/.test(next)
            ? Number(next)
            : NaN;
    }
    const message = valueError(s, parsed);
    changeDraft(message ? { value: next, message } : null);
    if (!message) onChange(parsed);
  }

  const attrs = {
    "aria-label": s.label || s.id,
    value: draft?.value ?? value ?? "",
    "aria-invalid": !!issue,
    "aria-describedby": issue ? errorId : undefined,
    onChange: (e) => apply(e.target.value),
  };
  if (s.type === "header") return <h4>{s.content}</h4>;
  if (s.type === "paragraph") return <p>{s.content}</p>;
  if (!s.id) return null;
  if (s.type === "image_picker")
    return (
      <ImagePicker label={s.label || s.id} value={value} onChange={onChange} />
    );
  let input;
  switch (s.type) {
    case "url":
      input = (
        <input
          {...attrs}
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://… or /pages/…"
        />
      );
      break;
    case "text":
      input = <input {...attrs} placeholder={s.placeholder} />;
      break;
    case "checkbox":
      input = (
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
        />
      );
      break;
    case "textarea":
    case "inline_richtext":
    case "richtext":
    case "html":
      input = <textarea {...attrs} />;
      break;
    case "select":
    case "radio":
      input = (
        <select {...attrs}>
          {s.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "number":
      input = <input {...attrs} inputMode="decimal" placeholder="Use source" />;
      break;
    case "range":
      input = (
        <div className="lf-row">
          <input
            {...attrs}
            type={s.type}
            min={s.min}
            max={s.max}
            step={s.step ?? "any"}
            placeholder="Use source"
            onChange={(e) =>
              onChange(
                e.target.value === "" ? undefined : e.target.valueAsNumber,
              )
            }
          />
          {s.type === "range" && (
            <output>
              {value}
              {s.unit}
            </output>
          )}
        </div>
      );
      break;
    case "color":
      input = (
        <div className="lf-row">
          <input
            type="color"
            aria-label={s.label + " picker"}
            value={value && !valueError(s, value) ? value : "#000000"}
            onChange={attrs.onChange}
          />
          <input {...attrs} placeholder="#rrggbb" />
        </div>
      );
      break;
    default:
      input = <small>Choose this resource in Shopify.</small>;
  }
  return (
    <label>
      {s.label || s.id}
      {input}
      {issue && (
        <small className="lf-error" role="alert" id={errorId}>
          {issue}
        </small>
      )}
      {s.info && <small>{s.info}</small>}
    </label>
  );
}

export default function Settings({
  mobile,
  setMobile,
  errors,
  code = "",
  schema,
  save,
  removeSection: removeSectionAction,
  history,
  setHistory,
  update,
  download,
  done,
  selection,
  select,
  focusField,
}) {
  const [textRole, setTextRole] = useState("heading");
  const [drafts, setDrafts] = useState({});
  const [filter, setFilter] = useState("");
  const [draggingKey, setDraggingKey] = useState(null);
  const [dropKey, setDropKey] = useState(null);
  const dragItem = useRef(null);
  const dragActions = useRef(null);
  const [expandedSections, setExpandedSections] = useState(() => new Set(["base"]));
  useEffect(() => {
    function clearDrag() {
      dragItem.current = null;
      setDraggingKey(null);
      setDropKey(null);
    }
    function targetAt(event, selector) {
      return document.elementFromPoint(event.clientX, event.clientY)?.closest(selector) || null;
    }
    function onPointerMove(event) {
      const item = dragItem.current;
      if (!item || item.pointerId !== event.pointerId) return;
      const distance = Math.hypot(event.clientX - item.startX, event.clientY - item.startY);
      if (!item.active && distance < 5) return;
      if (!item.active) {
        item.active = true;
        setDraggingKey(item.kind === "section" ? `section:${item.key}` : `block:${item.index}`);
      }
      event.preventDefault();
      if (item.kind === "block") {
        const target = targetAt(event, "[data-lf-drop-block]");
        const targetIndex = Number(target?.dataset.lfDropBlock);
        const targetType = target?.dataset.lfBlockType;
        setDropKey(target && targetType === item.type ? `block:${targetIndex}` : null);
        return;
      }
      const target = targetAt(event, "[data-lf-drop-section]");
      setDropKey(target ? `section:${target.dataset.lfDropSection}` : null);
    }
    function onPointerUp(event) {
      const item = dragItem.current;
      if (!item || item.pointerId !== event.pointerId) return;
      if (item.active) {
        const actions = dragActions.current;
        if (item.kind === "section") {
          const target = targetAt(event, "[data-lf-drop-section]");
          if (target) actions?.reorderSection(item.key, target.dataset.lfDropSection);
        } else {
          const target = targetAt(event, "[data-lf-drop-block]");
          if (target && target.dataset.lfBlockType === item.type) {
            actions?.move(item.index, Number(target.dataset.lfDropBlock));
          }
        }
      }
      clearDrag();
    }
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", clearDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", clearDrag);
    };
  }, []);
  const invalid = Object.values(drafts).some(Boolean);
  useEffect(() => setDrafts({}), [selection]);
  const selectedSectionKey = typeof selection === "string" && selection.startsWith("section:")
    ? selection.slice("section:".length)
    : null;
  const active = useRef(null);
  const panelRoot = useRef(null);
  useEffect(() => {
    if (active.current) active.current.scrollIntoView({ block: "nearest" });
  }, [selection]);
  useEffect(() => {
    if (!focusField || selection === null) return;
    const frame = requestAnimationFrame(() => {
      const scope = panelRoot.current?.querySelector(".lf-tree-child.is-selected") || panelRoot.current?.querySelector(".lf-tree-section.is-open .lf-tree-section-settings");
      if (!scope) return;
      const matching = [...scope.querySelectorAll("label")].find((label) => {
        const name = label.querySelector("input,textarea,select")?.getAttribute("aria-label")?.toLowerCase() || label.textContent.toLowerCase();
        return focusField === "link_text" ? /link text|link label/.test(name) : name.includes(focusField);
      });
      const control = focusField === "image" ? scope.querySelector("button[aria-label*='image'], button[aria-label*='Image']") : matching?.querySelector("input,textarea,select");
      control?.scrollIntoView({ block: "nearest" });
      control?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [selection, focusField]);

  const data = JSON.parse(schema);
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name });
  const blocks = preset.blocks ?? [];
  const rootSettings = data.settings || [];
  const addedSectionKeys = [...code.matchAll(/<!-- liquidforge-added-section:(lf_s_[a-z]+_\d+):start -->/g)].map((match) => match[1]);
  const standaloneSectionSettings = rootSettings.filter((setting) =>
    addedSectionKeys.some((key) =>
      setting.id?.startsWith(key + "_"),
    ),
  );
  const addedSectionSettings = rootSettings.filter((setting) =>
    /^(?:lf_slider_slide_|lf_slider_(?:desktop|mobile)_|lf_section_banner_)/.test(setting.id || "") ||
    /^(?:Image slider|Slider slide \d+|(?:Desktop|Mobile) slider image sizing|Announcement banner · (?:above|below)|(?:Desktop|Mobile) banner image · (?:above|below))$/.test(setting.content || "") ||
    standaloneSectionSettings.includes(setting),
  );
  const sliderSettings = addedSectionSettings.filter((setting) =>
    /^lf_slider_(?:desktop|mobile)_/.test(setting.id || "") ||
    /^(?:Image slider|(?:Desktop|Mobile) slider image sizing)$/.test(setting.content || ""),
  );
  const sliderBlockType = data.blocks?.find((block) => block.type === "lf_section_slider_slide");
  const sliderBlocks = blocks
    .map((block, index) => ({ block, index }))
    .filter(({ block }) => block.type === sliderBlockType?.type);
  const sectionSettings = rootSettings.filter((setting) => !addedSectionSettings.includes(setting));
  const addedSections = [
    ...addedSectionKeys.map((key) => {
      const settings = standaloneSectionSettings.filter((setting) =>
        setting.id?.startsWith(key + "_"),
      );
      const kindKey = key.match(/^lf_s_([a-z]+)_/)?.[1] || "content";
      const kind = ({ head: "heading", sub: "subheading", desc: "description", img: "image", btn: "button", slide: "slide" })[kindKey] || "content";
      const titleField = kind === "button" ? "label" : kind === "description" ? "desc" : kind === "image" ? "alt" : "head";
      const titleSetting = settings.find((setting) => setting.id === `${key}_${titleField}`);
      const title = preset.settings?.[titleSetting?.id] || titleSetting?.default;
      const fallback = { heading: "Heading", subheading: "Subheading", description: "Description", image: "Image", button: "Button", slide: "Slide" }[kind] || "Content";
      const number = Number(key.match(/_(\d+)$/)?.[1] || 1);
      return {
        key,
        name: title && kind !== "image" ? String(title).slice(0, 40) : `${fallback} ${number}`,
        settings,
      };
    }),
    ...(code.includes("<!-- liquidforge-section-slider:start -->")
      ? [{ key: "slider", name: "Image slider", settings: sliderSettings, blocks: sliderBlocks, orderSetting: "lf_slider_desktop_width" }]
      : []),
    ...["above", "below"].filter((position) =>
      rootSettings.some((setting) => setting.id === `lf_section_banner_${position}_enabled`),
    ).map((position) => ({
      key: `banner-${position}`,
      name: `Announcement banner · ${position}`,
      settings: addedSectionSettings.filter((setting) =>
        setting.id?.startsWith(`lf_section_banner_${position}_`) ||
        setting.content?.endsWith(`· ${position}`),
      ),
      orderSetting: `lf_section_banner_${position}_enabled`,
    })),
  ].sort((a, b) =>
    rootSettings.findIndex((setting) => setting.id === a.orderSetting) -
    rootSettings.findIndex((setting) => setting.id === b.orderSetting),
  );
  const sections = [
    ...((code.includes("<!-- liquidforge-base:start -->") ||
      (!code.includes("<!-- liquidforge-base:removed -->") && !addedSections.length))
      ? [{
          key: "base",
          name: data.name || "Main section",
          settings: sectionSettings,
          blocks: blocks
            .map((block, index) => ({ block, index }))
            .filter(({ block }) => block.type !== sliderBlockType?.type),
        }]
      : []),
    ...addedSections,
  ].sort((a, b) => {
    const marker = (key) => key === "base"
      ? "<!-- liquidforge-base:start -->"
      : key === "slider"
        ? "<!-- liquidforge-section-slider:start -->"
        : key === "banner-above"
          ? "{% # forge banner section_banner_above %}"
          : key === "banner-below"
            ? "{% # forge banner section_banner_below %}"
            : key.startsWith("lf_s_")
              ? `<!-- liquidforge-added-section:${key}:start -->`
            : "";
    const first = code.indexOf(marker(a.key));
    const second = code.indexOf(marker(b.key));
    if (first >= 0 && second >= 0) return first - second;
    if (first >= 0) return -1;
    if (second >= 0) return 1;
    return 0;
  });
  const types = (data.blocks || []).filter(
    (t) => t.name && t.type && !t.type.startsWith("@"),
  );
  const selectedSection = sections.find((section) => section.key === selectedSectionKey);
  const activeBlock = typeof selection === "number" ? blocks[selection] : null;
  const activeBlockType = activeBlock && types.find((type) => type.type === activeBlock.type);
  const activeSettingsCount = selectedSection?.settings.length || activeBlockType?.settings.length || 0;
  const showFilter = activeSettingsCount > 8;
  const query = filter.trim().toLowerCase();
  useEffect(() => {
    const key = selectedSectionKey || (typeof selection === "number" ? (sliderBlocks.some((item) => item.index === selection) ? "slider" : "base") : null);
    if (key) setExpandedSections((previous) => new Set(previous).add(key));
  }, [selection, selectedSectionKey]);

  function commit() {
    save(data);
  }
  function fields(def, target, settings = def.settings || []) {
    const roles = ["heading", "description", "link"].filter((role) =>
      settings.some((s) => s.id === "type_" + role + "_desktop_size"),
    );
    const current = roles.includes(textRole) ? textRole : roles[0];
    const deviceName = mobile ? "mobile" : "desktop";
    const prefix = "type_" + current + "_" + deviceName + "_";
    const isTypography = (s) =>
      /^type_(heading|description|link)_(desktop|mobile)_/.test(s.id) ||
      /^(Heading|Description|Link) typography · (Desktop|Mobile)$/.test(
        s.content,
      );
    const matchesFilter = (s) => {
      if (!query) return true;
      if (s.type === "header" || s.type === "paragraph") return false;
      const hay = `${s.label || ""} ${s.id || ""} ${s.info || ""}`.toLowerCase();
      return hay.includes(query);
    };
    return (
      <>
        {!!roles.length && !query && (
          <details className="typography">
            <summary>Typography</summary>
            <div className="type-tabs">
              {roles.map((role) => (
                <button
                  key={role}
                  aria-pressed={current === role}
                  onClick={() => setTextRole(role)}
                >
                  {role[0].toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
            <div className="type-devices">
              {["Desktop", "Mobile"].map((device, i) => (
                <button
                  key={device}
                  aria-label={device + " typography"}
                  aria-pressed={mobile === Boolean(i)}
                  onClick={() => setMobile(Boolean(i))}
                >
                  {device}
                </button>
              ))}
            </div>
            {settings.filter((s) => s.id?.startsWith(prefix)).map(renderField)}
            <small>Clear values to restore the source style.</small>
          </details>
        )}
        {settings.map((s, i) =>
          isTypography(s) || !matchesFilter(s) ? null : renderField(s, i),
        )}
      </>
    );
    function renderField(s, i) {
      if (
        s.type === "header" &&
        /^Image(?: \d+)? · (Desktop|Mobile)$/.test(s.content)
      ) {
        if (s.content.endsWith("Mobile")) return null;
        return (
          <div
            className="image-devices"
            key={i}
            aria-label="Image size and alignment"
          >
            {["Desktop", "Mobile"].map((device, j) => (
              <button
                key={device}
                aria-label={device + " image settings"}
                aria-pressed={mobile === Boolean(j)}
                onClick={() => setMobile(Boolean(j))}
              >
                {device} image
              </button>
            ))}
          </div>
        );
      }
      const device = s.id?.match(
        /^image(?:_\d+)?_(desktop|mobile)_(?:width|height|align|radius)$/,
      )?.[1];
      if (!query && device && device !== (mobile ? "mobile" : "desktop"))
        return null;
      return (
        <Field
          key={s.id || i}
          setting={s}
          draft={drafts[s.id]}
          changeDraft={(draft) =>
            setDrafts((old) => ({ ...old, [s.id]: draft }))
          }
          value={target.settings?.[s.id] ?? s.default}
          onChange={(v) => {
            // Store each block instance separately. Never rewrite the shared block definition.
            const values = (target.settings ??= {});
            if (v === undefined || (v === "" && target === preset))
              delete values[s.id];
            else values[s.id] = v;
            if (s.default !== undefined && valueError(s, s.default))
              delete s.default;
            if (s.type === "image_picker" && v) {
              const fallback = def.settings.find(
                (setting) =>
                  setting.id ===
                  s.id.replace(/^image(?=_|$)/, "original_image_url"),
              );
              if (fallback) {
                if (valueError(fallback, values[fallback.id]))
                  delete values[fallback.id];
                if (valueError(fallback, fallback.default))
                  delete fallback.default;
              }
            }
            if (
              target === preset &&
              !["url", "image_picker"].includes(s.type)
            ) {
              if (v === "" || v === undefined) delete s.default;
              else s.default = v;
            }
            commit();
          }}
        />
      );
    }
  }
  function canAdd(t) {
    return (
      blocks.length < Math.min(50, data.max_blocks ?? 50) &&
      blocks.filter((b) => b.type === t.type).length < (t.limit ?? 50)
    );
  }
  function add(t, index = blocks.length, copy) {
    const b = copy ? structuredClone(copy) : { type: t.type, settings: {} };
    delete b.id;
    blocks.splice(index, 0, b);
    preset.blocks = blocks;
    select(index);
    commit();
  }
  function move(i, j) {
    moveBlock(blocks, i, j);
    select(j);
    commit();
  }
  function beginPointerDrag(event, item) {
    if (event.button !== 0) return;
    event.preventDefault();
    dragItem.current = {
      ...item,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    };
  }
  function reorderSection(fromKey, toKey) {
    if (fromKey === toKey) return;
    const from = sections.findIndex((section) => section.key === fromKey);
    const to = sections.findIndex((section) => section.key === toKey);
    if (from < 0 || to < 0) return;
    const reordered = [...sections];
    const [section] = reordered.splice(from, 1);
    reordered.splice(to, 0, section);
    data.settings = reordered.flatMap((item) => item.settings);
    setExpandedSections((previous) => {
      const next = new Set(previous);
      next.delete(fromKey);
      return next;
    });
    const selectionBelongsToSection =
      selectedSectionKey === fromKey ||
      (fromKey === "base" && typeof selection === "number") ||
      (fromKey === "slider" && typeof selection === "number" && sliderBlocks.some((item) => item.index === selection));
    if (selectionBelongsToSection) select(null);
    save(data, reordered.map((item) => item.key));
  }
  function removeSection(section) {
    const removedIds = section.settings.map((setting) => setting.id).filter(Boolean);
    data.settings = (data.settings || []).filter((setting) => !section.settings.includes(setting));
    for (const id of removedIds) delete preset.settings?.[id];
    if (section.key === "base") {
      const retainedTypes = new Set(section.key === "base" && code.includes("<!-- liquidforge-section-slider:start -->") ? ["lf_section_slider_slide"] : []);
      data.blocks = (data.blocks || []).filter((block) => retainedTypes.has(block.type));
      preset.blocks = (preset.blocks || []).filter((block) => retainedTypes.has(block.type));
      if (!data.blocks.length) delete data.blocks;
      if (!preset.blocks.length) delete preset.blocks;
      if (!data.blocks) delete data.max_blocks;
    } else if (section.key === "slider") {
      data.blocks = (data.blocks || []).filter((block) => block.type !== "lf_section_slider_slide");
      preset.blocks = (preset.blocks || []).filter((block) => block.type !== "lf_section_slider_slide");
      if (!data.blocks.length) delete data.blocks;
      if (!preset.blocks.length) delete preset.blocks;
      if (!data.blocks) delete data.max_blocks;
    }
    const remaining = sections.filter((item) => item.key !== section.key);
    setExpandedSections((previous) => {
      const next = new Set(previous);
      next.delete(section.key);
      return next;
    });
    select(null);
    removeSectionAction(section.key, data, remaining.map((item) => item.key));
  }
  function toggleSection(section) {
    const isExpanded = expandedSections.has(section.key);
    if (isExpanded && selectedSectionKey === section.key) {
      setExpandedSections((previous) => {
        const next = new Set(previous);
        next.delete(section.key);
        return next;
      });
      select(null);
      return;
    }
    setExpandedSections((previous) => new Set(previous).add(section.key));
    select(`section:${section.key}`);
  }
  dragActions.current = { reorderSection, move };
  return (
    <div className="lf-panel" ref={panelRoot}>
      <div className="lf-heading">
        <strong>Sections and blocks</strong>
        <button
          title="Undo last edit"
          aria-label="Undo last edit"
          disabled={!history.length && !invalid}
          onClick={() => {
            if (invalid) {
              setDrafts({});
              return;
            }
            update(history.at(-1));
            setHistory(history.slice(0, -1));
            select(null);
          }}
        >
          <Undo2 size={15} />
        </button>
      </div>
      {showFilter && (
        <div className="lf-settings-filter">
          <Search aria-hidden="true" />
          <input
            type="search"
            aria-label="Filter settings"
            placeholder="Filter settings (padding, color…)"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      )}
      <div className="lf-scroll lf-section-tree">
        {sections.map((section, sectionIndex) => {
          const expanded = expandedSections.has(section.key);
          const sectionSelected = selectedSectionKey === section.key;
          const sectionBlocks = section.blocks || [];
          const childCount = sectionBlocks.length;
          return (
            <div
              className={
                "lf-tree-section" +
                (expanded ? " is-open" : "") +
                (draggingKey === `section:${section.key}` ? " is-dragging" : "") +
                (dropKey === `section:${section.key}` ? " is-drop-target" : "")
              }
              key={section.key}
              data-lf-drop-section={section.key}
            >
              <div className="lf-tree-parent-row">
                <button
                  ref={sectionSelected ? active : null}
                  className={"lf-tree-parent" + (sectionSelected ? " is-selected" : "")}
                  aria-expanded={expanded}
                  aria-label={`${sectionIndex + 1}. ${section.name}${childCount ? `, ${childCount} ${section.key === "slider" ? "slides" : "blocks"}` : ""}`}
                  onClick={() => toggleSection(section)}
                >
                  {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  <span>{sectionIndex + 1}. {section.name}</span>
                  {childCount > 0 && (
                    <small title={`${childCount} ${section.key === "slider" ? "slides" : "blocks"}`}>{childCount}</small>
                  )}
                </button>
                <button
                  type="button"
                  className="lf-tree-drag-handle lf-tree-section-handle"
                  aria-label={`Drag ${section.name} to reorder sections`}
                  aria-description="Use the up and down arrow keys to reorder"
                  title="Drag to reorder section"
                  disabled={sections.length < 2}
                  onPointerDown={(event) => beginPointerDrag(event, { kind: "section", key: section.key })}
                  onClick={(event) => event.preventDefault()}
                  onKeyDown={(event) => {
                    if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
                    event.preventDefault();
                    const target = sections[sectionIndex + (event.key === "ArrowUp" ? -1 : 1)];
                    if (target) reorderSection(section.key, target.key);
                  }}
                >
                  <GripVertical size={15} />
                </button>
                <button
                  type="button"
                  className="lf-tree-delete-handle"
                  aria-label={`Remove ${section.name}`}
                  title="Remove section"
                  onClick={() => removeSection(section)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              {expanded && (
                <div className="lf-tree-children">
                    {sectionBlocks.map(({ block, index }, childIndex) => {
                    const type = types.find((item) => item.type === block.type);
                    if (!type) return null;
                    const heading = type.settings?.find((setting) => setting.id === "heading") ||
                      type.settings?.find((setting) => setting.type === "text");
                    const fullName = block.settings?.[heading?.id] || heading?.default || type.name;
                    const author = /quote|testimonial/i.test(`${type.type} ${type.name}`)
                      ? block.settings?.description?.replace(/^[\s—–-]+/, "").trim()
                      : "";
                    const compactName = author ? `Quote · ${author}` : fullName;
                    const positions = blocks
                      .map((item, itemIndex) => item.type === block.type ? itemIndex : -1)
                      .filter((itemIndex) => itemIndex !== -1);
                    const positionIndex = positions.indexOf(index);
                    const selected = selection === index;
                    return (
                      <div
                        className={
                          "lf-tree-child" +
                          (selected ? " is-selected" : "") +
                          (draggingKey === `block:${index}` ? " is-dragging" : "") +
                          (dropKey === `block:${index}` ? " is-drop-target" : "")
                        }
                        key={`block-${index}`}
                        data-lf-drop-block={index}
                        data-lf-block-type={block.type}
                      >
                        <div className="lf-tree-child-header">
                          <button
                            type="button"
                            className="lf-tree-drag-handle lf-tree-block-handle"
                            aria-label={`Drag ${type.name} ${childIndex + 1} to reorder blocks`}
                            aria-description="Use the up and down arrow keys to reorder"
                            title="Drag to reorder block"
                            disabled={positions.length < 2}
                            onPointerDown={(event) => beginPointerDrag(event, { kind: "block", sectionKey: "base", index, type: block.type })}
                            onClick={(event) => event.stopPropagation()}
                            onKeyDown={(event) => {
                              if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
                              event.preventDefault();
                              const target = positions[positionIndex + (event.key === "ArrowUp" ? -1 : 1)];
                              if (target !== undefined) move(index, target);
                            }}
                          >
                            <GripVertical size={14} />
                          </button>
                        <button
                          ref={selected ? active : null}
                          className="lf-tree-child-name"
                          aria-expanded={selected}
                          title={fullName}
                          onClick={() => select(selected ? null : index)}
                        >
                          <span>{childIndex + 1}. {compactName}</span>
                        </button>
                        </div>
                        {selected && (
                          <>
                            <div className="lf-row lf-block-actions">
                              <button title="Move up" aria-label="Move up" disabled={!positionIndex} onClick={() => move(index, positions[positionIndex - 1])}><ArrowUp size={14} /></button>
                              <button title="Move down" aria-label="Move down" disabled={positionIndex === positions.length - 1} onClick={() => move(index, positions[positionIndex + 1])}><ArrowDown size={14} /></button>
                              <button title="Duplicate block" aria-label="Duplicate block" disabled={!canAdd(type)} onClick={() => add(type, index + 1, block)}><Copy size={14} /></button>
                              <button title="Remove block" aria-label="Remove block" onClick={() => { blocks.splice(index, 1); select(null); commit(); }}><Trash2 size={14} /></button>
                            </div>
                            {fields(type, block)}
                          </>
                        )}
                      </div>
                    );
                  })}
                  {(section.key === "base"
                    ? types.filter((type) => type.type !== sliderBlockType?.type)
                    : section.key === "slider"
                      ? types.filter((type) => type.type === sliderBlockType?.type)
                      : []).map((type) => (
                    <button
                      key={type.type}
                      className="lf-add"
                      disabled={!canAdd(type)}
                      onClick={() => add(type, blocks.findLastIndex((block) => block.type === type.type) < 0 ? blocks.length : blocks.findLastIndex((block) => block.type === type.type) + 1)}
                    >
                      <Plus size={15} /> Add {type.name}
                    </button>
                  ))}
                  {sectionSelected && (
                    <div className="lf-tree-section-settings">
                      <h4>Section settings</h4>
                      {fields({ ...data, settings: section.settings }, preset, section.settings)}
                    </div>
                  )}
                  {sectionBlocks.length === 0 && !sectionSelected && (
                    <small className="lf-tree-empty">No blocks in this section.</small>
                  )}
                  <button
                    type="button"
                    className="lf-remove-section"
                    onClick={() => removeSection(section)}
                  >
                    <Trash2 size={14} /> Remove section
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="lf-footer">
        <small className={invalid || errors.length ? "lf-error" : ""}>
          {invalid
            ? "Invalid edits aren’t saved. Correct the field or use Undo."
            : errors[0] || "Changes are included in your Liquid file."}
        </small>
        <div className="lf-row">
          <button disabled={invalid} onClick={done}>
            <Check size={15} />
            Done
          </button>
          <button
            className="lf-download"
            disabled={invalid || !!errors.length}
            onClick={download}
          >
            <Download size={15} />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}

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
  schema,
  save,
  history,
  setHistory,
  update,
  download,
  done,
  selection,
  select,
}) {
  const [textRole, setTextRole] = useState("heading");
  const [drafts, setDrafts] = useState({});
  const invalid = Object.values(drafts).some(Boolean);
  useEffect(() => setDrafts({}), [selection]);
  const blocksTab = selection !== null;
  const active = useRef(null);
  useEffect(() => {
    if (active.current) active.current.scrollIntoView({ block: "nearest" });
  }, [selection]);

  const data = JSON.parse(schema);
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name });
  const blocks = preset.blocks ?? [];
  const types = (data.blocks || []).filter(
    (t) => t.name && t.type && !t.type.startsWith("@"),
  );
  function commit() {
    save(data);
  }
  function fields(def, target) {
    const settings = def.settings || [];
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
    return (
      <>
        {!!roles.length && (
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
        {settings.map((s, i) => (isTypography(s) ? null : renderField(s, i)))}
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
      if (device && device !== (mobile ? "mobile" : "desktop")) return null;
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
  return (
    <div className="lf-panel">
      <div className="lf-heading">
        <strong>{data.name}</strong>
        <button
          title="Undo last edit"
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
          <Undo2 />
        </button>
      </div>
      <div className="lf-switch">
        <button aria-pressed={!blocksTab} onClick={() => select(null)}>
          Section
        </button>
        <button
          aria-pressed={blocksTab}
          onClick={() => select(selection ?? -1)}
        >
          Blocks ({blocks.length})
        </button>
      </div>
      <div className="lf-scroll" key={String(blocksTab)}>
        {!blocksTab ? (
          fields(data, preset)
        ) : (
          <>
            {blocks.map((b, i) => {
              const t = types.find((x) => x.type === b.type);
              if (!t) return <p key={i}>{b.type} · Manage in Shopify</p>;
              const positions = blocks
                .map((x, j) => (x.type === b.type ? j : -1))
                .filter((j) => j !== -1);
              const pos = positions.indexOf(i);
              const heading =
                t.settings?.find((s) => s.id === "heading") ??
                t.settings?.find((s) => s.type === "text");
              return (
                <div className="lf-block" key={i}>
                  <button
                    ref={selection === i ? active : null}
                    className="lf-name"
                    aria-expanded={selection === i}
                    onClick={() => select(selection === i ? -1 : i)}
                  >
                    {i + 1}.{" "}
                    {b.settings?.[heading?.id] || heading?.default || t.name}
                  </button>
                  {selection === i && (
                    <>
                      <div className="lf-row">
                        <button
                          title="Move up"
                          disabled={!pos}
                          onClick={() => move(i, positions[pos - 1])}
                        >
                          <ArrowUp />
                        </button>
                        <button
                          title="Move down"
                          disabled={pos === positions.length - 1}
                          onClick={() => move(i, positions[pos + 1])}
                        >
                          <ArrowDown />
                        </button>
                        <button
                          title="Duplicate block"
                          disabled={!canAdd(t)}
                          onClick={() => add(t, i + 1, b)}
                        >
                          <Copy />
                        </button>
                        <button
                          title="Remove block"
                          onClick={() => {
                            blocks.splice(i, 1);
                            select(-1);
                            commit();
                          }}
                        >
                          <Trash2 />
                        </button>
                      </div>
                      {fields(t, b)}
                    </>
                  )}
                </div>
              );
            })}
            {!types.length && (
              <p>
                No block types in this section. Repeated elements in the source
                create blocks.
              </p>
            )}
            {types.map((t) => (
              <button
                key={t.type}
                className="lf-add"
                disabled={!canAdd(t)}
                onClick={() =>
                  add(
                    t,
                    blocks.findLastIndex((b) => b.type === t.type) < 0
                      ? blocks.length
                      : blocks.findLastIndex((b) => b.type === t.type) + 1,
                  )
                }
              >
                <Plus />
                Add {t.name}
              </button>
            ))}
          </>
        )}
      </div>
      <div className="lf-footer">
        <small className={invalid || errors.length ? "lf-error" : ""}>
          {invalid
            ? "Invalid edits aren’t saved. Correct the field or use Undo."
            : errors[0] || "Changes are included in your Liquid file."}
        </small>
        <div className="lf-row">
          <button disabled={invalid} onClick={done}>
            <Check />
            Done
          </button>
          <button
            className="lf-download"
            disabled={invalid || !!errors.length}
            onClick={download}
          >
            <Download />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}

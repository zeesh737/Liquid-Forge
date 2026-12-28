import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { ImagePlus, RefreshCw, Trash2, Download } from "lucide-react";

export const Images = createContext(null);
const prefix = "shopify://shop_images/";
const accept = "image/jpeg,image/png,image/webp,image/gif";
export function useImageLibrary() {
  const [files, setFiles] = useState({});
  const urls = useRef(new Set());
  function clear() {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current.clear();
    setFiles({});
  }
  useEffect(
    () => () => {
      for (const url of urls.current) URL.revokeObjectURL(url);
    },
    [],
  );
  function add(file, url, width, height, ext) {
    const stem =
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^A-Za-z0-9_-]+/g, "-")
        .slice(0, 96) || "image";
    let name = stem + "." + ext;
    for (let i = 2; files[prefix + name]; i++)
      name = stem + "-" + i + "." + ext;
    urls.current.add(url);
    setFiles((old) => ({
      ...old,
      [prefix + name]: { url, width, height, name },
    }));
    return prefix + name;
  }
  return { files, clear, add };
}
async function extension(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const sig = String.fromCharCode(...bytes);
  if (sig.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (sig.startsWith("\xff\xd8\xff"))
    return /\.jpeg$/i.test(file.name) ? "jpeg" : "jpg";
  if (/^GIF8[79]a/.test(sig)) return "gif";
  if (sig.startsWith("RIFF") && sig.slice(8) === "WEBP") return "webp";
  throw Error("Choose a JPG, PNG, WebP or GIF image.");
}
export default function ImagePicker({ label, value, onChange }) {
  const library = useContext(Images);
  const [error, setError] = useState(""),
    [loading, setLoading] = useState(false),
    [over, setOver] = useState(false);
  const input = useRef(),
    latest = useRef();
  latest.current = { library, onChange };
  const image = library.files[value];
  const entries = Object.entries(library.files);
  function choose(ref) {
    setError("");
    latest.current.onChange(ref);
  }
  async function upload(file) {
    if (!file || loading) return;
    setLoading(true);
    setError("");
    let url;
    const element = input.current;
    try {
      if (file.size > 20 * 1024 * 1024)
        throw Error("Choose an image smaller than 20 MB.");
      const ext = await extension(file);
      url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      try {
        await img.decode();
      } catch {
        throw Error("This image could not be opened. Try another file.");
      }
      if (input.current !== element) return;
      const ref = latest.current.library.add(
        file,
        url,
        img.naturalWidth,
        img.naturalHeight,
        ext,
      );
      url = null;
      choose(ref);
    } catch (e) {
      setError(e.message);
    } finally {
      if (url) URL.revokeObjectURL(url);
      setLoading(false);
    }
  }
  return (
    <div className="picker">
      <div className="picker-label">{label}</div>
      <input
        hidden
        ref={input}
        type="file"
        aria-label={"Upload " + label}
        accept={accept}
        onChange={(e) => {
          upload(e.target.files[0]);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className={"pick-zone" + (over ? " over" : "")}
        disabled={loading}
        onClick={() => input.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files[0]);
        }}
      >
        {image ? <img src={image.url} alt={image.name} /> : <ImagePlus />}
        <span>
          {image && <RefreshCw />}
          {loading
            ? "Reading image…"
            : image
              ? "Replace image"
              : "Select image"}
        </span>
        {!image && <small>or drop a JPG, PNG, WebP or GIF · 20 MB</small>}
      </button>
      {error && (
        <small className="lf-error" role="alert">
          {error}
        </small>
      )}
      {value && (
        <>
          <div className="picker-actions">
            <b>{image?.name || value}</b>
            <button
              title="Remove image"
              disabled={loading}
              onClick={() => choose(undefined)}
            >
              <Trash2 />
            </button>
          </div>
          {image && (
            <small>
              {image.width} × {image.height} px · Local preview only. Upload to
              Shopify Files with this name before using the section.{" "}
              <a href={image.url} download={image.name}>
                <Download />
                Save image
              </a>
            </small>
          )}
        </>
      )}
      {entries.length > 0 && (
        <details>
          <summary>Local images ({entries.length})</summary>
          <div className="picker-grid">
            {entries.map(([ref, item]) => (
              <button
                key={ref}
                disabled={loading}
                title={item.name}
                aria-pressed={value === ref}
                onClick={() => choose(ref)}
              >
                <img src={item.url} alt={item.name} />
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

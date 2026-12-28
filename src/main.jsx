import { About, SiteFooter } from "./About";
import { generateLocal } from "./generate.js";
import { htmlError } from "./html";
import { cleanLiquid } from "./markers";
import { Images, useImageLibrary } from "./ImagePicker";
import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Eye,
  CircleHelp,
  Moon,
  Sun,
  RotateCcw,
  FileCode2,
  SlidersHorizontal,
  CodeXml,
  Braces,
  Copy,
  Download,
  Sparkles,
  Send,
  LoaderCircle,
  X,
  Check,
  FileText,
} from "lucide-react";
import Prism from "prismjs";
import "prismjs/components/prism-markup-templating";
import "prismjs/components/prism-liquid";
import "prismjs/components/prism-json";
import "prismjs/themes/prism-tomorrow.css";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "./style.css";
import html from "../samples/features.html?raw";
import Preview from "./Preview";
import { validate } from "./validate";

const blank = { name: "", html: "", css: "", js: "", notes: "" };
const example = {
  ...blank,
  name: "Store benefits",
  html,
  css: `.features { padding: 48px 6%; text-align: center; }
.cards { display: flex; gap: 24px; flex-wrap: wrap; }
.card {
  flex: 1 1 240px;
  padding: 18px 32px;
  background: #f5f3ff;
  border-radius: 16px;
}
.benefit-icon { display: block; margin: 0 auto; object-fit: contain; }
.card h3 { margin: 10px 0; }
.card p { margin: 8px 0; }`,
};
function Illustration() {
  return (
    <svg className="art" viewBox="0 0 220 148" aria-hidden="true">
      <defs>
        <linearGradient id="top" x2=".4" y2="1">
          <stop stopColor="#c4afff" />
          <stop offset="1" stopColor="#7552ed" />
        </linearGradient>
        <path
          id="sheet"
          d="M103 9Q110 5 117 9L173 38Q182 43 173 48L117 78Q110 82 103 78L47 48Q38 43 47 38Z"
        />
        <path
          id="star"
          d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9"
          fill="#bdabff"
        />
      </defs>
      {[54, 36, 18, 4, 0].map((y, i) => (
        <use
          key={y}
          href="#sheet"
          y={y}
          fill={["#292442", "#393064", "#523b9b", "#6845d9", "url(#top)"][i]}
          stroke={i === 4 ? "#d5caff" : "#9972ff"}
        />
      ))}
      <g
        transform="matrix(1 .52 -1 .52 110 43)"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M-13 -10L-23 0L-13 10M13 -10L23 0L13 10M4 -16L-4 16" />
      </g>
      <use href="#star" x="32" y="26" />
      <use href="#star" x="189" y="87" />
      <use href="#star" transform="translate(162 10) scale(.56)" />
      <use href="#star" transform="translate(54 120) scale(.5)" />
    </svg>
  );
}
function CommandExamples({ label, disabled, onPick }) {
  return (
    <select
      aria-label={label}
      disabled={disabled}
      value=""
      onChange={(e) => onPick(e.target.value)}
    >
      <option value="" disabled>
        {label}
      </option>
      <option>Add subheading</option>
      <option>Add a heading "New arrivals" above the section</option>
      <option>
        Add a button labeled "Shop now" linking to /collections/all
      </option>
      <option>Add an image below the section</option>
      <option>Create an image slider with 3 slides</option>
      <option>Add another slide</option>
      <option>Add two more cards</option>
      <option>Add a new block titled "Our story"</option>
      <option>Insert a paragraph saying "Free delivery this week"</option>
      <option>Change the first button color to red</option>
      <option>Duplicate the first card</option>
      <option>Remove the last slide</option>
      <option>Move the slider above the heading</option>
      <option>Add a banner below the section</option>
      <option>Add a banner above the section with text "Summer sale"</option>
      <option>Set desktop padding to 32px and mobile to 16px</option>
      <option>Set the background color to navy and text color to white</option>
      <option>Set container width to 1200px and center it</option>
      <option>Replace "Old" with "New"</option>
    </select>
  );
}
import Home from "./Home";

function App() {
  const [route, setRoute] = useState(() => location.hash);
  const about = route === "#about";
  const generator = route === "#generator";
  useEffect(() => {
    const navigate = () => {
      setRoute(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    document.title = about
      ? "About LiquidForge"
      : "LiquidForge · Shopify section generator";
  }, [about]);
  const changeInput = useRef(null);
  const library = useImageLibrary();
  const [form, set] = useState(blank),
    [tab, T] = useState("html"),
    [view, setView] = useState("liquid"),
    [code, C] = useState(""),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [change, F] = useState(""),
    [dark, D] = useState(false),
    [copied, K] = useState(false);
  const openSettings = useRef(false);
  const help = useRef(),
    lines = useRef(),
    output = useRef();
  const field = (k) => ({
    disabled: busy,
    value: form[k],
    onChange: (e) => set({ ...form, [k]: e.target.value }),
  });
  const report = code && !busy ? validate(code) : { schema: "", errors: [] };
  const schema = view === "schema";
  const shown = schema ? report.schema : cleanLiquid(code);
  const problem = React.useMemo(
    () => (form.html ? htmlError(form.html) : ""),
    [form.html],
  );
  const [attempted, attempt] = useState(false);
  const htmlIssue = problem || (attempted && !form.html ? htmlError("") : "");
  useEffect(() => {
    if (busy && output.current)
      output.current.scrollTop = output.current.scrollHeight;
  }, [code, busy]);
  function reset(data) {
    library.clear();
    attempt(false);
    set(data);
    T("html");
    setView("liquid");
    C("");
    E("");
    F("");
  }
  async function run(edit = false) {
    attempt(true);
    if (!form.html.trim() || problem) {
      T("html");
      return E("");
    }
    B(true);
    E("");
    if (schema) setView("liquid");
    C("");
    let result = "";
    try {
      await generateLocal(
        { ...form, ...(edit ? { previous: code, change } : {}) },
        (event) => {
          if (event.notice) E(event.notice);
          if (event.text) {
            result += event.text;
            C(result);
          }
        },
      );
      if (!result.trim()) throw Error("Empty conversion result. Try again.");
      C(
        result
          .trim()
          .replace(/^```[^\n]*\n/, "")
          .replace(/```$/, "")
          .trim(),
      );
      F("");
    } catch (e) {
      C(code);
      E(e.message + (code ? " Previous output restored." : ""));
    } finally {
      B(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(shown);
      K(true);
      setTimeout(() => K(false), 1500);
    } catch {
      E("Clipboard unavailable. Select and copy the code manually.");
    }
  }
  function download() {
    if (report.errors.length || busy || !code) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([cleanLiquid(code)], { type: "text/plain" }),
    );
    a.download =
      (form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "section") + ".liquid";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <Images.Provider value={library}>
      <div className={dark ? "app dark" : "app"}>
        <header className="forge-mast">
          <nav aria-label="Main navigation">
            <a
              className="header-brand"
              href="#home"
              aria-label="LiquidForge home"
            >
              <strong>
                <i aria-hidden="true">
                  <Layers />
                </i>
                LiquidForge
              </strong>
            </a>
            <div className="mast-pages">
              <a
                className="site-nav-link"
                href="#home"
                aria-current={!about && !generator ? "page" : undefined}
              >
                Home
              </a>
              <a
                className="site-nav-link"
                href="#generator"
                aria-current={generator ? "page" : undefined}
              >
                Generator
              </a>
              <a
                className="site-nav-link"
                href="#about"
                aria-current={about ? "page" : undefined}
              >
                About
              </a>
            </div>
            <button
              aria-label="How it works"
              onClick={() => help.current.showModal()}
            >
              <CircleHelp />
              <span className="help-label">How it works</span>
            </button>
            <button
              className="theme"
              aria-label="Toggle theme"
              onClick={() => D(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </nav>
        </header>
        <dialog ref={help}>
          <button aria-label="Close" onClick={() => help.current.close()}>
            <X />
          </button>
          <h2>How it works</h2>
          <p>
            Paste HTML and add optional CSS, JavaScript and notes. Conversion
            runs locally. Matching repeated elements become blocks.
          </p>
          <p>
            Review the Liquid and schema checks. Request edits below the output.
            Every section includes colors, container width, alignment and
            separate desktop and mobile spacing. Leave a spacing field blank to
            keep the source style or enter 0 to remove it.
          </p>
          <p>
            Try “Set desktop padding to 32px and mobile to 16px” or replace
            "Old" with "New". Try “Add a banner below the section” or{" "}
            <code>Add a banner above the section with text "Summer sale"</code>.
            Use Command examples beside Notes for buttons, images, headings,
            sliders and blocks. Combine requests with semicolons or put one
            command per line. Try “Change the first button color to red”,
            “Remove the last slide” or “Move the slider above the heading”.
            Click a new item in Preview to edit it. Buttons default to
            /collections/all. Sliders start with three editable slides.
          </p>
          <p>
            In Preview, open Settings to edit the section and its blocks. Edits
            update the current Liquid file immediately. Download it before
            regenerating or refreshing. Preview uses the first preset and can
            load HTTPS images. Scripts and navigation are disabled. Download the
            file into the sections folder of a development theme and preview it
            before publishing.
          </p>
        </dialog>
        {!about && !generator && <Home />}
        {about && <About />}
        <main hidden={!generator}>
          <section>
            <div>
              <h1>Section generator</h1>
              <p>
                Turn HTML, CSS and JavaScript into editable Shopify sections.
              </p>
            </div>
            <button disabled={busy} onClick={() => reset(blank)}>
              <RotateCcw />
              Reset
            </button>
            <button
              disabled={busy}
              className="outline"
              onClick={() => reset(example)}
            >
              <FileCode2 />
              Load example
            </button>
          </section>
          {error && <aside role="alert">{error}</aside>}
          <div className="grid">
            <article>
              <h2>
                <SlidersHorizontal />
                Section input
              </h2>
              <div className="fields">
                <label>
                  Section name
                  <input
                    {...field("name")}
                    placeholder="e.g. Featured collection"
                  />
                </label>
                <div className="editor">
                  <div className="tabs">
                    {["html", "css", "js"].map((k, i) => (
                      <button
                        key={k}
                        className={tab === k ? "active" : ""}
                        onClick={() => T(k)}
                      >
                        {
                          [
                            <CodeXml />,
                            <span className="hash">#</span>,
                            <b>JS</b>,
                          ][i]
                        }
                        {k.toUpperCase()}
                        {!i && <em>*</em>}
                      </button>
                    ))}
                  </div>
                  <div className="source">
                    <div ref={lines}>
                      {Array.from(
                        { length: Math.max(25, form[tab].split("\n").length) },
                        (_, i) => (
                          <div key={i}>{i + 1}</div>
                        ),
                      )}
                    </div>
                    <textarea
                      key={tab}
                      aria-label={tab}
                      aria-invalid={tab === "html" && !!htmlIssue}
                      aria-describedby={
                        tab === "html" && htmlIssue ? "html-error" : undefined
                      }
                      wrap="off"
                      spellCheck={false}
                      {...field(tab)}
                      onScroll={(e) =>
                        (lines.current.scrollTop = e.target.scrollTop)
                      }
                      placeholder={
                        tab === "html"
                          ? "<!-- Paste your HTML here -->"
                          : "/* Paste your " + tab.toUpperCase() + " here */"
                      }
                    />
                  </div>
                </div>
                {htmlIssue && (
                  <aside id="html-error" role="alert">
                    {htmlIssue}
                  </aside>
                )}
                <div>
                  <div className="note-tools">
                    <label htmlFor="notes">
                      Notes <small>(optional)</small>
                    </label>
                    <CommandExamples
                      label="Command examples"
                      disabled={busy}
                      onPick={(notes) => set({ ...form, notes })}
                    />
                  </div>
                  <label>
                    <textarea
                      id="notes"
                      {...field("notes")}
                      placeholder="e.g. Set mobile padding to 16px and center the text"
                    />
                  </label>
                </div>
                <button
                  className="generate"
                  disabled={busy}
                  onClick={() => run()}
                >
                  {busy ? (
                    <>
                      <LoaderCircle className="spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles />
                      Generate section
                    </>
                  )}
                </button>
              </div>
            </article>
            <article className="right">
              <h2>
                <CodeXml />
                Generated output
                <span className="status">
                  {busy
                    ? "Generating"
                    : code
                      ? report.errors.length
                        ? "Check schema"
                        : "Validated"
                      : "Waiting for input"}
                </span>
              </h2>
              <div className="console">
                <div className="tabs">
                  <button
                    className={view === "liquid" ? "active" : ""}
                    onClick={() => setView("liquid")}
                  >
                    <FileText />
                    Liquid
                  </button>
                  <button
                    disabled={busy}
                    className={schema ? "active" : ""}
                    onClick={() => setView("schema")}
                  >
                    <Braces />
                    Schema
                  </button>
                  <button
                    disabled={busy || !code}
                    className={view === "preview" ? "active" : ""}
                    onClick={() => {
                      openSettings.current = false;
                      setView("preview");
                    }}
                  >
                    <Eye />
                    Preview
                  </button>
                  {view !== "preview" && (
                    <button
                      className="settings-shortcut"
                      disabled={!report.editable}
                      onClick={() => {
                        openSettings.current = true;
                        setView("preview");
                      }}
                    >
                      <SlidersHorizontal />
                      Settings
                    </button>
                  )}
                  <button
                    title="Copy"
                    disabled={!shown || busy || !!report.errors.length}
                    onClick={copy}
                  >
                    {copied ? <Check /> : <Copy />}
                  </button>
                  <button
                    title="Download .liquid"
                    disabled={!code || busy || !!report.errors.length}
                    onClick={download}
                  >
                    <Download />
                  </button>
                </div>
                {view === "preview" ? (
                  <Preview
                    startEditing={openSettings.current}
                    code={busy ? "" : code}
                    schema={report.schema}
                    update={C}
                    download={download}
                    valid={report.editable}
                    errors={report.errors}
                    busy={busy}
                  />
                ) : code ? (
                  <pre ref={output}>
                    <code
                      dangerouslySetInnerHTML={{
                        __html: Prism.highlight(
                          shown || "No schema found",
                          schema
                            ? Prism.languages.json
                            : Prism.languages.liquid,
                          schema ? "json" : "liquid",
                        ),
                      }}
                    />
                  </pre>
                ) : (
                  <div className="empty">
                    <Illustration />
                    <h3>
                      {busy
                        ? "Generating your section…"
                        : "Your " +
                          (schema ? "schema" : "Liquid code") +
                          " will appear here"}
                    </h3>
                    <p>
                      {busy
                        ? "Waiting for the first lines of code."
                        : "Add your HTML and click Generate section to start."}
                    </p>
                  </div>
                )}
              </div>
              {!!report.errors.length && (
                <aside role="alert">
                  {report.errors.map((e, i) => (
                    <div key={i}>{e}</div>
                  ))}
                </aside>
              )}
              <div className="note-tools change-tools">
                <label htmlFor="change-request">Request changes</label>
                <CommandExamples
                  label="Change examples"
                  disabled={!code || busy}
                  onPick={(value) => {
                    F(value);
                    changeInput.current?.focus();
                  }}
                />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(true);
                }}
              >
                <input
                  disabled={!code || busy}
                  ref={changeInput}
                  id="change-request"
                  placeholder="Describe your changes..."
                  value={change}
                  onChange={(e) => F(e.target.value)}
                />
                <button
                  aria-label="Request changes"
                  disabled={!code || busy || !change.trim()}
                >
                  <Send />
                </button>
              </form>
            </article>
          </div>
        </main>
        <SiteFooter />
      </div>
    </Images.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);

import { About, SiteFooter } from "./About";
import Home from "./Home";
import Preview from "./Preview";
import MultiPreview from "./MultiPreview";
import { generateLocal } from "./generate.js";
import { htmlError } from "./html";
import { cleanLiquid } from "./markers";
import { Images, useImageLibrary } from "./ImagePicker";
import { validate } from "./validate";
import { interpretCommand } from "./commandInterpret";
import { createZip } from "./zip";
import { starters } from "./starters";
import { pickSourceElement } from "./sourceSelection";
import { formatStarter } from "./formatStarter.js";
import React, { useState, useRef, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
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
  AlertCircle,
  Trash2,
  Maximize,
  Minimize,
  ChevronDown,
  ChevronRight,
  Search,
  Plus,
  Archive,
  History,
  Star,
  Keyboard,
  CheckCircle2,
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

const noteQuickChips = [
  ["+ Banner below", "Add a banner below the section"],
  ["+ 3-Slide slider", "Create an image slider section with 3 slides"],
  ["Mobile padding 16px", "Set desktop padding to 32px and mobile to 16px"],
  ["Center container", "Set container width to 1200px and center it"],
];

const changeQuickChips = [
  ["+ Button", 'Add a button labeled "Shop now" linking to /collections/all'],
  ["Duplicate card", "Duplicate the first card"],
  ["Add slide", "Add another slide"],
  ["Navy theme", "Set the background color to navy and text color to white"],
];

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

const commandGroups = [
  { title: "Add content", items: [
    'Add a heading "New arrivals" above the section',
    'Add a heading "Featured collection" above the section',
    "Add subheading",
    'Add a subheading "Made for the everyday" below the section',
    'Add a description saying "Designed for everyday adventures"',
    'Add a button labeled "Shop now" linking to /collections/all',
    'Add a button labeled "Learn more" linking to /pages/about',
    'Add a button labeled "View collection" linking to /collections/summer',
    'Add a CTA labeled "Contact us" linking to /pages/contact',
    "Add an image below the section",
    'Add an image from /files/camp.jpg with alt "Camp essentials"',
    'Add an image from /files/summer.jpg with alt "Summer collection"',
    "Create an image slider section with 3 slides",
    "Create a 4-slide image slider",
    "Add another slide",
    'Add a slide titled "Made for the outdoors"',
    "Add two more cards",
    'Add a card titled "Our story"',
    'Add a new block titled "Our story"',
    'Insert a paragraph saying "Free delivery this week"',
    "Add a banner section below the section",
    'Add a banner above the section with text "Summer sale"',
  ] },
  { title: "Edit content", items: [
    'Change the first button color to red',
    'Change the first button background color to navy',
    'Change the first heading to "Shop the collection"',
    'Change the second card heading to "Easy returns"',
    'Change the last card heading to "Made for you"',
    'Change the first button label to "Explore"',
    'Change the first button link to /collections/new-arrivals',
    'Change the first card description to "Built for every day"',
    'Change the last slide heading to "Plan your next trip"',
    'Change the first image alt text to "Camping essentials"',
    'Change the first heading color to #643ee8',
    'Replace "Old" with "New"',
  ] },
  { title: "Arrange blocks", items: [
    "Duplicate the first card",
    "Duplicate the second card",
    "Duplicate the first button",
    "Duplicate the last slide",
    "Remove the last slide",
    "Remove the first card",
    "Remove the third card",
    "Move the slider above the heading",
    "Move the first card to the bottom",
    "Move the second card to the top",
    "Move the first slide to the bottom",
    "Move the first button below the heading",
  ] },
  { title: "Style and responsive layout", items: [
    "Set desktop padding to 32px and mobile to 16px",
    "Set desktop padding top to 40px",
    "Set desktop padding left and right to 28px",
    "Set mobile padding to 20px",
    "Set mobile padding top and bottom to 24px",
    "Set desktop margin bottom to 32px",
    "Set mobile margin to 24px",
    "Set the background color to navy and text color to white",
    "Set background color to #f5f3ff",
    "Set text alignment to center",
    "Set text alignment to left",
    "Set container width to 1200px and center it",
    "Set container width to 1080px",
    "Set container to full width",
    "Set gap to 24px",
    "Set border radius to 16px",
    "Set font size to 28px",
  ] },
];

function CommandExamples({ label, disabled, onPick }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [popupStyle, setPopupStyle] = useState({});
  const root = useRef(null);
  const popover = useRef(null);
  function toggle() {
    if (open) return setOpen(false);
    const rect = root.current.getBoundingClientRect();
    const width = Math.min(420, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
    const below = Math.max(0, window.innerHeight - rect.bottom - 20);
    const above = Math.max(0, rect.top - 20);
    const placeBelow = below >= 300 || below >= above;
    const maxHeight = Math.max(180, Math.min(430, placeBelow ? below : above));
    const top = placeBelow
      ? Math.min(rect.bottom + 8, window.innerHeight - maxHeight - 12)
      : Math.max(12, rect.top - maxHeight - 8);
    setPopupStyle({ position: "fixed", zIndex: 120, left, top, width, maxHeight });
    setQuery("");
    setOpen(true);
  }
  useEffect(() => {
    if (!open) return;
    const outside = (event) => { if (!root.current?.contains(event.target) && !popover.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", escape, true);
    window.addEventListener("resize", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); window.removeEventListener("scroll", escape, true); window.removeEventListener("resize", escape); };
  }, [open]);
  const normalized = query.trim().toLowerCase();
  const visibleGroups = commandGroups
    .filter((group) => category === "All" || group.title === category)
    .map((group) => ({ ...group, items: group.items.filter((item) => item.toLowerCase().includes(normalized)) }))
    .filter((group) => group.items.length);
  return (
    <div className="command-picker" ref={root}>
      <button type="button" className="command-picker-trigger" aria-label={label} aria-expanded={open} aria-haspopup="dialog" disabled={disabled} onClick={toggle}>
        <Sparkles size={12} /> {label} <ChevronDown size={12} className={open ? "is-open" : ""} />
      </button>
      {open && createPortal(<div ref={popover} className="command-picker-popover" style={popupStyle} role="dialog" aria-label={label}>
        <div className="command-picker-head"><div><strong>Pick a command</strong><span>Choose an example to edit before applying.</span></div><button type="button" aria-label="Close examples" onClick={() => setOpen(false)}><X size={15}/></button></div>
        <label className="command-search"><Search size={15}/><input aria-label="Filter command examples" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search commands…"/></label>
        <div className="command-categories" role="tablist" aria-label="Command categories">
          {["All", ...commandGroups.map((group) => group.title)].map((name) => <button key={name} type="button" role="tab" aria-selected={category === name} className={category === name ? "is-selected" : ""} onClick={() => setCategory(name)}>{name === "Style and responsive layout" ? "Style" : name}</button>)}
        </div>
        <div className="command-picker-list">{visibleGroups.length ? visibleGroups.map((group) => <section key={group.title}><h4>{group.title}</h4>{group.items.map((item) => <button type="button" key={item} onClick={() => { onPick(item); setOpen(false); setQuery(""); }}>{item}<ChevronRight size={13}/></button>)}</section>) : <p className="command-empty">No matching examples. Try “image”, “padding”, or “duplicate”.</p>}</div>
      </div>, document.querySelector(".app") || document.body)}
    </div>
  );
}

function initialDark() {
  try {
    const saved = localStorage.getItem("lf-theme");
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {}
  return false;
}

function App() {
  const [route, setRoute] = useState(() => location.pathname);
  const [pageLoading, setPageLoading] = useState(false);
  const about = route.startsWith("/about");
  const generator = route.startsWith("/generator");

  useEffect(() => {
    const navigate = () => {
      setPageLoading(true);
      setRoute(location.pathname);
      window.scrollTo(0, 0);
      window.setTimeout(() => setPageLoading(false), 220);
    };
    const clickLink = (event) => {
      const link = event.target.closest("a[href]");
      if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = new URL(link.href, location.href);
      if (target.origin !== location.origin || target.pathname === location.pathname || !["/", "/about/", "/generator/"].includes(target.pathname)) return;
      event.preventDefault();
      setPageLoading(true);
      window.setTimeout(() => {
        history.pushState({}, "", target.pathname);
        setRoute(target.pathname);
        window.scrollTo(0, 0);
        window.setTimeout(() => setPageLoading(false), 220);
      }, 140);
    };
    window.addEventListener("popstate", navigate);
    document.addEventListener("click", clickLink);
    return () => { window.removeEventListener("popstate", navigate); document.removeEventListener("click", clickLink); };
  }, []);

  useEffect(() => {
    document.title = about
      ? "About LiquidForge"
      : "LiquidForge · Shopify section generator";
  }, [about]);

  const changeInput = useRef(null);
  const library = useImageLibrary();
  const [form, set] = useState(blank);
  const [sections, setSections] = useState([
    { id: "section-1", form: blank, code: "" },
  ]);
  const [activeSectionId, setActiveSectionId] = useState("section-1");
  const sectionCounter = useRef(1);
  const [tab, T] = useState("html");
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [view, setView] = useState("liquid");
  const [viewAllSections, setViewAllSections] = useState(false);
  const [code, C] = useState("");
  const [busy, B] = useState(false);
  const [error, E] = useState("");
  const [change, F] = useState("");
  const [dark, D] = useState(initialDark);
  const [copied, K] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const openSettings = useRef(false);
  const [settingsRequest, setSettingsRequest] = useState(0);
  const previousHtmlValid = useRef(false);
  const [generateHintKey, setGenerateHintKey] = useState(0);
  const generateButton = useRef(null);
  const scrollNudgeFrame = useRef(0);
  const help = useRef();
  const starterGallery = useRef();
  const versionsDialog = useRef();
  const starterFormatRequest = useRef(0);
  const [onboardingStep, setOnboardingStep] = useState(null);
  const [versions, setVersions] = useState([]);
  const [versionName, setVersionName] = useState("");
  const [versionCompare, setVersionCompare] = useState(null);
  const [editorSearch, setEditorSearch] = useState("");
  const [editorReplace, setEditorReplace] = useState("");
  const [starterQuery, setStarterQuery] = useState("");
  const [starterCategory, setStarterCategory] = useState("All");
  const [favoriteStarters, setFavoriteStarters] = useState(() => {
    try { return JSON.parse(localStorage.getItem("lf-favorite-starters") || "[]"); } catch { return []; }
  });
  const [recentStarters, setRecentStarters] = useState(() => {
    try { return JSON.parse(localStorage.getItem("lf-recent-starters") || "[]"); } catch { return []; }
  });
  const [sourceSelection, setSourceSelection] = useState(null);
  const sourcePickId = useRef(0);
  const generatedHtml = useRef({});
  const lines = useRef();
  const sourceInput = useRef();
  const outputPane = useRef();

  function notify(msg) {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(""), 2100);
  }

  function saveVersion(label, snapshotForm = form, snapshotCode = code) {
    if (!snapshotCode?.trim() && !snapshotForm?.html?.trim()) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setVersions((current) => [{
      id,
      label: label || "Automatic snapshot",
      created: new Date().toISOString(),
      form: structuredClone(snapshotForm),
      code: snapshotCode || "",
    }, ...current].slice(0, 30));
  }

  async function formatCurrentCode() {
    if (!form[tab]?.trim()) return;
    const formatted = await formatStarter({ ...blank, ...form });
    updateField(tab, formatted[tab] || "");
    notify(`${tab.toUpperCase()} formatted`);
  }

  function replaceCode(replaceAll = false) {
    if (!editorSearch) return;
    const source = form[tab] || "";
    const next = replaceAll
      ? source.split(editorSearch).join(editorReplace)
      : source.replace(editorSearch, editorReplace);
    if (next !== source) updateField(tab, next);
  }

  function goToLine(line) {
    const target = sourceInput.current;
    const number = Math.max(1, Number(line) || 1);
    if (!target) return;
    const linesBefore = (form[tab] || "").split("\n").slice(0, number - 1);
    const position = Math.min((form[tab] || "").length, linesBefore.join("\n").length + (linesBefore.length ? 1 : 0));
    target.focus();
    target.setSelectionRange(position, position);
    const lineHeight = 22;
    target.scrollTop = Math.max(0, (number - 3) * lineHeight);
  }

  const starterItems = useMemo(() => {
    const builtIn = { id: "store-benefits", name: "Store benefits", description: "Editable cards with icons, links and responsive settings.", icon: "✧", form: example, category: "Featured" };
    return [builtIn, ...starters.map((starter) => ({
      ...starter,
      id: starter.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || starter.name,
      category: /carousel|slider/i.test(starter.name) ? "Carousel" : /banner|hero|story/i.test(starter.name) ? "Layout" : /faq|quote/i.test(starter.name) ? "Content" : "Featured",
    }))];
  }, [example]);
  const visibleStarters = useMemo(() => {
    const query = starterQuery.trim().toLowerCase();
    return starterItems.filter((starter) => {
      const matchesQuery = !query || `${starter.name} ${starter.description}`.toLowerCase().includes(query);
      const matchesCategory = starterCategory === "All" || (starterCategory === "Favorites" ? favoriteStarters.includes(starter.id) : starterCategory === "Recent" ? recentStarters.includes(starter.id) : starter.category === starterCategory);
      return matchesQuery && matchesCategory;
    }).sort((a, b) => recentStarters.indexOf(a.id) - recentStarters.indexOf(b.id));
  }, [starterItems, starterQuery, starterCategory, favoriteStarters, recentStarters]);

  function markStarterRecent(id) {
    setRecentStarters((current) => [id, ...current.filter((item) => item !== id)].slice(0, 8));
  }

  useEffect(() => {
    try {
      localStorage.setItem("lf-theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  useEffect(() => {
    try { localStorage.setItem("lf-favorite-starters", JSON.stringify(favoriteStarters)); } catch {}
  }, [favoriteStarters]);
  useEffect(() => {
    try { localStorage.setItem("lf-recent-starters", JSON.stringify(recentStarters)); } catch {}
  }, [recentStarters]);
  useEffect(() => {
    if (!generator) return;
    try {
      if (!localStorage.getItem("lf-onboarding-complete")) {
        const timer = window.setTimeout(() => setOnboardingStep(0), 350);
        return () => window.clearTimeout(timer);
      }
    } catch {}
  }, [generator]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    setSections((current) =>
      current.map((section) =>
        section.id === activeSectionId
          ? section.form === form && section.code === code
            ? section
            : { ...section, form, code }
          : section,
      ),
    );
  }, [activeSectionId, form, code]);

  useEffect(() => {
    if (!editorExpanded) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setEditorExpanded(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [editorExpanded]);

  useEffect(() => {
    const stopScrollNudge = () => {
      if (scrollNudgeFrame.current) cancelAnimationFrame(scrollNudgeFrame.current);
      scrollNudgeFrame.current = 0;
    };
    window.addEventListener("wheel", stopScrollNudge, { passive: true });
    window.addEventListener("touchstart", stopScrollNudge, { passive: true });
    window.addEventListener("pointerdown", stopScrollNudge, { passive: true });
    return () => {
      stopScrollNudge();
      window.removeEventListener("wheel", stopScrollNudge);
      window.removeEventListener("touchstart", stopScrollNudge);
      window.removeEventListener("pointerdown", stopScrollNudge);
    };
  }, []);

  function nudgeGenerateButtonIntoView() {
    requestAnimationFrame(() => {
      const button = generateButton.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      const edgeSpace = 28;
      const scrollBy = rect.bottom > window.innerHeight - edgeSpace
        ? rect.bottom - (window.innerHeight - edgeSpace)
        : rect.top < edgeSpace
          ? rect.top - edgeSpace
          : 0;
      if (!scrollBy) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollBy({ top: scrollBy, behavior: "auto" });
        return;
      }

      if (scrollNudgeFrame.current) cancelAnimationFrame(scrollNudgeFrame.current);
      const start = window.scrollY;
      const distance = scrollBy;
      const duration = Math.min(850, Math.max(480, Math.abs(distance) * 1.4));
      const startedAt = performance.now();
      const move = (now) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = progress < 0.5
          ? 4 * progress ** 3
          : 1 - ((-2 * progress + 2) ** 3) / 2;
        window.scrollTo(0, start + distance * eased);
        if (progress < 1) scrollNudgeFrame.current = requestAnimationFrame(move);
        else scrollNudgeFrame.current = 0;
      };
      scrollNudgeFrame.current = requestAnimationFrame(move);
    });
  }

  function updateField(k, value, inputType = "") {
    set((current) => ({ ...current, [k]: value }));
    if (k !== "html") return;

    const valid = !!value.trim() && !htmlError(value);
    if (valid && (!previousHtmlValid.current || inputType === "insertFromPaste")) {
      setGenerateHintKey((current) => current + 1);
      nudgeGenerateButtonIntoView();
    }
    previousHtmlValid.current = valid;
  }

  const field = (k) => ({
    disabled: busy,
    value: form[k],
    onChange: (e) => updateField(k, e.target.value, e.nativeEvent?.inputType || ""),
  });

  const report = useMemo(
    () => (code && !busy ? validate(code) : { schema: "", errors: [] }),
    [code, busy],
  );
  const schema = view === "schema";
  const shown = schema ? report.schema : cleanLiquid(code);

  const schemaStats = useMemo(() => {
    if (!report.schema) return null;
    try {
      const parsed = JSON.parse(report.schema);
      return {
        settings: parsed.settings?.filter((s) => s.id).length || 0,
        blocks: parsed.presets?.[0]?.blocks?.length || 0,
      };
    } catch {
      return null;
    }
  }, [report.schema]);

  const highlightedCode = useMemo(() => {
    if (!code || view === "preview") return "";
    return Prism.highlight(
      shown || "No schema found",
      schema ? Prism.languages.json : Prism.languages.liquid,
      schema ? "json" : "liquid",
    );
  }, [code, shown, schema, view]);

  const shownLines = useMemo(
    () => (shown ? shown.split("\n").length : 0),
    [shown],
  );
  const inputLineCount = useMemo(
    () => form[tab].split("\n").length,
    [form, tab],
  );

  const problem = useMemo(
    () => (form.html ? htmlError(form.html) : ""),
    [form.html],
  );
  const [attempted, attempt] = useState(false);
  const htmlIssue = problem || (attempted && !form.html ? htmlError("") : "");

  // Scroll to top when generation finishes so user sees the section markup first.
  const inputCard = useRef(null);
  const resultCard = useRef(null);
  const [cleared, setCleared] = useState({});
  function jumpTo(card) {
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: "start" });
  }
  const wasBusy = useRef(false);
  useEffect(() => {
    if (busy && outputPane.current) {
      outputPane.current.scrollTop = outputPane.current.scrollHeight;
    } else if (wasBusy.current && !busy && outputPane.current) {
      outputPane.current.scrollTop = 0;
    }
    wasBusy.current = busy;
  }, [code, busy]);

  function buildAnotherSection() {
    const id = `section-${++sectionCounter.current}`;
    setSections((current) => [
      ...current.map((section) =>
        section.id === activeSectionId ? { ...section, form, code } : section,
      ),
      { id, form: blank, code: "" },
    ]);
    setActiveSectionId(id);
    set(blank);
    T("html");
    C("");
    E("");
    F("");
    setView("liquid");
    setViewAllSections(false);
    setEditorExpanded(false);
    setCleared({});
    attempt(false);
    previousHtmlValid.current = false;
  }

  function openWorkspaceSection(id) {
    if (id === activeSectionId) return;
    const target = sections.find((section) => section.id === id);
    if (!target) return;
    setActiveSectionId(id);
    set(target.form || blank);
    C(target.code || "");
    E("");
    F("");
    T("html");
    setView("liquid");
    setViewAllSections(false);
    setCleared({});
    attempt(false);
    previousHtmlValid.current = !!target.form?.html?.trim() && !htmlError(target.form.html);
  }

  function removeWorkspaceSection(id) {
    if (sections.length < 2) return;
    const index = sections.findIndex((section) => section.id === id);
    if (index < 0) return;
    const remaining = sections.filter((section) => section.id !== id);
    setSections(remaining);
    if (id === activeSectionId) {
      const target = remaining[Math.min(index, remaining.length - 1)];
      setActiveSectionId(target.id);
      set(target.form || blank);
      C(target.code || "");
      E("");
      F("");
      T("html");
      setView("liquid");
      setViewAllSections(false);
      setCleared({});
      attempt(false);
      previousHtmlValid.current = !!target.form?.html?.trim() && !htmlError(target.form.html);
    }
  }

  function downloadAllSections() {
    const currentSections = sections.map((section) =>
      section.id === activeSectionId ? { ...section, form, code } : section,
    );
    const ready = currentSections.filter((section) => section.code.trim());
    if (ready.length < 2 || busy) return;
    const invalid = ready.find((section) => validate(section.code).errors.length);
    if (invalid) {
      E(`Fix the schema in “${invalid.form.name || "Untitled section"}” before downloading all sections.`);
      return;
    }

    const used = new Set();
    const files = ready.map((section, index) => {
      const base = (section.form.name || `section-${index + 1}`)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `section-${index + 1}`;
      let filename = `${base}.liquid`;
      let suffix = 2;
      while (used.has(filename)) filename = `${base}-${suffix++}.liquid`;
      used.add(filename);
      return { name: filename, content: cleanLiquid(section.code) };
    });
    const url = URL.createObjectURL(createZip(files));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "liquidforge-sections.zip";
    anchor.click();
    notify(`Downloaded ${files.length} Shopify sections`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function reset(data, msg, clearWorkspace = false) {
    if (code || form.html) saveVersion("Before reset");
    setSourceSelection(null);
    if (clearWorkspace) generatedHtml.current = {};
    else delete generatedHtml.current[activeSectionId];
    library.clear();
    setCleared({});
    attempt(false);
    setViewAllSections(false);
    if (clearWorkspace) {
      const id = `section-${++sectionCounter.current}`;
      setSections([{ id, form: data, code: "" }]);
      setActiveSectionId(id);
    }
    previousHtmlValid.current = !!data.html.trim() && !htmlError(data.html);
    if (previousHtmlValid.current) {
      setGenerateHintKey((current) => current + 1);
      nudgeGenerateButtonIntoView();
    }
    set(data);
    T("html");
    setView("liquid");
    C("");
    E("");
    F("");
    if (msg) notify(msg);
  }

  async function run(edit = false) {
    if (!edit) setSourceSelection(null);
    attempt(true);
    if (!edit && (!form.html.trim() || problem)) {
      T("html");
      return E("");
    }

    let targetSection = null;
    let instruction = change;
    if (edit) {
      for (const section of [...sections].sort(
        (a, b) => (b.form?.name?.length || 0) - (a.form?.name?.length || 0),
      )) {
        const name = section.form?.name?.trim();
        if (!name) continue;
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const targetPattern = new RegExp(
          `^\\s*(?:(?:for|in|on)\\s+)?(?:"${escaped}"|'${escaped}'|${escaped})\\s*:\\s*(.+)$`,
          "i",
        );
        const match = instruction.trim().match(targetPattern);
        if (match) {
          targetSection = section;
          instruction = match[1];
          break;
        }
      }
    }
    const targetForm = targetSection?.id === activeSectionId ? form : targetSection?.form || form;
    const targetCode = targetSection?.id === activeSectionId ? code : targetSection?.code || code;
    if (edit && (!targetCode || !targetForm.html.trim() || htmlError(targetForm.html))) {
      E(targetSection
        ? `Generate “${targetForm.name || "this section"}” before requesting changes.`
        : "Generate a section before requesting changes.");
      return;
    }

    if (edit) saveVersion(`Before: ${instruction.trim().slice(0, 48) || "change"}`, targetForm, targetCode);
    else if (code) saveVersion("Before regeneration");

    B(true);
    E("");
    if (schema) setView("liquid");
    if (!edit || !targetSection || targetSection.id === activeSectionId) C("");
    let result = "";
    try {
      await generateLocal(
        {
          ...(edit ? targetForm : form),
          ...(edit ? { previous: targetCode, change: instruction } : {}),
        },
        (event) => {
          if (event.notice) E(event.notice);
          if (event.text) {
            result += event.text;
            if (!targetSection || targetSection.id === activeSectionId)
              C(result);
          }
        },
      );
      if (!result.trim()) throw Error("Empty conversion result. Try again.");
      const complete =
        result
          .trim()
          .replace(/^```[^\n]*\n/, "")
          .replace(/```$/, "")
          .trim();
      C(complete);
      if (!edit) generatedHtml.current[activeSectionId] = form.html;
      if (edit && targetSection) {
        setSections((current) =>
          current.map((section) =>
            section.id === targetSection.id
              ? { ...section, form: targetForm, code: complete }
              : section,
          ),
        );
        if (targetSection.id !== activeSectionId) {
          setActiveSectionId(targetSection.id);
          set(targetForm);
        }
      }
      F("");
      if (edit) notify(targetSection && targetSection.id !== activeSectionId
        ? `Updated ${targetForm.name || "section"}`
        : "Changes applied");
      else if (
        matchMedia("(max-width: 980px)").matches &&
        location.pathname.startsWith("/generator")
      ) {
        requestAnimationFrame(() => jumpTo(resultCard));
      }
    } catch (e) {
      if (!edit || !targetSection || targetSection.id === activeSectionId)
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
      notify(schema ? "Schema JSON copied" : "Liquid code copied");
      setTimeout(() => K(false), 1600);
    } catch {
      E("Clipboard unavailable. Select and copy the code manually.");
    }
  }

  function download() {
    if (report.errors.length || busy || !code) return;
    const filename =
      (form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "section") + ".liquid";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([cleanLiquid(code)], { type: "text/plain" }),
    );
    a.download = filename;
    a.click();
    notify(`Downloaded ${filename}`);
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function handleEditorKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!busy) run();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const value = form[tab];
      const next = value.slice(0, start) + "  " + value.slice(end);
      set({ ...form, [tab]: next });
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  }

  const statusState = busy
    ? "busy"
    : code
      ? report.errors.length
        ? "error"
        : "valid"
      : "idle";

  const workspaceSections = useMemo(
    () =>
      sections.map((section) =>
        section.id === activeSectionId ? { ...section, form, code } : section,
      ),
    [sections, activeSectionId, form, code],
  );
  const generatedSectionCount = workspaceSections.filter((section) => section.code).length;

  return (
    <Images.Provider value={library}>
      <div className={dark ? "app dark" : "app"}>
        {pageLoading && <div className="page-transition" role="status" aria-label="Loading page"><span className="page-transition-mark"><Layers aria-hidden="true"/></span><span className="page-transition-bar"/></div>}
        <header className="forge-mast">
          <nav aria-label="Main navigation">
            <a
              className="header-brand"
              href="/"
              aria-label="LiquidForge home"
            >
              <strong>
                <i aria-hidden="true">
                  <Layers />
                </i>
                LiquidForge
              </strong>
              <span className="header-tagline">Shopify section builder</span>
            </a>
            <div className="mast-pages">
              <a
                className="site-nav-link"
                href="/generator/"
                aria-current={generator ? "page" : undefined}
              >
                <CodeXml aria-hidden="true" />
                Generator
              </a>
              <a
                className="site-nav-link"
                href="/about/"
                aria-current={about ? "page" : undefined}
              >
                <Sparkles aria-hidden="true" />
                About
              </a>
            </div>
            <button
              className="help-trigger"
              aria-label="How it works"
              onClick={() => help.current.showModal()}
            >
              <CircleHelp />
              <span className="help-label">How it works</span>
            </button>
            <button
              className="theme"
              aria-label="Toggle theme"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => D(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </nav>
        </header>

        <dialog
          ref={help}
          className="help-dialog"
          onClick={(e) => {
            if (e.target === help.current) help.current.close();
          }}
        >
          <div className="help-head">
            <h2>
              <CircleHelp size={19} /> How it works
            </h2>
            <button aria-label="Close" onClick={() => help.current.close()}>
              <X size={17} />
            </button>
          </div>
          <div className="help-body">
            <div className="help-steps">
              <div className="help-step">
                <span>01</span>
                <strong>Paste markup</strong>
                <p>Add HTML plus optional CSS, JS, and layout notes.</p>
              </div>
              <div className="help-step">
                <span>02</span>
                <strong>Edit visually</strong>
                <p>Click blocks in Preview or drag handles to reorder.</p>
              </div>
              <div className="help-step">
                <span>03</span>
                <strong>Export Liquid</strong>
                <p>Check schema validation and download to your theme.</p>
              </div>
            </div>

            <p>
              Conversion runs locally in a browser worker. Every section
              includes colors, container width, alignment and separate desktop
              and mobile spacing. Leave a spacing field blank to keep the source
              style or enter 0 to remove it.
            </p>

            <div>
              <h3>Try these commands</h3>
              <div className="help-commands">
                <code>Set desktop padding to 32px and mobile to 16px</code>
                <code>
                  Add a banner section above the section with text "Summer sale"
                </code>
                <code>Change the first button color to red</code>
                <code>Move the slider above the heading</code>
              </div>
            </div>

            <p>
              Combine requests with semicolons or put one command per line. In
              Preview, open Settings to edit the section and its blocks. Scripts
              and navigation are disabled in preview, so test the downloaded
              file in a Shopify development theme before publishing.
            </p>

            <div>
              <h3>Keyboard shortcuts</h3>
              <div className="help-shortcuts">
                <div>
                  <kbd>Ctrl</kbd> + <kbd>Enter</kbd> Generate section
                </div>
                <div>
                  <kbd>Tab</kbd> Indent 2 spaces
                </div>
                <div>
                  <kbd>Esc</kbd> Close preview / dialog
                </div>
              </div>
            </div>
          </div>
        </dialog>

        <dialog ref={starterGallery} className="starter-dialog" aria-label="Starter gallery" onClick={(event) => { if (event.target === starterGallery.current) starterGallery.current.close(); }}>
          <div className="starter-dialog-inner">
            <div className="starter-dialog-head"><div><span>START WITH A SECTION</span><h2>Choose a starting point</h2><p>Load editable HTML and CSS, then shape it in the generator.</p></div><button type="button" aria-label="Close starter gallery" onClick={() => starterGallery.current.close()}><X size={18}/></button></div>
            <div className="starter-filters">
              <label className="starter-search"><Search size={16}/><input value={starterQuery} onChange={(event) => setStarterQuery(event.target.value)} placeholder="Search starter templates" aria-label="Search starter templates" /></label>
              {['All', 'Featured', 'Layout', 'Content', 'Carousel', 'Favorites', 'Recent'].map((category) => <button type="button" key={category} className={starterCategory === category ? 'active' : ''} onClick={() => setStarterCategory(category)}>{category}</button>)}
            </div>
            <div className="starter-grid">
              {visibleStarters.length ? visibleStarters.map((starter) => <div className="starter-card-wrap" key={starter.id}>
                <button type="button" className="starter-card" onClick={async () => { markStarterRecent(starter.id); const request = ++starterFormatRequest.current; const formatted = starter.id === 'store-benefits' ? starter.form : await formatStarter(starter.form); if (request !== starterFormatRequest.current) return; reset(formatted, `${starter.name} example loaded`); starterGallery.current.close(); }}><span className="starter-card-art">{starter.icon}</span><small className="starter-card-category">{starter.category}</small><strong>{starter.name}</strong><small>{starter.description}</small><span>Use example <ChevronRight size={14}/></span></button>
                <button type="button" className={favoriteStarters.includes(starter.id) ? 'starter-favorite active' : 'starter-favorite'} aria-label={`${favoriteStarters.includes(starter.id) ? 'Remove' : 'Add'} ${starter.name} favorite`} onClick={() => setFavoriteStarters((current) => current.includes(starter.id) ? current.filter((item) => item !== starter.id) : [...current, starter.id])}><Star size={15} fill={favoriteStarters.includes(starter.id) ? 'currentColor' : 'none'} /></button>
              </div>) : <p className="starter-empty">No templates match that search.</p>}
            </div>
          </div>
        </dialog>

        <dialog ref={versionsDialog} className="versions-dialog" aria-label="Version history">
          <div className="versions-dialog-inner">
            <div className="starter-dialog-head"><div><span>WORKSPACE HISTORY</span><h2>Version history</h2><p>Restore any automatic snapshot. Restoring creates a new snapshot first.</p></div><button type="button" aria-label="Close version history" onClick={() => versionsDialog.current.close()}><X size={18}/></button></div>
            <div className="version-create"><input value={versionName} onChange={(event) => setVersionName(event.target.value)} placeholder="Name this snapshot (optional)" aria-label="Version name" /><button type="button" onClick={() => { saveVersion(versionName.trim() || "Named snapshot"); setVersionName(""); notify("Snapshot saved"); }}>Save snapshot</button></div>
            <div className="version-list">
              {versionCompare && <div className="version-compare" role="status"><strong>Compare with current</strong><span>Name: {versionCompare.form?.name || 'Untitled'} → {form.name || 'Untitled'}</span><span>Liquid: {versionCompare.code.split("\n").length} lines → {code.split("\n").length || 0} lines</span><button type="button" onClick={() => setVersionCompare(null)}>Close comparison</button></div>}
              {versions.length ? versions.map((version) => <div className="version-row" key={version.id}><div><strong>{version.label}</strong><small>{new Date(version.created).toLocaleString()} · {version.form?.name || 'Untitled section'}</small></div><div className="version-actions"><button type="button" onClick={() => setVersionCompare(version)}>Compare</button><button type="button" onClick={() => { saveVersion('Before restore'); set(version.form); C(version.code); setView('liquid'); versionsDialog.current.close(); notify('Version restored'); }}>Restore</button></div></div>) : <p className="starter-empty">Snapshots appear after generation and commands.</p>}
            </div>
          </div>
        </dialog>

        {onboardingStep !== null && <div className="onboarding-overlay" role="dialog" aria-modal="true" aria-label="LiquidForge quick start">
          <div className="onboarding-card">
            <span className="onboarding-kicker">QUICK START · {onboardingStep + 1}/4</span>
            <div className="onboarding-progress"><i style={{ width: `${((onboardingStep + 1) / 4) * 100}%` }} /></div>
            <h2>{['Paste your HTML', 'Generate the Shopify section', 'Preview and refine', 'Download your Liquid'][onboardingStep]}</h2>
            <p>{['Start with a section element, then optionally add CSS, JavaScript and notes.', 'LiquidForge turns your markup into editable Shopify settings and blocks.', 'Switch between desktop, tablet and mobile, then edit settings directly in the preview.', 'Validate the schema and download a theme-ready .liquid file.'][onboardingStep]}</p>
            <div className="onboarding-actions"><button type="button" className="btn-secondary" onClick={() => { localStorage.setItem('lf-onboarding-complete', '1'); setOnboardingStep(null); }}>Skip tour</button><div><button type="button" className="outline" disabled={!onboardingStep} onClick={() => setOnboardingStep((step) => step - 1)}>Back</button><button type="button" className="generate" onClick={() => onboardingStep === 3 ? (localStorage.setItem('lf-onboarding-complete', '1'), setOnboardingStep(null)) : setOnboardingStep((step) => step + 1)}>{onboardingStep === 3 ? 'Start building' : 'Next'} <ChevronRight size={15}/></button></div></div>
          </div>
        </div>}

        {!about && !generator && <Home />}
        {about && <About />}

        <main className="gen-main" hidden={!generator}>
          <section className="gen-header">
            <div className="gen-header-copy">
              <h1>Section generator</h1>
              <p>
                Turn HTML, CSS and JavaScript into editable Shopify sections.
              </p>
            </div>
            <div className="gen-actions">
              <button type="button" className="outline" disabled={busy} onClick={() => starterGallery.current.showModal()}><Sparkles size={15}/> Starter gallery</button>
              <button
                disabled={busy}
                className="outline"
                onClick={() => reset(example, "Store benefits example loaded")}
              >
                <FileCode2 size={16} />
                Load example
              </button>
              <button
                className="btn-secondary"
                disabled={busy}
                onClick={() => reset(blank, "Workspace cleared", true)}
              >
                <RotateCcw size={15} />
                Reset
              </button>
              <button
                type="button"
                className="build-another-section"
                disabled={busy}
                onClick={buildAnotherSection}
              >
                <Plus size={15} />
                Build another section
              </button>
            </div>
          </section>

          {(sections.length > 1 || generatedSectionCount > 0) && (
            <nav className="section-workspace" aria-label="Separate Shopify sections">
              <div className="section-workspace-list">
                {workspaceSections.map((section, index) => {
                  const name = section.form.name.trim() || `Section ${index + 1}`;
                  const active = section.id === activeSectionId;
                  return (
                    <div
                      className="section-workspace-item"
                      data-active={active}
                      key={section.id}
                    >
                      <button
                        type="button"
                        className="section-workspace-select"
                        aria-pressed={active}
                        disabled={busy}
                        onClick={() => openWorkspaceSection(section.id)}
                      >
                        <span>{index + 1}</span>
                        <strong>{name}</strong>
                        <small>{section.code ? "Ready" : "Draft"}</small>
                      </button>
                      {sections.length > 1 && (
                        <button
                          type="button"
                          className="section-workspace-remove"
                          aria-label={`Remove ${name} from workspace`}
                          title="Remove section"
                          disabled={busy}
                          onClick={() => removeWorkspaceSection(section.id)}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="section-workspace-actions">
                {generatedSectionCount > 1 && (
                  <>
                    <button
                      type="button"
                      className={"workspace-action" + (viewAllSections && view === "preview" ? " is-active" : "")}
                      disabled={busy}
                      onClick={() => {
                        openSettings.current = false;
                        setViewAllSections(true);
                        setView("preview");
                      }}
                    >
                      <Eye size={14} /> All previews
                    </button>
                    <button
                      type="button"
                      className="workspace-action"
                      disabled={busy}
                      onClick={downloadAllSections}
                    >
                      <Archive size={14} /> Download all (.zip)
                    </button>
                  </>
                )}
              </div>
            </nav>
          )}

          {error && (
            <aside className="gen-alert" role="alert">
              <AlertCircle size={17} />
              <div>{error}</div>
            </aside>
          )}

          <div className="grid">
            <article
              className="gen-card"
              ref={inputCard}
              tabIndex={-1}
              aria-label="Section input"
            >
              <h2>
                <SlidersHorizontal />
                Section input
                {code && (
                  <button
                    className="panel-jump"
                    onClick={() => jumpTo(resultCard)}
                  >
                    Output ↓
                  </button>
                )}
                <span
                  className="card-meta-pill"
                  data-invalid={Boolean(problem)}
                >
                  {!form.html.trim()
                    ? "Required: HTML"
                    : problem
                      ? "Check HTML"
                      : "Ready"}
                </span>
              </h2>
              <div className="fields">
                <label>
                  Section name
                  <input
                    {...field("name")}
                    placeholder="e.g. Featured collection"
                  />
                </label>

                <div className={"editor" + (editorExpanded ? " editor-expanded" : "")}>
                  <div className="tabs">
                    {["html", "css", "js"].map((k, i) => (
                      <button
                        key={k}
                        className={tab === k ? "active" : ""}
                        onClick={() => T(k)}
                      >
                        {
                          [
                            <CodeXml key="h" />,
                            <span key="c" className="hash">
                              #
                            </span>,
                            <b key="j">JS</b>,
                          ][i]
                        }
                        {k.toUpperCase()}
                        {!i && <em>*</em>}
                        {i > 0 && form[k].trim() && (
                          <span className="tab-dot" title="Has content" />
                        )}
                      </button>
                    ))}
                    {!form[tab] && cleared[tab] && !busy && (
                      <button
                        className="editor-clear-btn"
                        aria-label={"Undo clear " + tab.toUpperCase()}
                        onClick={() => {
                          set({ ...form, [tab]: cleared[tab] });
                          setCleared({ ...cleared, [tab]: "" });
                        }}
                      >
                        <RotateCcw size={13} />
                        Undo
                      </button>
                    )}
                    {form[tab] && !busy && (
                      <button
                        className="editor-clear-btn"
                        aria-label={`Clear ${tab.toUpperCase()}`}
                        title={`Clear ${tab.toUpperCase()}`}
                        onClick={() => {
                          setCleared({ ...cleared, [tab]: form[tab] });
                          set({ ...form, [tab]: "" });
                        }}
                      >
                        <Trash2 size={13} />
                        <span className="editor-clear-label">Clear</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="editor-expand-btn"
                      aria-label={editorExpanded ? "Restore editor size" : "Expand code editor"}
                      title={editorExpanded ? "Restore editor size (Esc)" : "Expand code editor"}
                      aria-pressed={editorExpanded}
                      onClick={() => setEditorExpanded((expanded) => !expanded)}
                    >
                      {editorExpanded ? <Minimize size={15} /> : <Maximize size={15} />}
                    </button>
                  </div>
                  <div className="editor-tools" aria-label="Code editor tools">
                    <label><Search size={14} /><input value={editorSearch} onChange={(event) => setEditorSearch(event.target.value)} placeholder="Find" aria-label="Find in code" /></label>
                    <label><input value={editorReplace} onChange={(event) => setEditorReplace(event.target.value)} placeholder="Replace" aria-label="Replace with" /></label>
                    <button type="button" disabled={!editorSearch} onClick={() => replaceCode(false)}>Replace</button>
                    <button type="button" disabled={!editorSearch} onClick={() => replaceCode(true)}>All</button>
                    <label className="goto-line"><span>Line</span><input type="number" min="1" placeholder="1" aria-label="Go to line" onKeyDown={(event) => { if (event.key === 'Enter') goToLine(event.currentTarget.value); }} /></label>
                    <button type="button" onClick={formatCurrentCode} disabled={!form[tab]?.trim() || busy}>Format</button>
                    {editorSearch && <small>{(form[tab].split(editorSearch).length - 1)} match{form[tab].split(editorSearch).length - 1 === 1 ? '' : 'es'}</small>}
                  </div>
                  <div className="source">
                    <div ref={lines} aria-hidden="true">
                      {Array.from(
                        { length: Math.max(25, inputLineCount) },
                        (_, i) => (
                          <div key={i}>{i + 1}</div>
                        ),
                      )}
                    </div>
                    <textarea
                      ref={sourceInput}
                      key={tab}
                      aria-label={tab}
                      aria-invalid={tab === "html" && !!htmlIssue}
                      aria-describedby={
                        tab === "html" && htmlIssue ? "html-error" : undefined
                      }
                      wrap="off"
                      spellCheck={false}
                      {...field(tab)}
                      onClick={(event) => {
                        if (tab !== "html" || !report.editable || !code) return;
                        if (generatedHtml.current[activeSectionId] !== form.html) {
                          notify("Regenerate this section to link edited HTML with the preview");
                          return;
                        }
                        const picked = pickSourceElement(form.html, event.currentTarget.selectionStart);
                        if (!picked) return;
                        setSourceSelection({ ...picked, token: ++sourcePickId.current });
                        openSettings.current = true;
                        setViewAllSections(false);
                        setView("preview");
                      }}
                      onKeyDown={handleEditorKeyDown}
                      onScroll={(e) => {
                        if (lines.current)
                          lines.current.scrollTop = e.target.scrollTop;
                      }}
                      placeholder={
                        tab === "html"
                          ? "<!-- Paste your HTML here -->"
                          : "/* Paste your " + tab.toUpperCase() + " here */"
                      }
                    />
                  </div>
                  <div className="editor-statusbar">
                    <span>
                      {tab.toUpperCase()} · {inputLineCount}{" "}
                      {inputLineCount === 1 ? "line" : "lines"} ·{" "}
                      {form[tab].length} chars
                    </span>
                    {tab === "html" && htmlIssue && <strong className="editor-error-marker">● {htmlIssue.match(/line\s+(\d+)/i)?.[1] ? `Line ${htmlIssue.match(/line\s+(\d+)/i)[1]}` : "HTML error"}</strong>}
                    <span className="editor-kbd-hint">
                      <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to generate
                    </span>
                  </div>
                </div>

                {htmlIssue && (
                  <aside id="html-error" className="editor-alert" role="alert">
                    <AlertCircle size={16} />
                    <span>{htmlIssue}</span>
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
                  <textarea
                    id="notes"
                    {...field("notes")}
                    placeholder="e.g. Set mobile padding to 16px and center the text"
                  />
                  <div className="quick-chips" aria-label="Quick note presets">
                    {noteQuickChips.map(([label, value]) => (
                      <button
                        type="button"
                        key={label}
                        disabled={busy}
                        onClick={() => set({ ...form, notes: value })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  ref={generateButton}
                  key={generateHintKey}
                  className={"generate" + (form.html.trim() && !problem && !busy ? " generate-hint" : "")}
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

            <article
              className="gen-card right"
              ref={resultCard}
              tabIndex={-1}
              aria-label="Generated output"
            >
              <h2>
                <CodeXml />
                Generated output
                <button
                  className="panel-jump"
                  onClick={() => jumpTo(inputCard)}
                >
                  Input ↑
                </button>
                <span className="status" data-state={statusState}>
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
                      setViewAllSections(false);
                      setView("preview");
                    }}
                  >
                    <Eye />
                    Preview
                  </button>
                  <button
                    className="settings-shortcut"
                    disabled={!report.editable}
                    aria-pressed={view === "preview" && openSettings.current}
                    onClick={() => {
                      openSettings.current = true;
                      setSettingsRequest((current) => current + 1);
                      setViewAllSections(false);
                      setView("preview");
                    }}
                  >
                    <SlidersHorizontal />
                    Settings
                  </button>
                  <button
                    title="Copy"
                    aria-label="Copy code"
                    disabled={!shown || busy || !!report.errors.length}
                    onClick={copy}
                  >
                    {copied ? <Check /> : <Copy />}
                  </button>
                  <button className="history-shortcut" disabled={!versions.length} onClick={() => versionsDialog.current.showModal()} title={versions.length ? `Version history (${versions.length})` : "Version history will appear after your first snapshot"} aria-label="Version history"><History size={14} /></button>
                  <button
                    title="Download .liquid"
                    aria-label="Download .liquid"
                    disabled={!code || busy || !!report.errors.length}
                    onClick={download}
                  >
                    <Download />
                  </button>
                </div>

                {busy && (
                  <div className="output-loading" role="status" aria-live="polite">
                    <LoaderCircle className="spin" size={15} />
                    <span>Generating section…</span>
                  </div>
                )}

                {view === "preview" ? (
                  viewAllSections ? (
                    <MultiPreview sections={workspaceSections} />
                  ) : (
                    <Preview
                      startEditing={openSettings.current}
                      code={busy ? "" : code}
                      schema={report.schema}
                      update={C}
                      download={download}
                      valid={report.editable}
                      errors={report.errors}
                      busy={busy}
                      sectionName={form.name}
                      sourceSelection={sourceSelection}
                      settingsRequest={settingsRequest}
                    />
                  )
                ) : code ? (
                  <>
                    <div className="code-pane-wrap">
                      <div className="code-pane" ref={outputPane}>
                        <div className="code-gutter" aria-hidden="true">
                          {Array.from({ length: shownLines }, (_, i) => (
                            <div key={i}>{i + 1}</div>
                          ))}
                        </div>
                        <pre className="generated-code">
                          <code
                            dangerouslySetInnerHTML={{
                              __html: highlightedCode,
                            }}
                          />
                        </pre>
                      </div>
                    </div>
                    <div className="console-statusbar">
                      <div className="console-stats">
                        <span>{shownLines} lines</span>
                        <span>{(shown.length / 1024).toFixed(1)} KB</span>
                        {schemaStats && (
                          <>
                            <span>{schemaStats.settings} settings</span>
                            <span>{schemaStats.blocks} blocks</span>
                          </>
                        )}
                      </div>
                      <span>{schema ? "JSON schema" : "Shopify Liquid"}</span>
                    </div>
                  </>
                ) : (
                  <div className="empty">
                    {!busy && <Illustration />}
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
                    {!busy && (
                      <button
                        className="empty-cta"
                        onClick={() =>
                          reset(example, "Store benefits example loaded")
                        }
                      >
                        <FileCode2 size={15} /> Try Store benefits example
                      </button>
                    )}
                  </div>
                )}
              </div>

              {!!report.errors.length && (
                <aside className="schema-alert" role="alert">
                  <AlertCircle size={16} />
                  <div>
                    {report.errors.map((e, i) => (
                      <div key={i}>{e}</div>
                    ))}
                  </div>
                </aside>
              )}

              <div className="change-area">
                {change.trim() && code && <div className="command-interpret" aria-live="polite"><span>Command preview</span><p>{interpretCommand(change, code)}</p></div>}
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
                  className="change-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(true);
                  }}
                >
                  <input
                    disabled={!code || busy}
                    ref={changeInput}
                    id="change-request"
                    placeholder={generatedSectionCount > 1
                      ? 'Describe changes, or start with “Section name: …”'
                      : "Describe your changes..."}
                    value={change}
                    onChange={(e) => F(e.target.value)}
                  />
                  <button
                    aria-label="Request changes"
                    disabled={!code || busy || !change.trim()}
                  >
                    {busy ? (
                      <LoaderCircle className="spin" size={16} />
                    ) : (
                      <Send size={15} />
                    )}
                  </button>
                </form>
                <div
                  className="quick-chips"
                  aria-label="Quick edit suggestions"
                >
                  {changeQuickChips.map(([label, value]) => (
                    <button
                      type="button"
                      key={label}
                      disabled={!code || busy}
                      onClick={() => {
                        F(value);
                        changeInput.current?.focus();
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </main>

        <SiteFooter />

        {toast && (
          <div className="lf-toast" role="status" aria-live="polite">
            <Check />
            {toast}
          </div>
        )}
      </div>
    </Images.Provider>
  );
}

createRoot(document.getElementById("root")).render(<App />);

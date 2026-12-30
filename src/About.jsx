import "./footer.css";
import "./about-workspace.css";
import React, { useState, useRef, useEffect } from "react";
import {
  Layers,
  Copy,
  Check,
  ArrowUp,
  ArrowRight,
  Phone,
  Mail,
  BriefcaseBusiness,
  ArrowUpRight,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Plus,
  ShieldCheck,
  Blocks,
  Sparkles,
  Monitor,
  SlidersHorizontal,
  GripVertical,
  Download,
} from "lucide-react";
import { starterCollections } from "./toolContent.js";

const themes = [
  { name: "Paper", bg: "#ffffff", ink: "#171928", sub: "#60687d" },
  { name: "Lavender", bg: "#f3efff", ink: "#241942", sub: "#5c4d84" },
  { name: "Midnight", bg: "#171526", ink: "#f7f5ff", sub: "#b8b0cf" },
];

function PreviewDemo() {
  const [align, setAlign] = useState("left");
  const [radius, setRadius] = useState(14);
  const [padding, setPadding] = useState(22);
  const [themeIndex, setThemeIndex] = useState(0);
  const [showBadge, setShowBadge] = useState(true);
  const [copiedCss, setCopiedCss] = useState(false);
  const theme = themes[themeIndex];
  const cssSnippet = `.card {\n  text-align: ${align};\n  border-radius: ${radius}px;\n  padding: ${padding}px;\n  background: ${theme.bg};\n}`;

  async function copyCss() {
    try {
      await navigator.clipboard.writeText(cssSnippet);
      setCopiedCss(true);
      setTimeout(() => setCopiedCss(false), 1800);
    } catch {}
  }

  return (
    <div className="about-demo">
      <div>
        <h2>Try the preview</h2>
        <p>
          Tweak the sample card’s settings to see how LiquidForge turns style
          controls into live theme-editor previews.
        </p>
        <div className="about-demo-controls">
          <fieldset>
            <legend>Text alignment</legend>
            <div className="demo-btn-group">
              {[
                ["left", "Left", AlignLeft],
                ["center", "Center", AlignCenter],
                ["right", "Right", AlignRight],
              ].map(([value, label, Icon]) => (
                <button
                  key={value}
                  aria-pressed={align === value}
                  onClick={() => setAlign(value)}
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="sample-radius">Corner radius · {radius}px</label>
            <input
              id="sample-radius"
              type="range"
              min="0"
              max="36"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor="sample-padding">Padding · {padding}px</label>
            <input
              id="sample-padding"
              type="range"
              min="12"
              max="40"
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
            />
          </div>

          <fieldset>
            <legend>Card surface · {theme.name}</legend>
            <div className="demo-swatches">
              {themes.map((t, i) => (
                <button
                  key={t.name}
                  title={t.name}
                  aria-label={t.name + " card theme"}
                  aria-pressed={themeIndex === i}
                  style={{ background: t.bg }}
                  onClick={() => setThemeIndex(i)}
                />
              ))}
            </div>
          </fieldset>

          <label className="demo-checkbox">
            <input
              type="checkbox"
              checked={showBadge}
              onChange={(e) => setShowBadge(e.target.checked)}
            />
            Show eyebrow label
          </label>
        </div>
      </div>
      <div className="demo-stage-wrap">
        <div className="demo-stage">
          <div
            className="demo-card"
            style={{
              textAlign: align,
              borderRadius: radius,
              padding,
              background: theme.bg,
              color: theme.ink,
            }}
          >
            {showBadge && <small>STORE BENEFITS</small>}
            <h3>Free shipping</h3>
            <p style={{ color: theme.sub }}>On orders over $75</p>
          </div>
        </div>
        <div className="demo-snippet-box">
          <div className="demo-snippet-head">
            <span>section.css</span>
            <button type="button" onClick={copyCss}>
              {copiedCss ? <Check size={12} /> : <Copy size={12} />}
              {copiedCss ? "Copied" : "Copy CSS"}
            </button>
          </div>
          <pre className="demo-snippet">{cssSnippet}</pre>
        </div>
      </div>
    </div>
  );
}

export function About() {
  return (
    <main className="about-page">
      <header className="about-intro-panel">
        <span className="about-eyebrow">
          <Sparkles size={13} /> Built for Shopify merchants &amp; developers
        </span>
        <h1>About LiquidForge</h1>
        <p className="about-intro">
          Turn any piece of HTML, CSS, and JavaScript into a clean Shopify Online
          Store 2.0 section that a merchant can edit visually in the theme editor.
        </p>
      </header>

      <div className="about-pillars">
        <div className="about-pillar">
          <ShieldCheck />
          <h3>Private by design</h3>
          <p>
            No login, no cloud storage, no API key. Conversion executes locally
            inside a browser Web Worker.
          </p>
        </div>
        <div className="about-pillar">
          <Blocks />
          <h3>Editable blocks</h3>
          <p>
            Matching cards, slides, and repeated markup convert automatically
            into reorderable Shopify blocks.
          </p>
        </div>
        <div className="about-pillar">
          <Sparkles />
          <h3>Schema validated</h3>
          <p>
            Built-in checks catch invalid URLs, out-of-range numbers, and
            malformed JSON before you export.
          </p>
        </div>
      </div>

      <section className="about-workspace" aria-labelledby="about-workspace-title">
        <div className="about-workspace-heading">
          <span>THE LIQUIDFORGE WORKSPACE</span>
          <h2 id="about-workspace-title">Start with a layout. Make every detail yours.</h2>
          <p>Use a starter as a working example, or paste your own section HTML. The same editor lets you shape the content, layout, and exported Shopify settings.</p>
        </div>
        <div className="about-workspace-grid">
          <div className="about-starter-library">
            <div className="about-workspace-card-title"><Layers size={20} aria-hidden="true" /><div><h3>Starter templates</h3><p>Choose a direction, then replace the sample content.</p></div></div>
            <div className="about-starter-list">
              {starterCollections.map((collection) => (
                <div key={collection.label}>
                  <strong>{collection.label}</strong>
                  <p>{collection.templates.join(" · ")}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="about-editor-map">
            <div className="about-workspace-card-title"><SlidersHorizontal size={20} aria-hidden="true" /><div><h3>What you can do in the editor</h3><p>Watch edits update the section before you export.</p></div></div>
            <div className="about-editor-list">
              <div><Monitor size={17} aria-hidden="true" /><span><strong>Preview your layout</strong><small>Switch between desktop and mobile or compare both side by side. Click an element to find its settings.</small></span></div>
              <div><SlidersHorizontal size={17} aria-hidden="true" /><span><strong>Customize the design</strong><small>Change text, links, images, type, color, spacing, and responsive styles. Choose arrows, page number, or dots for carousel navigation.</small></span></div>
              <div><GripVertical size={17} aria-hidden="true" /><span><strong>Organize the content</strong><small>Reorder blocks and sections, add more sections to your workspace, or use built-in follow-up commands.</small></span></div>
              <div><Download size={17} aria-hidden="true" /><span><strong>Export with checks</strong><small>Review schema and URL validation, then download a .liquid file or a ZIP of separate sections.</small></span></div>
            </div>
          </div>
        </div>
        <div className="about-workspace-end"><span><Sparkles size={16} aria-hidden="true" /> No AI model or API key required for starter templates and built-in commands.</span><a href="/generator/">Explore the generator <ArrowRight size={16} aria-hidden="true" /></a></div>
      </section>

      <PreviewDemo />

      <div className="about-guides">
        <details className="about-guide">
          <summary>
            <span>From markup to theme settings</span>
            <Plus aria-hidden="true" size={18} />
          </summary>
          <p>
            Paste your HTML with optional CSS and JavaScript, or choose a starter
            template. LiquidForge maps content and styles to settings
            and turns matching repeated elements into blocks. Built-in rules
            handle commands like “duplicate the first card” and “set mobile
            padding to 16px”.
          </p>
        </details>
        <details className="about-guide">
          <summary>
            <span>Preview and edit</span>
            <Plus aria-hidden="true" size={18} />
          </summary>
          <p>
            Switch between desktop and mobile, click a block to open its
            settings, or drag its handle to reorder it. Try images from your
            computer and adjust typography, spacing and image sizes before
            downloading.
          </p>
        </details>
        <details className="about-guide">
          <summary>
            <span>What stays in your browser</span>
            <Plus aria-hidden="true" size={18} />
          </summary>
          <p>
            Conversion runs in a browser worker without an account, AI model or
            API key. Your draft and image library last for this tab session.
            Download your section before refreshing. External preview images can
            contact their hosts.
          </p>
        </details>
        <details className="about-guide">
          <summary>
            <span>Use the section in Shopify</span>
            <Plus aria-hidden="true" size={18} />
          </summary>
          <p>
            Review the schema checks and download the Liquid file into the
            sections folder of a development theme. Upload local images to
            Shopify Files under the filenames shown in the picker. Add the
            section in the theme editor to try its preset. The preview disables
            custom scripts, so check interactions and theme styles in Shopify
            before publishing.
          </p>
        </details>
      </div>

      <a className="about-cta" href="/generator/">
        Open the section generator <ArrowRight size={17} />
      </a>
    </main>
  );
}

const email = "Zeeshankhan737@gmail.com";
export function SiteFooter() {
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied");
      timer.current = setTimeout(() => setMessage(""), 2200);
    } catch {
      setMessage("Select the address to copy it.");
      timer.current = setTimeout(() => setMessage(""), 3000);
    }
  }

  return (
    <footer className="forge-footer">
      <div className="footer-deck">
        <div className="footer-identity">
          <a className="footer-wordmark" href="/">
            <span>
              <Layers aria-hidden="true" />
            </span>
            LiquidForge
          </a>
          <span className="footer-kicker"><span aria-hidden="true" /> BROWSER-LOCAL SHOPIFY TOOL</span>
          <p className="footer-description">Turn markup into theme-ready sections.</p>
          <span className="footer-credit">Built by Zeeshan Khan</span>
        </div>
        <address className="footer-actions">
          <div className="footer-row">
            <a href={"mailto:" + email}>
              <Mail />
              <span>
                <small>Email</small>
                <span className="contact-detail">{email}</span>
              </span>
            </a>
            <button
              className="footer-copy"
              aria-label="Copy email address"
              title="Copy email address"
              onClick={copyEmail}
            >
              {message === "Email copied" ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
          <div className="footer-row">
            <a href="tel:8770526957">
              <Phone />
              <span>
                <small>Phone</small>
                <span className="contact-detail">8770526957</span>
              </span>
              <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="footer-row">
            <a
              href="https://zeesh-portfolio.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              <BriefcaseBusiness />
              <span>
                <small className="portfolio-label">Portfolio</small>Explore my
                work
              </span>
              <ArrowUpRight size={15} />
            </a>
          </div>
          <span role="status" className="footer-feedback">
            {message}
          </span>
        </address>
        <div className="footer-base">
          <div>
            <a href="/generator/">Generator</a>
            <a href="/about/">About LiquidForge</a>
          </div>
          <button
            aria-label="Back to top"
            title="Back to top"
            onClick={() => {
              document
                .querySelector("header .site-nav-link")
                ?.focus({ preventScroll: true });
              window.scrollTo({
                top: 0,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            <ArrowUp size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

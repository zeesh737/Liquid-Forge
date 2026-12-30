import React, { useState, useMemo, useEffect } from "react";
import Prism from "prismjs";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-markup-templating";
import "prismjs/components/prism-liquid";
import {
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CodeXml,
  SlidersHorizontal,
  Download,
  Plus,
  Monitor,
  Smartphone,
  ShieldCheck,
  GripVertical,
  Sparkles,
  Layers,
} from "lucide-react";
import { starterCollections } from "./toolContent.js";
import "./home.css";

const highlights = [
  [
    ShieldCheck,
    "100% browser-local",
    "Runs in a Web Worker with no account, backend, or API key.",
  ],
  [
    Layers,
    "Smart OS 2.0 blocks",
    "Repeated elements automatically become editable section blocks.",
  ],
  [
    GripVertical,
    "Visual drag & drop",
    "Click any block in Preview or drag its handle to reorder live.",
  ],
  [
    Sparkles,
    "Instant schema checks",
    "Validates IDs, links, ranges, and presets before you download.",
  ],
];

const steps = [
  [
    CodeXml,
    "Bring your markup",
    "section.html",
    "markup",
    "Paste section HTML with optional CSS and JavaScript, or start with the built-in Store benefits example.",
  ],
  [
    SlidersHorizontal,
    "Make it editable",
    "section.settings",
    "liquid",
    "Adjust typography and spacing, upload an image, or reorder blocks in the desktop and mobile previews.",
  ],
  [
    Download,
    "Take it into Shopify",
    "sections/alpine-goods.liquid",
    "liquid",
    "Review the schema checks, download the Liquid file, and add it to the sections folder of a development theme.",
  ],
];

const questions = [
  [
    "Do I need a Shopify account to try it?",
    "You can generate and preview sections in your browser without signing in. You’ll need access to a Shopify theme when you want to install a section.",
  ],
  [
    "What happens to my code?",
    "Conversion runs locally in a browser worker. Drafts stay in this tab. Download your work before refreshing or closing it. External preview images can contact their hosts.",
  ],
  [
    "Can I change a section after generating it?",
    "Yes. Click a block to open its settings or use a follow-up command such as “duplicate the first card”. Download again to save the revised preset.",
  ],
  [
    "Will uploaded images travel with the Liquid file?",
    "The file stores image references. Upload the images to Shopify Files using the filenames shown in the picker, or select them in the theme editor.",
  ],
  [
    "Does the preview run my JavaScript?",
    "The preview keeps custom scripts disabled. Test the downloaded section’s scripts, theme styles and interactions in a Shopify development theme.",
  ],
];

const palettes = ["Forest", "Dusk", "Glacier"];
const samples = [
  ["Alpine goods", "Made for the trail."],
  ["Summit season", "Layers for cool mornings."],
  ["Weekend escapes", "Pack light. Stay out longer."],
  ["Trail essentials", "Ready for the next climb."],
];

function TemplateSketch({ visual }) {
  return (
    <div className={`template-sketch template-sketch--${visual}`} aria-hidden="true">
      <div className="template-sketch-top"><span /><span /><span /><i /></div>
      <div className="template-sketch-body">
        <div className="template-sketch-copy"><i /><b /><span /><span /></div>
        <div className="template-sketch-tiles"><i /><i /><i /></div>
      </div>
      <div className="template-sketch-bottom"><span /><span /><span /></div>
    </div>
  );
}

export default function Home() {
  const [palette, setPalette] = useState(palettes[0]);
  const [sunrise, replaySunrise] = useState(0);
  const [view, setView] = useState("Preview");
  const [sample, setSample] = useState(0);
  const [typed, setTyped] = useState(1);
  const [draft, setDraft] = useState(null);
  const [focused, setFocused] = useState(false);
  const [manual, setManual] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [title, caption] = samples[sample];
  const length = title.length + caption.length;
  const heading = draft?.heading ?? (reduced ? title : title.slice(0, typed));
  const subtitle = draft?.subtitle ?? (reduced ? caption : caption.slice(0, Math.max(0, typed - title.length)));

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced || view !== "Preview" || focused) return;
    const complete = typed >= length;
    const timer = setTimeout(() => {
      if (complete) {
        setSample(index => (index + 1) % samples.length);
        setPalette(current => palettes[(palettes.indexOf(current) + 1) % palettes.length]);
        replaySunrise(n => n + 1);
        setTyped(1);
      } else setTyped(typed + 1);
    }, complete ? 2400 : 75);
    return () => clearTimeout(timer);
  }, [draft, manual, focused, interacting, reduced, view, typed, length]);

  const [mobilePreview, setMobilePreview] = useState(false);
  const [step, setStep] = useState(0);
  const [starterGroup, setStarterGroup] = useState(0);
  const selectedCollection = starterCollections[starterGroup];

  const escapedHeading = heading
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const escapedSubtitle = subtitle
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  const studioCode =
    view === "HTML"
      ? `<section class="collection">\n  <small>FIELD NOTES</small>\n  <h2>${escapedHeading}</h2>\n  <p>${escapedSubtitle}</p>\n</section>`
      : `<section class="collection">\n  <small>FIELD NOTES</small>\n  <h2>{{ section.settings.heading | escape }}</h2>\n  <p>{{ section.settings.subtitle | escape }}</p>\n</section>\n{% schema %}\n  { "name": "${heading.replaceAll('"', '\\"')}" }\n{% endschema %}`;

  const studioHighlighted = useMemo(
    () =>
      Prism.highlight(
        studioCode,
        view === "HTML" ? Prism.languages.markup : Prism.languages.liquid,
        view === "HTML" ? "markup" : "liquid",
      ),
    [studioCode, view],
  );

  const stepCode = [
    `<section class="collection">\n  <h2>${escapedHeading}</h2>\n  <p>${escapedSubtitle}</p>\n</section>`,
    `<h2>\n  {{ section.settings.heading | escape }}\n</h2>\n<p>\n  {{ section.settings.subtitle | escape }}\n</p>`,
    `{% schema %}\n{\n  "name": "${heading.replaceAll('"', '\\"')}",\n  "presets": [{ "name": "${heading.replaceAll('"', '\\"')}" }]\n}\n{% endschema %}`,
  ][step];

  const stepHighlighted = useMemo(
    () =>
      Prism.highlight(
        stepCode,
        steps[step][3] === "markup"
          ? Prism.languages.markup
          : Prism.languages.liquid,
        steps[step][3],
      ),
    [stepCode, step],
  );

  return (
    <main className="lf-home">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="hero-badge">
            <i aria-hidden="true" />
            Online Store 2.0 · Browser-local
          </span>
          <h1 id="hero-title" className="hero-code-headline">
            <span className="hero-code-line"><span>Your HTML.</span></span>
            <span className="hero-code-line"><em>A Shopify section.</em></span>
          </h1>
          <p>
            Turn your markup into editable blocks and settings. Fine-tune the
            result in a live preview, then download a theme-ready Liquid file.
          </p>
          <div className="hero-ctas">
            <a className="home-launch" href="/generator/">
              Open generator <ArrowRight size={17} />
            </a>
            <a
              className="home-secondary"
              href="#how-it-works"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("how-it-works")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              See how it works
            </a>
          </div>
        </div>
        <div className="home-studio" aria-label="Example section">
          <div className="studio-topbar">
            <div className="studio-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="studio-controls">
              {["HTML", "Preview", "Liquid"].map((v) => (
                <button
                  key={v}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="studio-device" aria-label="Studio viewport">
              <button
                aria-label="Desktop sample preview"
                aria-pressed={!mobilePreview}
                onClick={() => {
                  setMobilePreview(false);
                  setView("Preview");
                }}
              >
                <Monitor size={14} />
              </button>
              <button
                aria-label="Mobile sample preview"
                aria-pressed={mobilePreview}
                onClick={() => {
                  setMobilePreview(true);
                  setView("Preview");
                }}
              >
                <Smartphone size={14} />
              </button>
            </div>
          </div>
          <div className="studio-stage">
            {view === "Preview" ? (
              <div
                className="studio-poster"
                data-palette={palette}
                data-mobile={mobilePreview}
              >
                <div key={sunrise} className="alpine-landscape" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <button type="button" className="sun-replay" aria-label="Replay sunrise" title="Replay sunrise" onClick={() => { setManual(true); replaySunrise(n => n + 1); }}><RotateCcw size={16} aria-hidden="true" /></button>
                <small>FIELD NOTES</small>
                <b>{heading}</b>
                <span>{subtitle}</span>
              </div>
            ) : (
              <pre className="studio-code">
                <code dangerouslySetInnerHTML={{ __html: studioHighlighted }} />
              </pre>
            )}
          </div>
          <div className="sample-tools" >
            <label>
              Sample heading
              <input maxLength={36} value={heading}
                onFocus={e => {setFocused(true); if (!draft) e.target.select();}}
                onBlur={() => { setFocused(false); setDraft(null); setManual(false); setTyped(1); }}
                onChange={e => setDraft({heading: e.target.value, subtitle: draft?.subtitle ?? caption})}
              />
            </label>
            <label>
              Subtitle
              <input maxLength={48} value={subtitle}
                onFocus={e => {setFocused(true); if (!draft) e.target.select();}}
                onBlur={() => { setFocused(false); setDraft(null); setManual(false); setTyped(1); }}
                onChange={e => setDraft({heading: draft?.heading ?? title, subtitle: e.target.value})}
              />
            </label>
            <div className="sample-palette-wrap">
              <span>Palette</span>
              <div role="group" aria-label="Preview palette">
                {palettes.map((name) => (
                  <button
                    key={name}
                    title={name}
                    aria-label={name + " palette"}
                    aria-pressed={palette === name}
                    data-palette={name}
                    onClick={() => {
                      setManual(true);
                      setPalette(name);
                      setView("Preview");
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="tool-overview" aria-labelledby="tool-overview-title">
        <div className="tool-overview-heading"><div><span>BUILT FOR SHOPIFY</span><h2 id="tool-overview-title">A faster path from markup to a section you can edit</h2><p>Everything you need to shape a section before it reaches your theme.</p></div><a className="home-section-cta" href="/generator/">Try LiquidForge <ArrowRight size={17}/></a></div>
        <div className="home-highlights" aria-label="Key capabilities">
        {highlights.map(([Icon, title, desc]) => (
          <div className="highlight-card" key={title}>
            <span className="highlight-icon" aria-hidden="true">
              <Icon size={17} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          </div>
        ))}
        </div>
      </section>

      <section className="home-toolkit" aria-labelledby="home-toolkit-title">
        <div className="home-toolkit-head">
          <div>
            <span className="home-toolkit-eyebrow">THE STARTER GALLERY</span>
            <h2 id="home-toolkit-title">A head start. Your finishing touches.</h2>
            <p>Choose a ready-made section or bring your own HTML. Every starter opens as editable code, ready for the live editor.</p>
          </div>
          <a className="home-section-cta" href="/generator/">Choose a starter <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
        <div className="home-toolkit-showcase">
          <div className="home-toolkit-options" role="group" aria-label="Explore starter types">
            {starterCollections.map((collection, index) => (
              <button key={collection.label} type="button" aria-pressed={starterGroup === index} onClick={() => setStarterGroup(index)}>
                <span className="home-toolkit-index">0{index + 1}</span>
                <span>{collection.label}<small>{collection.templates.length} starters</small></span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="home-toolkit-detail" aria-live="polite">
            <TemplateSketch visual={selectedCollection.visual} />
            <div className="home-toolkit-detail-copy">
              <span>START HERE / {selectedCollection.label.toUpperCase()}</span>
              <h3>{selectedCollection.title}</h3>
              <p>{selectedCollection.description}</p>
              <div className="home-toolkit-tags" aria-label="Included starters">
                {selectedCollection.templates.map((name) => <span key={name}>{name}</span>)}
              </div>
            </div>
          </div>
        </div>
        <div className="home-toolkit-capabilities" aria-label="What you can customize">
          <div><Monitor size={18} aria-hidden="true" /><strong>See every viewport</strong><p>Preview desktop and mobile, or compare them side by side.</p></div>
          <div><SlidersHorizontal size={18} aria-hidden="true" /><strong>Shape the details</strong><p>Edit copy, images, typography, colors, spacing, and carousel controls.</p></div>
          <div><GripVertical size={18} aria-hidden="true" /><strong>Move things around</strong><p>Click to select, then reorder sections and their blocks visually.</p></div>
          <div><Download size={18} aria-hidden="true" /><strong>Take it with you</strong><p>Check the schema and download one Liquid file or multiple as a ZIP.</p></div>
        </div>
      </section>

      <section className="home-flow" id="how-it-works">
        <div className="section-heading">
          <h2>From markup to theme editor</h2>
          <p>
            Three quick steps from static snippet to a validated, customizable
            Shopify section.
          </p>
        </div>
        <div className="flow-console">
          <div className="flow-progress" aria-hidden="true">
            <div
              className="flow-progress-bar"
              style={{ transform: `translateX(${step * 100}%)` }}
            />
          </div>
          <div className="flow-choices">
            {steps.map(([Icon, title], index) => (
              <button
                key={title}
                aria-pressed={step === index}
                onClick={() => setStep(index)}
              >
                <span className="flow-num">0{index + 1}</span>
                <Icon size={16} />
                {title}
              </button>
            ))}
          </div>
          <div className="flow-stage" aria-live="polite" key={step}>
            <div className="flow-code-card">
              <div className="flow-code-head">
                <div className="studio-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <code>{steps[step][2]}</code>
              </div>
              <pre className="flow-specimen">
                <code dangerouslySetInnerHTML={{ __html: stepHighlighted }} />
              </pre>
            </div>
            <div className="flow-copy">
              <h3>{steps[step][1]}</h3>
              <p>{steps[step][4]}</p>
              <div className="flow-nav">
                {step > 0 && (
                  <button
                    className="flow-prev"
                    onClick={() => setStep(step - 1)}
                  >
                    <ArrowLeft size={15} />
                    Previous
                  </button>
                )}
                {step === 2 ? (
                  <a className="flow-cta" href="/generator/">
                    Open section generator <ArrowRight size={15} />
                  </a>
                ) : (
                  <button
                    className="flow-next"
                    onClick={() => setStep(step + 1)}
                  >
                    Next step <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": questions.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {"@type": "Answer", text: answer}
        }))
      }).replace(/</g, "\\u003c")}} />
      <section className="home-faq">
        <div>
          <h2>Frequently asked questions</h2>
          <p className="faq-intro">
            Everything you need to know about privacy, previews, and Shopify
            compatibility.
          </p>
          <a className="faq-about-link" href="/about/">
            More about LiquidForge <ArrowRight size={15} />
          </a>
        </div>
        <div className="faq-list">
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                <span>{q}</span>
                <Plus aria-hidden="true" size={18} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}

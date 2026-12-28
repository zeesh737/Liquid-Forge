import React, { useState } from "react";
import {
  ArrowRight,
  CodeXml,
  SlidersHorizontal,
  Download,
  Search,
} from "lucide-react";
import "./home.css";

const steps = [
  [
    CodeXml,
    "Bring your markup",
    "Paste section HTML with optional CSS and JavaScript, or start with the built-in Store benefits example.",
  ],
  [
    SlidersHorizontal,
    "Make it editable",
    "Adjust typography and spacing, upload an image, or reorder blocks in the desktop and mobile previews.",
  ],
  [
    Download,
    "Take it into Shopify",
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

export default function Home() {
  const [view, setView] = useState("Preview");
  const [heading, setHeading] = useState("Alpine goods");
  const [palette, setPalette] = useState("Forest");
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const matches = questions.filter((pair) =>
    pair.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const escaped = heading
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return (
    <main className="lf-home">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">
            Your HTML.
            <br />
            <em>A Shopify section.</em>
          </h1>
          <p>
            Turn your markup into editable blocks and settings. Fine-tune the
            result in a live preview, then download a theme-ready Liquid file.
          </p>
          <a className="home-launch" href="#generator">
            Open generator <ArrowRight size={18} />
          </a>
        </div>
        <div className="home-studio" aria-label="Example section">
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
          {view === "Preview" ? (
            <div className="studio-poster" data-palette={palette}>
              <div className="alpine-landscape" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <small>FIELD NOTES</small>
              <b>{heading}</b>
              <span>Made for the trail.</span>
            </div>
          ) : (
            <pre className="studio-code">
              {view === "HTML"
                ? `<section class="collection">\n  <h2>${escaped}</h2>\n  <p>Made for the trail.</p>\n</section>`
                : '<section class="collection">\n  <h2>{{ section.settings.heading\n    | escape }}</h2>\n</section>'}
            </pre>
          )}
          <div className="sample-tools">
            <label>
              Sample heading
              <input
                maxLength={36}
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
              />
            </label>
            <div role="group" aria-label="Preview palette">
              {["Forest", "Dusk", "Glacier"].map((name) => (
                <button
                  key={name}
                  title={name}
                  aria-label={name + " palette"}
                  aria-pressed={palette === name}
                  data-palette={name}
                  onClick={() => {
                    setPalette(name);
                    setView("Preview");
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="home-flow">
        <h2>From markup to theme editor</h2>
        <div className="flow-console">
          <div className="flow-choices">
            {steps.map(([Icon, title], index) => (
              <button
                key={title}
                aria-pressed={step === index}
                onClick={() => setStep(index)}
              >
                <Icon />
                {title}
                <ArrowRight />
              </button>
            ))}
          </div>
          <div className="flow-stage" aria-live="polite">
            <code>
              {
                [
                  "section.html",
                  "section.settings",
                  "sections/alpine-goods.liquid",
                ][step]
              }
            </code>
            <h3>{steps[step][1]}</h3>
            <p>{steps[step][2]}</p>
            {step === 2 ? (
              <a href="#generator">Open section generator →</a>
            ) : (
              <button onClick={() => setStep(step + 1)}>
                Next step <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </section>
      <section className="home-faq">
        <div>
          <h2>Frequently asked questions</h2>
          <a href="#about">More about LiquidForge →</a>
        </div>
        <div>
          <label className="faq-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              aria-label="Search FAQs"
              placeholder="Search questions"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          {!matches.length && (
            <p role="status">
              No matching questions.{" "}
              <button onClick={() => setQuery("")}>Clear search</button>
            </p>
          )}
          {matches.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}

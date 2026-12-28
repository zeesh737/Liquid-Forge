import React, { useState } from "react";
import {
  ArrowRight,
  CodeXml,
  SlidersHorizontal,
  Download,
  Mountain,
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
            <div className="studio-poster">
              <Mountain aria-hidden="true" />
              <small>FIELD NOTES / 01</small>
              <b>Alpine goods</b>
              <span>Made for the trail.</span>
            </div>
          ) : (
            <pre className="studio-code">
              {view === "HTML"
                ? '<section class="collection">\n  <h2>Alpine goods</h2>\n  <p>Made for the trail.</p>\n</section>'
                : '<section class="collection">\n  <h2>{{ section.settings.heading\n    | escape }}</h2>\n</section>'}
            </pre>
          )}
        </div>
      </section>
      <section className="home-flow">
        <h2>From markup to theme editor</h2>
        <div className="home-steps">
          {steps.map(([Icon, title, body]) => (
            <div key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="home-faq">
        <div>
          <h2>Frequently asked questions</h2>
          <a href="#about">More about LiquidForge →</a>
        </div>
        <div>
          {questions.map(([q, a]) => (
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

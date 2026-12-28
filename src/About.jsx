import React, { useState } from "react";
import {
  Phone,
  Mail,
  BriefcaseBusiness,
  ArrowUpRight,
  AlignLeft,
  AlignCenter,
} from "lucide-react";

function PreviewDemo() {
  const [centered, setCentered] = useState(false);
  const [radius, setRadius] = useState(12);
  return (
    <div className="about-demo">
      <div>
        <h2>Try the preview</h2>
        <p>
          Change the sample card’s settings to see how the theme editor works.
        </p>
        <fieldset>
          <legend>Text alignment</legend>
          {[false, true].map((value) => (
            <button
              key={String(value)}
              aria-pressed={centered === value}
              onClick={() => setCentered(value)}
            >
              {value ? <AlignCenter /> : <AlignLeft />}
              {value ? "Center" : "Left"}
            </button>
          ))}
        </fieldset>
        <label htmlFor="sample-radius">Corner radius · {radius}px</label>
        <input
          id="sample-radius"
          type="range"
          min="0"
          max="40"
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
        />
      </div>
      <div className="demo-stage">
        <div
          className="demo-card"
          style={{
            textAlign: centered ? "center" : "left",
            borderRadius: radius,
          }}
        >
          <small>STORE BENEFITS</small>
          <h3>Free shipping</h3>
          <p>On orders over $75</p>
        </div>
      </div>
    </div>
  );
}

export function About() {
  return (
    <main className="about-page">
      <h1>About LiquidForge</h1>
      <p className="about-intro">
        Turn a piece of HTML into a Shopify Online Store 2.0 section that a
        merchant can edit in the theme editor.
      </p>
      <PreviewDemo />
      <details className="about-guide">
        <summary>From markup to theme settings</summary>
        <p>
          Paste your HTML with optional CSS and JavaScript, or load the Store
          benefits example. LiquidForge maps content and styles to settings and
          turns matching repeated elements into blocks. Built-in rules handle
          commands like “duplicate the first card” and “set mobile padding to
          16px”.
        </p>
      </details>
      <details className="about-guide">
        <summary>Preview and edit</summary>
        <p>
          Switch between desktop and mobile, click a block to open its settings,
          or drag its handle to reorder it. Try images from your computer and
          adjust typography, spacing and image sizes before downloading.
        </p>
      </details>
      <details className="about-guide">
        <summary>What stays in your browser</summary>
        <p>
          Conversion runs in a browser worker without an account, AI model or
          API key. Your draft and image library last for this tab session.
          Download your section before refreshing. External preview images can
          contact their hosts.
        </p>
      </details>
      <details className="about-guide">
        <summary>Use the section in Shopify</summary>
        <p>
          Review the schema checks and download the Liquid file into the
          sections folder of a development theme. Upload local images to Shopify
          Files under the filenames shown in the picker. Add the section in the
          theme editor to try its preset. The preview disables custom scripts,
          so check interactions and theme styles in Shopify before publishing.
        </p>
      </details>
      <a href="#generator">Open the section generator →</a>
    </main>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <div>
          <b>LiquidForge</b>
          <p>Built by Zeeshan Khan</p>
          <a href="#about">About LiquidForge</a>
        </div>
        <address>
          <a href="tel:8770526957">
            <Phone />
            8770526957
          </a>
          <a href="mailto:Zeeshankhan737@gmail.com">
            <Mail />
            Zeeshankhan737@gmail.com
          </a>
          <a
            href="https://zeesh-portfolio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <BriefcaseBusiness /> Portfolio <ArrowUpRight />
          </a>
        </address>
      </div>
    </footer>
  );
}

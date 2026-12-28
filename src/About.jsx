import React from "react";

export function About() {
  return (
    <main className="about-page">
      <h1>About LiquidForge</h1>
      <p className="about-intro">
        Turn a piece of HTML into a Shopify Online Store 2.0 section that a
        merchant can edit in the theme editor.
      </p>
      <h2>From markup to theme settings</h2>
      <p>
        Paste your HTML with optional CSS and JavaScript, or load the Store
        benefits example. LiquidForge maps content and styles to settings and
        turns matching repeated elements into blocks. Built-in rules handle
        commands like “duplicate the first card” and “set mobile padding to
        16px”.
      </p>
      <h2>Preview and edit</h2>
      <p>
        Switch between desktop and mobile, click a block to open its settings,
        or drag its handle to reorder it. Try images from your computer and
        adjust typography, spacing and image sizes before downloading.
      </p>
      <h2>What stays in your browser</h2>
      <p>
        Conversion runs in a browser worker without an account, AI model or API
        key. Your draft and image library last for this tab session. Download
        your section before refreshing. External preview images can contact
        their hosts.
      </p>
      <h2>Use the section in Shopify</h2>
      <p>
        Review the schema checks and download the Liquid file into the sections
        folder of a development theme. Upload local images to Shopify Files
        under the filenames shown in the picker. Add the section in the theme
        editor to try its preset. The preview disables custom scripts, so check
        interactions and theme styles in Shopify before publishing.
      </p>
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
          <a href="tel:8770526957">8770526957</a>
          <a href="mailto:Zeeshankhan737@gmail.com">Zeeshankhan737@gmail.com</a>
          <a
            href="https://zeesh-portfolio.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Portfolio ↗
          </a>
        </address>
      </div>
    </footer>
  );
}

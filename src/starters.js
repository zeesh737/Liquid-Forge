import { setupCarousel } from "./carousel.js";

const carouselJs = `const carousel = root.querySelector('[data-lf-carousel]');
if (carousel) (${setupCarousel.toString()})(carousel);`;
const carouselDotsCss = `[data-lf-carousel] [data-slide-dots]:not([hidden]){display:flex;align-items:center;gap:10px}[data-lf-carousel] .slide-dot{width:9px;height:9px;padding:0;border:0;border-radius:50%;background:#c8b9df;cursor:pointer;transition:background .2s ease,width .2s ease}[data-lf-carousel] .slide-dot[aria-current="true"]{width:24px;border-radius:10px;background:#643ee8}[data-lf-carousel] .slide-dot:focus-visible{outline:3px solid #7824db;outline-offset:3px}@media(prefers-reduced-motion:reduce){[data-lf-carousel] .slide-dot{transition:none}}`;

export const starters = [
  {
    name: "Editorial hero",
    description: "A headline, image, and focused call to action.",
    icon: "✦",
    form: {
      name: "Editorial hero",
      html: `<section class="editorial-hero"><div class="hero-copy"><p class="eyebrow">New season</p><h2>Made for the moments ahead</h2><p>Everyday pieces with a little more intention.</p><a href="/collections/all">Explore the collection</a></div><img src="/liquidforge-demo/shipping.svg" alt="Illustrated delivery truck"></section>`,
      css: `.editorial-hero{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:40px;padding:64px 8%;background:#f5f0ff}.editorial-hero h2{font-size:clamp(38px,5vw,68px);line-height:1.05;margin:12px 0}.editorial-hero p{max-width:42ch}.editorial-hero .eyebrow{text-transform:uppercase;letter-spacing:.12em;color:#6842e5}.editorial-hero a{display:inline-block;margin-top:18px;padding:12px 20px;background:#5935cb;color:#fff;text-decoration:none;border-radius:8px}.editorial-hero img{width:100%;max-height:420px;object-fit:contain}@media(max-width:700px){.editorial-hero{grid-template-columns:1fr;padding:44px 6%}}`,
      js: "", notes: "",
    },
  },
  {
    name: "Feature cards",
    description: "A flexible grid for product or service benefits.",
    icon: "▦",
    form: {
      name: "Feature cards",
      html: `<section class="feature-grid"><h2>Why choose us</h2><div class="feature-list"><article class="feature-card"><h3>Made to last</h3><p>Thoughtful details for everyday use.</p><a href="/pages/about">Our story</a></article><article class="feature-card"><h3>Easy returns</h3><p>Shop with confidence and find your fit.</p><a href="/policies/refund-policy">Return policy</a></article><article class="feature-card"><h3>Fast delivery</h3><p>Your order arrives when you need it.</p><a href="/policies/shipping-policy">Shipping details</a></article></div></section>`,
      css: `.feature-grid{padding:64px 6%;text-align:center}.feature-grid h2{font-size:clamp(28px,3vw,44px)}.feature-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:28px}.feature-card{padding:28px;border-radius:14px;background:#f5f0ff}.feature-card h3{margin:0 0 10px}.feature-card p{margin:0 0 16px}.feature-card a{color:#643ee8}@media(max-width:700px){.feature-list{grid-template-columns:1fr}}`,
      js: "", notes: "",
    },
  },
  {
    name: "FAQ accordion",
    description: "Clear answers in a compact, native accordion.",
    icon: "?",
    form: {
      name: "FAQ accordion",
      html: `<section class="faq-section"><div class="faq-intro"><p>Help center</p><h2>Good to know</h2></div><div class="faq-list"><details><summary>When will my order arrive?</summary><p>Most orders ship within two business days.</p></details><details><summary>Can I return an item?</summary><p>Yes. Contact us within 30 days of delivery.</p></details><details><summary>How can I contact support?</summary><p>Use the contact page and we will be happy to help.</p></details></div></section>`,
      css: `.faq-section{display:grid;grid-template-columns:1fr 1.5fr;gap:56px;padding:64px 7%;background:#faf8ff}.faq-intro h2{font-size:clamp(30px,4vw,50px);margin:8px 0}.faq-intro p{color:#643ee8}.faq-list details{border-bottom:1px solid #dcd4f2;padding:18px 0}.faq-list summary{cursor:pointer;font-weight:700}.faq-list p{color:#59556a;margin:12px 0 0}@media(max-width:700px){.faq-section{grid-template-columns:1fr;gap:20px}}`,
      js: "", notes: "",
    },
  },
  {
    name: "Image story strip",
    description: "A swipeable row of three image stories.",
    icon: "▣",
    form: {
      name: "Image story strip",
      html: `<section class="story-slider"><h2>Explore the collection</h2><div class="story-track"><article class="story-slide"><img src="/liquidforge-demo/shipping.svg" alt="Delivery illustration"><h3>Made for movement</h3><p>Discover pieces that go wherever you do.</p></article><article class="story-slide"><img src="/liquidforge-demo/returns.svg" alt="Returns illustration"><h3>Everyday comfort</h3><p>Designed to feel good from morning to night.</p></article><article class="story-slide"><img src="/liquidforge-demo/shipping.svg" alt="Delivery illustration"><h3>Your next favorite</h3><p>Find something that feels like you.</p></article></div></section>`,
      css: `.story-slider{padding:60px 6%;text-align:center}.story-track{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding:20px 0}.story-slide{flex:0 0 min(75vw,400px);scroll-snap-align:center;padding:28px;border-radius:14px;background:#f5f0ff}.story-slide img{width:100%;height:180px;object-fit:contain}.story-slide h3{margin:14px 0 6px}.story-slide p{margin:0}`, 
      js: "", notes: "",
    },
  },
  {
    name: "Full-width carousel",
    description: "Three full-width slides with previous and next controls.",
    icon: "↔",
    form: {
      name: "Full-width carousel",
      html: `<section class="image-carousel" data-lf-carousel data-lf-nav="pages" role="region" aria-roledescription="carousel" aria-label="Featured stories"><div class="carousel-heading"><p>Discover more</p><h2>Stories worth exploring</h2></div><div class="carousel-track" data-slide-track tabindex="0"><article class="carousel-slide"><img src="/liquidforge-demo/shipping.svg" alt="Delivery truck illustration"><div class="carousel-copy"><h3>Made for every journey</h3><p>Explore pieces ready to go wherever you do.</p></div></article><article class="carousel-slide"><img src="/liquidforge-demo/returns.svg" alt="Package illustration"><div class="carousel-copy"><h3>Thoughtful by design</h3><p>Comfort and quality in every detail.</p></div></article><article class="carousel-slide"><img src="/liquidforge-demo/shipping.svg" alt="Delivery truck illustration"><div class="carousel-copy"><h3>Find your next favorite</h3><p>A fresh perspective on everyday essentials.</p></div></article></div><div class="carousel-controls" data-slide-controls><button type="button" class="carousel-control" data-slide-step="-1" aria-label="Previous slide">←</button><span data-slide-status aria-live="polite">1 / 3</span><button type="button" class="carousel-control" data-slide-step="1" aria-label="Next slide">→</button><div class="carousel-dots" data-slide-dots hidden></div></div></section>`,
      css: `.image-carousel{padding:60px 6%;background:#f9f6ff;text-align:center}.carousel-heading>p{margin:0;color:#6842e5;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px}.carousel-heading h2{margin:8px 0 30px;font-size:clamp(30px,4vw,48px)}.carousel-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth}.carousel-track::-webkit-scrollbar{display:none}.carousel-slide{flex:0 0 100%;min-width:0;scroll-snap-align:start;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:36px;padding:38px 6%;border-radius:14px;background:#efe7ff;text-align:left}.carousel-slide img{width:100%;height:300px;object-fit:contain}.carousel-slide h3{margin:0 0 12px;font-size:clamp(25px,3vw,38px)}.carousel-slide p{margin:0;line-height:1.6}.carousel-controls:not([hidden]){display:flex;align-items:center;justify-content:center;gap:18px;margin-top:20px}.carousel-control{width:40px;height:40px;border:0;border-radius:50%;background:#e7d8ff;color:#5920b5;cursor:pointer;font-size:22px}.carousel-control:hover{background:#d8bfff}.carousel-control:focus-visible{outline:3px solid #7824db;outline-offset:3px}@media(max-width:700px){.image-carousel{padding:42px 5%}.carousel-slide{grid-template-columns:1fr;gap:18px;padding:26px;text-align:center}.carousel-slide img{height:190px}}@media(prefers-reduced-motion:reduce){.carousel-track{scroll-behavior:auto}}${carouselDotsCss}`,
      js: carouselJs, notes: "",
    },
  },
  {
    name: "Two-up carousel",
    description: "Two slides at once on desktop, one on mobile.",
    icon: "◫",
    form: {
      name: "Two-up carousel",
      html: `<section class="two-up-carousel" data-lf-carousel data-lf-nav="pages" role="region" aria-roledescription="carousel" aria-label="Featured collections"><div class="two-up-heading"><p>Curated for you</p><h2>Find your favorite</h2></div><div class="two-up-track" data-slide-track tabindex="0"><article class="two-up-slide"><img src="/liquidforge-demo/banner-atelier.svg" alt="Illustrated jewelry still life"><div class="two-up-copy"><h3>The occasion edit</h3><p>Memorable details for meaningful moments.</p><a href="/collections/occasion">Explore the edit</a></div></article><article class="two-up-slide"><img src="/liquidforge-demo/banner-studio.svg" alt="Illustrated design studio"><div class="two-up-copy"><h3>Made with care</h3><p>See the thought behind every piece.</p><a href="/pages/our-story">Our story</a></div></article><article class="two-up-slide"><img src="/liquidforge-demo/banner-atelier.svg" alt="Illustrated jewelry still life"><div class="two-up-copy"><h3>Everyday favorites</h3><p>Easy pieces you will reach for again.</p><a href="/collections/everyday">Shop everyday</a></div></article><article class="two-up-slide"><img src="/liquidforge-demo/banner-studio.svg" alt="Illustrated design studio"><div class="two-up-copy"><h3>Fresh arrivals</h3><p>A new chapter for your collection.</p><a href="/collections/new-arrivals">See what is new</a></div></article></div><div class="two-up-controls" data-slide-controls><button type="button" class="two-up-control" data-slide-step="-1" aria-label="Previous slides">←</button><span data-slide-status aria-live="polite">1–2 / 4</span><button type="button" class="two-up-control" data-slide-step="1" aria-label="Next slides">→</button><div class="two-up-dots" data-slide-dots hidden></div></div></section>`,
      css: `.two-up-carousel{padding:60px 6%;background:#faf8ff}.two-up-heading{text-align:center}.two-up-heading>p{margin:0;color:#6842e5;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px}.two-up-heading h2{margin:8px 0 30px;font-size:clamp(30px,4vw,48px)}.two-up-track{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth}.two-up-track::-webkit-scrollbar{display:none}.two-up-slide{flex:0 0 calc((100% - 18px)/2);min-width:0;scroll-snap-align:start;overflow:hidden;border-radius:12px;background:#fff;box-shadow:0 8px 28px rgba(52,30,81,.08)}.two-up-slide img{display:block;width:100%;height:300px;object-fit:cover}.two-up-copy{padding:26px 28px 30px}.two-up-copy h3{margin:0 0 10px;font-size:clamp(23px,2.5vw,32px)}.two-up-copy p{margin:0 0 18px;line-height:1.6;color:#5d536a}.two-up-copy a{color:#643ee8;font-weight:700;text-underline-offset:4px}.two-up-controls:not([hidden]){display:flex;align-items:center;justify-content:center;gap:18px;margin-top:24px}.two-up-control{width:40px;height:40px;border:0;border-radius:50%;background:#e7d8ff;color:#5920b5;cursor:pointer;font-size:22px}.two-up-control:hover{background:#d8bfff}.two-up-control:focus-visible{outline:3px solid #7824db;outline-offset:3px}@media(max-width:700px){.two-up-carousel{padding:42px 5%}.two-up-slide{flex-basis:100%}.two-up-slide img{height:240px}}@media(prefers-reduced-motion:reduce){.two-up-track{scroll-behavior:auto}}${carouselDotsCss}`,
      js: carouselJs, notes: "",
    },
  },
  {
    name: "Announcement bar",
    description: "A compact promotion with one clear link.",
    icon: "↗",
    form: {
      name: "Announcement bar",
      html: `<section class="announcement-bar"><p>Complimentary delivery on orders over $75</p><a href="/pages/shipping">See delivery details</a></section>`,
      css: `.announcement-bar{display:flex;justify-content:center;align-items:center;gap:18px;padding:12px 5%;background:#28163e;color:#fff;text-align:center}.announcement-bar p{margin:0;font-size:14px;font-weight:650}.announcement-bar a{color:#dbc7ff;text-underline-offset:3px;font-size:13px}@media(max-width:600px){.announcement-bar{flex-direction:column;gap:3px}}`,
      js: "", notes: "",
    },
  },
  {
    name: "Split story",
    description: "Image and copy side by side for a brand story.",
    icon: "◧",
    form: {
      name: "Split story",
      html: `<section class="split-story"><div class="split-story-image"><img src="/liquidforge-demo/returns.svg" alt="Illustrated package"></div><div class="split-story-copy"><p class="split-story-kicker">Our approach</p><h2>Better by design</h2><p>Good things start with care. Discover the details behind every piece we make.</p><a href="/pages/about">Read our story</a></div></section>`,
      css: `.split-story{display:grid;grid-template-columns:1fr 1fr;min-height:420px;background:#f6f1ff}.split-story-image{display:grid;place-items:center;padding:50px;background:#ebe2ff}.split-story-image img{width:min(100%,380px);max-height:300px;object-fit:contain}.split-story-copy{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:clamp(30px,6vw,80px)}.split-story-kicker{color:#6842e5;text-transform:uppercase;letter-spacing:.12em;font-size:12px;font-weight:750}.split-story h2{font-size:clamp(32px,4vw,56px);line-height:1.1;margin:6px 0 16px}.split-story-copy>a{display:inline-block;margin-top:16px;color:#643ee8;font-weight:700}@media(max-width:700px){.split-story{grid-template-columns:1fr}.split-story-image{min-height:240px}}`,
      js: "", notes: "",
    },
  },
  {
    name: "Paired banners",
    description: "Two editorial image banners with links, side by side.",
    icon: "◩",
    form: {
      name: "Paired banners",
      html: `<section class="paired-banners"><article class="paired-banner"><img src="/liquidforge-demo/banner-atelier.svg" alt="Illustrated jewelry still life"><div class="paired-banner-copy"><p>THE OCCASION EDIT</p><h2>Moments to remember</h2><a href="/collections/occasion">Shop the edit</a></div></article><article class="paired-banner"><img src="/liquidforge-demo/banner-studio.svg" alt="Illustrated design studio"><div class="paired-banner-copy"><p>BEHIND THE DESIGN</p><h2>Made with intention</h2><a href="/pages/our-story">Explore our story</a></div></article></section>`,
      css: `.paired-banners{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;background:#fff}.paired-banner{position:relative;min-height:560px;overflow:hidden;background:#5c4751}.paired-banner>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s ease}.paired-banner:hover>img{transform:scale(1.035)}.paired-banner:after{content:"";position:absolute;inset:35% 0 0;background:linear-gradient(transparent,rgba(25,16,27,.64))}.paired-banner-copy{position:absolute;z-index:1;left:6%;right:6%;bottom:6%;color:#fff}.paired-banner-copy p{margin:0 0 9px;font-size:11px;font-weight:700;letter-spacing:.16em}.paired-banner-copy h2{margin:0 0 14px;color:#fff;font-family:Georgia,serif;font-size:clamp(30px,3.4vw,52px);font-weight:400;line-height:1.08}.paired-banner-copy a{display:inline-block;color:#fff;font-size:12px;font-weight:700;letter-spacing:.08em;text-decoration:none;text-transform:uppercase;border-bottom:1px solid currentColor;padding-bottom:4px}.paired-banner-copy a:hover{border-bottom-width:2px}@media(max-width:700px){.paired-banners{grid-template-columns:1fr}.paired-banner{min-height:380px}}@media(prefers-reduced-motion:reduce){.paired-banner>img{transition:none}}`,
      js: "", notes: "",
    },
  },
  {
    name: "Collection tiles",
    description: "Three linked categories in a responsive grid.",
    icon: "▥",
    form: {
      name: "Collection tiles",
      html: `<section class="collection-tiles"><div class="collection-tiles-heading"><p>Find your fit</p><h2>Explore by collection</h2></div><div class="collection-tiles-grid"><article class="collection-tile"><img src="/liquidforge-demo/shipping.svg" alt="Everyday collection illustration"><h3>Everyday</h3><a href="/collections/everyday">Shop everyday</a></article><article class="collection-tile"><img src="/liquidforge-demo/returns.svg" alt="Essentials collection illustration"><h3>Essentials</h3><a href="/collections/essentials">Shop essentials</a></article><article class="collection-tile"><img src="/liquidforge-demo/shipping.svg" alt="New arrivals illustration"><h3>New arrivals</h3><a href="/collections/new-arrivals">Shop new arrivals</a></article></div></section>`,
      css: `.collection-tiles{padding:60px 6%;background:#fff}.collection-tiles-heading{text-align:center}.collection-tiles-heading p{margin:0;color:#6842e5;font-weight:700}.collection-tiles h2{margin:8px 0 30px;font-size:clamp(30px,3.5vw,48px)}.collection-tiles-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.collection-tile{padding:26px;background:#f5f0ff;border-radius:12px;text-align:center}.collection-tile img{width:100%;height:160px;object-fit:contain}.collection-tile h3{margin:14px 0 8px}.collection-tile a{color:#643ee8;font-weight:650}@media(max-width:700px){.collection-tiles-grid{grid-template-columns:1fr}}`,
      js: "", notes: "",
    },
  },
  {
    name: "Customer quotes",
    description: "A social proof section with editable testimonials.",
    icon: "❝",
    form: {
      name: "Customer quotes",
      html: `<section class="customer-quotes"><p class="quotes-kicker">From our community</p><h2>Words that stay with us</h2><div class="quotes-grid"><article class="quote-card"><blockquote>“Thoughtful quality and a lovely experience from start to finish.”</blockquote><p>— Taylor M.</p></article><article class="quote-card"><blockquote>“The little details make this a new favorite.”</blockquote><p>— Morgan K.</p></article><article class="quote-card"><blockquote>“Beautifully made and easy to recommend.”</blockquote><p>— Alex R.</p></article></div></section>`,
      css: `.customer-quotes{padding:64px 6%;text-align:center;background:#faf8ff}.quotes-kicker{color:#6842e5;font-size:12px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}.customer-quotes h2{font-size:clamp(30px,3.5vw,46px);margin:8px 0 30px}.quotes-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.quote-card{padding:28px;background:#fff;border:1px solid #e3daf7;border-radius:12px;text-align:left}.quote-card blockquote{margin:0;font-size:18px;line-height:1.45}.quote-card p{margin:20px 0 0;color:#6842e5;font-weight:700}@media(max-width:750px){.quotes-grid{grid-template-columns:1fr}}`,
      js: "", notes: "",
    },
  },
];

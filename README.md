# LiquidForge

A browser-based Shopify section generator. Conversion and follow-up edits run in a Web Worker. The optional Express server still supports the local API. No account, API key, hosted AI or database is needed. The editor lives in memory. Download your work before refreshing.

## Deploy on Render

Create a Static Site from this repository on branch `main`, or use the included `render.yaml` as a Blueprint. Use the repository root, Node 24, build command `npm ci --include=dev && npm run build` and publish directory `dist`. No start command, secrets, database or backend service are required. Only publish the contents of `dist`.

The editor processes source code locally. Previewing external images can still contact their hosts. Save downloads before refreshing.

## Start

Use Node.js 24. On a new installation run `npm ci` and copy .env.example to .env. Run `npm run build` followed by `npm start` and open http://127.0.0.1:3001. For development use `npm run dev` instead and open the Vite URL. Keep the server local.

## Local rules

Click **Load example**, then **Generate section**. Or paste HTML plus optional CSS and JS. Copy either tab or download the full Liquid file. The optional local API request limit is 1 MB including the previous section on revisions.

The converter preserves ordinary HTML structure and hooks. It maps text, images, links, common colors, spacing and layout properties to settings. Consecutive matching cards, list items and similar elements become blocks. Different static attributes or structures can prevent grouping. Nested repeats inside a block stay in that block. Presets supply source content. Images keep their original URL until a Shopify image is picked. Use publicly accessible image URLs.

Each section includes two color pickers, container max width, container alignment, text alignment and four sides each of padding and margin for desktop and mobile. The breakpoint is 750px. Blank numeric fields preserve the original styles. Zero removes spacing or makes the container full width. Explicit side margins override container alignment on that side. Single-root sections style the content element and multi-root sections style the Shopify wrapper.

Notes and revisions understand common combinations. Examples include

- Add margin and padding dynamic as well
- Set desktop padding to 40px and mobile to 16px
- Set mobile top margin to 12px and bottom padding to 24px on mobile
- Set the background color to navy and text color to white
- Set container width to 1200px and center it
- Align text right
- replace "Our promise" with "Why shop with us"

Spacing commands accept integer pixels up to 1000. Negative margins are allowed. Omit the device or side to target both devices or all sides. Text replacements are standalone commands and match exact case in text settings and presets. Generate again after changing source code.

## Editable banners

Use Notes or the follow-up field. Examples include

- Add a banner below the section
- Add a banner above the section with text "Summer sale"

Click the banner in Preview to change its text, image, colors, spacing and link. Each position supports one banner. Repeating the same command keeps your edits. Use Remove block in Settings to remove it. Commands run through local pattern matching. Unsupported edits keep the previous output.

## Review

Preview in a development theme. Structural JSON, range and ID checks cannot verify Shopify rendering or every schema restriction. Complex CSS, scripts, external assets and heterogeneous layouts can need manual work. Supplied scripts are preserved in generated output. Use trusted input, scope DOM queries to the provided root and check for duplicate listeners in the theme editor.

## Project

- src/generate.js and src/generate.worker.js stream the conversion result into the editor.
- server/generate.js contains shared conversion logic. The browser bundles this module and uses src/assets.js for the example artwork and slider script.
- server/index.js provides the optional local HTTP API.
- server/convert.js, styles.js and revise.js implement local conversion and edits.
- server/banner.js adds editable banners through local commands.
- src/main.jsx and style.css contain the editor. src/validate.js checks schemas.
- samples/features.html contains the sample.
- Run `npm test` for unit tests. After building, run `npx playwright install chromium` once and `npm run test:e2e` for a browser test on port 4032 without any AI service.

## Preview

Generate a section and select Preview. Desktop uses a 1280px viewport and Mobile uses 390px. Both scale to fit the panel. Expand the preview to see more detail. Follow-up edits refresh the current device automatically.

The browser renders Liquid with the first preset and block defaults. The sandbox allows HTTPS images and inline styles, with scripts, forms and link navigation disabled. Store data, theme files, fonts and Shopify-specific tags may render differently or be unavailable. Review the downloaded section in a development theme before publishing.

## Edit the preset

Choose Preview → Settings to open the visual editor. Edit section fields and use Blocks to add, duplicate, remove or reorder instances within each repeated group. Changes apply immediately to the current code. Undo is available for the last 30 changes while the panel is open. Choose Done to return or Download to save the entire Liquid file.

Values are saved in the first preset. Section defaults are also updated for compatible fields. Block values stay independent. Add the section as a new instance in Shopify to use the preset. Existing theme instances have their own saved values. Shopify resources must be selected in Shopify. For generated images you can edit the original HTTPS URL. Download edits before regenerating, resetting or refreshing the app.

Click a block in Preview to open its controls. The selected block has a solid purple outline. Hover shows a dashed outline. Tab to a block and press Enter or Space for keyboard selection. Choose Section to clear the selection. These markers exist only in the preview.

## Drag to reorder

Drag the purple six-dot handle onto another block in the same repeated group. A purple line marks the insertion point. Release over the target to move the block, or outside the group to cancel. On touchscreens, swipe away from a handle to scroll. The settings arrows still work. The new order is saved in the first preset when you download the Liquid file. Undo is available while Preview remains open.

## Field validation

Links accept HTTP(S) addresses, store paths starting with /, anchors, query strings, Shopify resource links, mailto: and tel: links. Optional fields can be cleared. A link label is plain text. Use an HTTPS URL or a root-relative path for the original image. Validation checks syntax, not whether a destination exists.

Invalid drafts show an inline error and are excluded from the Liquid file. Fix the value or use Undo before downloading. Leaving the field group discards invalid drafts. Errors in imported values block export until corrected. Settings can still open for repairs.

## Local images

Generate a section containing an image, for example `<section><img alt="Cover"></section>`. Go to Preview → Settings and use Select image, or drop a JPG, PNG, WebP or GIF up to 20 MB. For a repeated card, open the card under Blocks first. Change its alt text in Image alt. Remove image restores the original source or placeholder.

The local library lives in this browser tab until Reset, Load example or refresh. Images stay on your computer. The Liquid preset stores Shopify Files references. Save the image under the filename shown in the picker and upload it to Shopify Files with the matching name before adding the section. If Shopify renames it, select the uploaded file in the theme editor. The Liquid file does not contain the image bytes.

## Responsive image controls

Generate a section with images, then open Settings or select a card. Below each image picker, Desktop image and Mobile image switch both the controls and the preview. Width, height, alignment and border radius are independent for every image and block. The mobile layout applies below 750px. Clear numeric fields and choose Use source style to restore the original design. One dimension preserves aspect ratio. Two dimensions crop the image to fit. Width is capped at the container width. Download includes the controls, responsive CSS and your preset values.

## Responsive typography

Generate a section and open Settings → Typography, or click a card to edit that block's typography. Choose Heading, Description or Link, then Desktop or Mobile. The preview switches with the selected device. Font size and line height use pixels. Choose a weight from 100 to 900, a hex color, and left, center or right alignment. Clearing a value restores the source style.

Controls apply to matching elements in the current section or individual block. Headings include h1–h6 and role="heading". Descriptions include paragraphs and divs or spans with description or desc class tokens. Links are anchors. Explicit link alignment uses a full-width block to position the text. Font weights depend on the fonts available in the theme.

## Adding content with local commands

Use Notes before generating or the change field after generating. Combine up to 12 commands using semicolons, new lines or “and then add”. Quote custom text, especially if it contains punctuation. A rejected batch leaves the previous section unchanged.

- Could you add a heading "Our story" above the section?
- Insert a paragraph saying "Meet our team"
- Add a button labeled "Shop now" linking to /collections/new
- Insert an image below the section
- Add an image from https://example.org/photo.jpg with alt text "Our store"
- Create an image slider with three slides
- Add another slide titled "Last chance"
- Add two more cards
- Add a new block titled "Why choose us"

New content goes below by default. Buttons default to /collections/all. Select an image block or slide in Preview to choose a file. The slider uses horizontal scroll snapping, swipe and previous/next controls. Slides are editable blocks, grouped into one slider per position. Repeated additions of the same kind at the same position share a group. Card commands reuse a single matching source card group. A generic block supports a heading, description, image and optional button.

The local parser recognizes supported wording and aliases. No model, external inference or training is involved. Preview uses the app's built-in carousel handler and keeps supplied scripts disabled.

## Editing existing elements

Use the change field after generating a section. Targets are counted in rendering order. An omitted position selects the first matching element. Use first, second, last or a number.

- Change the first button color to red
- Change the second button text color to white
- Change the first button label to "Buy now"
- Change the first button link to /collections/new
- Duplicate the second card
- Remove the last slide
- Move the slider above the heading
- Move the third card before the first card

Button color refers to the background. For repeated groups, target the card or slide itself and use its settings for nested content. Move individual repeated items within their group, or move the complete slider relative to another element. The generator tracks editable boundaries in non-rendering Liquid comments that it strips from copy and download.

## HTML input

Both the editor and the API check for HTML elements, incomplete tags and common mismatched or missing end tags. A plain string such as Ssdsdsd is rejected. These are fragment checks, not comprehensive HTML standards validation. Correcting the input preserves the last output until the next successful generation.

## Automatic startup on this laptop

The user service liquidforge.service starts at sign-in and restarts after crashes. It serves http://localhost:3001 from the existing production build. Keep the project in its current folder. Use `systemctl --user status liquidforge` to check it, `systemctl --user restart liquidforge` after server changes, or `systemctl --user disable --now liquidforge` to turn off automatic startup.

Change examples above the follow-up field use the same commands as Notes. Selecting one fills the input for editing. Press Enter or click Send to apply it.

import { chromium } from "playwright";
import { spawn } from "node:child_process";

import { readFile } from "node:fs/promises";
import { validate } from "./src/validate.js";
import assert from "node:assert/strict";
const app = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4032",
    "--strictPort",
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PORT: "4032",
    },
  },
);
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1360, height: 920 },
    deviceScaleFactor: 0.55,
    hasTouch: true,
  });
  page.setDefaultTimeout(4000);
  const apiRequests = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/") || req.method() !== "GET")
      apiRequests.push(req.url());
  });
  page.on("pageerror", console.log);
  for (let i = 0; i < 50; i++) {
    if (await fetch("http://127.0.0.1:4032").catch(() => false)) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await page.goto("http://127.0.0.1:4032");
  await page.getByRole("button", { name: "Liquid", exact: true }).click();
  await page.locator(".studio-code").waitFor();
  await page.getByText("What happens to my code?", { exact: true }).click();
  await page.getByRole("link", { name: "Open generator", exact: true }).click();
  const click = (text) => page.getByText(text, { exact: true }).click();
  await page.locator("article").first().waitFor();
  await page.waitForTimeout(450);
  const onboarding = page.getByRole("dialog", { name: "LiquidForge quick start" });
  if (await onboarding.isVisible().catch(() => false)) {
    await onboarding.getByRole("button", { name: "Skip tour" }).click();
  }
  await page.evaluate(() => document.fonts.ready);
  await click("Generate section");
  await page.getByRole("alert").waitFor();
  await click("Load example");
  await click("Generate section");
  await page.getByText("Validated").waitFor();
  const pickCommand = async (label, command) => {
    await page.getByLabel(label, { exact: true }).click();
    const dialog = page.getByRole("dialog", { name: label });
    await dialog.getByRole("button", { name: command, exact: true }).click();
  };
  await pickCommand("Change examples", "Add a banner section below the section");
  assert.equal(
    await page.locator("form input").inputValue(),
    "Add a banner section below the section",
  );
  assert.equal(
    await page
      .locator("form input")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  assert.ok(
    !(await page.locator("pre").textContent()).includes("lf_banner_below"),
  );
  await pickCommand(
    "Change examples",
    "Set desktop padding to 32px and mobile to 16px",
  );
  await page.locator("form button").click();
  await page.locator("form input:placeholder-shown").waitFor();
  assert.equal(await page.getByRole("alert").count(), 0);
  for (const message of [
    "Add margin and padding dynamic as well",
    "Set desktop padding to 40px and mobile to 16px",
  ]) {
    await page.locator("form input").fill(message);
    await page.locator("form button").click();
    await page.locator("form input:placeholder-shown").waitFor();
    await page.getByText("Validated").waitFor();
    assert.equal(await page.getByRole("alert").count(), 0);
  }
  await click("Preview");
  const frame = page.frameLocator("iframe");
  const section = frame.locator(".features");
  await section.waitFor().catch(async (e) => {
    console.log(await page.locator(".stage").textContent());
    throw e;
  });
  assert.equal(await frame.locator(".card").count(), 2);
  const icons = frame.locator(".card img");
  assert.equal(await icons.count(), 2);
  await icons.evaluateAll((images) =>
    Promise.all(images.map((image) => image.decode())),
  );
  assert.deepEqual(
    await icons.evaluateAll((images) => images.map((image) => image.alt)),
    ["Delivery truck", "Return package"],
  );
  const style = () =>
    section.evaluate((el) => [
      el.ownerDocument.defaultView.innerWidth,
      getComputedStyle(el).paddingTop,
    ]);
  assert.deepEqual(await style(), [1280, "40px"]);
  const tops = () =>
    frame
      .locator(".card")
      .evaluateAll((cards) => cards.map((el) => el.offsetTop));
  let offsets = await tops();
  assert.equal(offsets[0], offsets[1]);
  await frame.getByText("Shipping details").click();
  await page.locator(".lf-panel").waitFor();
  assert.equal(
    await page
      .locator(".lf-panel")
      .getByLabel("Heading", { exact: true })
      .inputValue(),
    "Free shipping",
  );
  await frame.locator(".card").nth(1).press("Enter");
  await frame.locator("[data-lf-selected]").getByText("Easy returns").waitFor();
  await click("Done");
  await page
    .locator(".preview-tools")
    .getByText("Mobile", { exact: true })
    .click();
  await page.getByTitle("Expand preview").click();
  assert.equal(
    await page.locator(".preview").evaluate((el) => el.clientWidth),
    1360,
  );
  await page.waitForFunction(
    () => document.querySelector("iframe").offsetWidth === 390,
  );
  assert.deepEqual(await style(), [390, "16px"]);
  offsets = await tops();
  assert.ok(offsets[1] > offsets[0]);
  await page.getByTitle("Collapse preview").click();
  await page.locator("form input").fill("set mobile padding to 7px");
  await page.locator("form button").click();
  await page.locator("form input:placeholder-shown").waitFor();
  await section.waitFor();
  assert.deepEqual(await style(), [390, "7px"]);
  await click("Schema");
  assert.equal(
    JSON.parse(await page.locator("pre").textContent()).presets[0].settings
      .lf_mobile_padding_right,
    7,
  );
  assert.equal(
    JSON.parse(await page.locator("pre").textContent()).presets[0].blocks
      .length,
    2,
  );
  const file = page.waitForEvent("download");
  await page.getByTitle("Download .liquid").click();
  assert.equal((await file).suggestedFilename(), "store-benefits.liquid");
  for (const msg of ['replace "Our promise" with "updated"', "stop"]) {
    await page.locator("form input").fill(msg);
    await page.locator("form button").click();
    await page
      .getByText(msg === "stop" ? /could not apply/ : "Validated")
      .waitFor();
    assert.match(await page.locator("pre").textContent(), /updated/);
  }
  await click("Settings");
  const panel = page.locator(".lf-panel");
  await panel.locator(".lf-tree-parent").first().click();
  await panel
    .getByLabel("Benefit icon · Margin (left and right)", { exact: true })
    .waitFor();
  await panel.locator(".lf-tree-child-name").first().click();
  const heading = panel.getByLabel("Heading", { exact: true });
  await panel.getByLabel("Image alt", { exact: true }).waitFor();
  await heading.fill("New benefits");
  await frame.getByText("New benefits").waitFor();
  await panel.locator(".lf-tree-parent").first().click();
  await panel.getByLabel("Background color", { exact: true }).fill("#cceeff");
  await panel.getByLabel("Container alignment").selectOption("center");
  await panel.locator(".lf-tree-child-name").first().click();
  await frame.getByText("Easy returns").click();
  assert.equal(await heading.inputValue(), "Easy returns");
  await frame.getByText("New benefits").click();
  assert.equal(await heading.inputValue(), "New benefits");
  await panel.getByText("Select image", { exact: true }).waitFor();
  await frame
    .locator("[data-lf-selected]")
    .getByText("New benefits")
    .waitFor();

  const link = panel.getByLabel("Link", { exact: true });
  await link.fill("this is link");
  await panel.getByRole("alert").waitFor();
  assert.equal(await panel.locator(".lf-download").isDisabled(), true);
  assert.equal(await link.getAttribute("aria-invalid"), "true");
  await link.fill("/pages/delivery");
  assert.equal(await panel.locator(".lf-download").isEnabled(), true);
  await heading.fill("Fast delivery");
  await panel.getByTitle("Move down").click();
  await frame.getByText("Fast delivery").waitFor();
  assert.deepEqual(await frame.locator("h3").allTextContents(), [
    "Easy returns",
    "Fast delivery",
  ]);
  await frame
    .locator("[data-lf-selected]")
    .getByText("Fast delivery")
    .waitFor();
  assert.equal(await frame.locator("[data-lf-selected]").count(), 1);
  await panel.getByTitle("Duplicate block").click();
  await heading.fill("New service");
  await frame.getByText("New service").waitFor();
  await panel.getByTitle("Remove block").click();
  await click("Add card 1");
  await heading.fill("Pickup");
  await frame.getByText("Pickup").waitFor();
  await frame
    .locator('[data-lf-drag="2"]')
    .dragTo(frame.locator(".card").first());
  await frame.locator(".card").first().getByText("Pickup").waitFor();
  assert.equal(await heading.inputValue(), "Pickup");
  await frame.locator("[data-lf-selected]").getByText("Pickup").waitFor();
  const save = page.waitForEvent("download");
  await panel.getByText("Download", { exact: true }).click();
  const download = await save;
  const liquid = await readFile(await download.path(), "utf8");
  assert.ok(!liquid.includes("data-lf-"));
  assert.ok(liquid.includes("block.shopify_attributes"));
  const report = validate(liquid);
  assert.deepEqual(report.errors, []);
  assert.ok(!report.schema.includes("data-lf-block"));
  const data = JSON.parse(report.schema);
  const preset = data.presets[0];
  assert.equal(
    data.settings.find((s) => s.id === "margin_6").label,
    "Card description · Margin (left and right)",
  );
  assert.equal(preset.settings.heading, "updated");
  assert.equal(preset.settings.lf_background, "#cceeff");
  assert.equal(preset.settings.lf_align, "center");
  assert.deepEqual(
    preset.blocks.map((b) => b.settings.heading),
    ["Pickup", "Easy returns", "Fast delivery"],
  );
  assert.equal(preset.blocks[1].settings.link, "/pages/returns");
  assert.equal(preset.blocks[2].settings.link, "/pages/delivery");
  assert.ok(!liquid.includes("this is link"));
  await panel.getByTitle("Undo last edit").click();
  await frame.locator(".card").first().getByText("Easy returns").waitFor();
  await click("Done");
  await click("Liquid");
  await page.setViewportSize({ width: 375, height: 780 });
  await click("Preview");
  await section.waitFor();
  await page
    .locator(".preview-tools")
    .getByText("Mobile", { exact: true })
    .click();
  await page.getByTitle("Settings").click();
  assert.equal(
    await page
      .locator(".console .tabs")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  );
  const touch = await page.context().newCDPSession(page);
  await page
    .locator("iframe")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await frame
    .locator(".card")
    .first()
    .evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(150);
  const start = await frame.locator('[data-lf-drag="0"]').boundingBox();
  const end = await frame.locator(".card").nth(1).boundingBox();
  const point = (box) => ({
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [point(start)],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [point(end)],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForTimeout(350);
  await frame.getByText("Easy returns").waitFor();
  await frame.locator('[data-lf-block="0"]').press("Enter");
  await panel.waitFor();
  const mobileHeading = await heading.inputValue();
  assert.ok(["Easy returns", "Fast delivery"].includes(mobileHeading));
  await frame.locator("[data-lf-selected]").getByText(mobileHeading).waitFor();
  await panel.locator(".lf-tree-parent").first().click();
  await heading.fill("Mobile check");
  await frame.getByText("Mobile check").waitFor();
  assert.equal(
    await panel.evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  );
  await click("Done");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    375,
  );
  await click("Reset");
  await page
    .locator('textarea[aria-label="html"]')
    .fill('<a href="this is link">Shop</a>');
  await click("Generate section");
  await page.getByText("Check schema", { exact: true }).waitFor();
  assert.ok(await page.getByTitle("Download .liquid").isDisabled());
  await click("Settings");
  await panel.locator(".lf-tree-parent").first().click();
  await link.fill("https://example.com/shop");
  assert.ok(await panel.locator(".lf-download").isEnabled());
  const width = panel.getByLabel("Container max width (px)", { exact: true });
  await width.fill("-50");
  assert.ok(await panel.locator(".lf-download").isDisabled());
  await width.fill("1200");
  assert.ok(await panel.locator(".lf-download").isEnabled());
  await click("Done");
  await click("Reset");
  await page.setViewportSize({ width: 1300, height: 880 });
  await page
    .locator('textarea[aria-label="html"]')
    .fill(
      '<section><img class="hero" alt="Cover"><article><img alt="First"><p>One</p></article><article><img alt="Second"><p>Two</p></article></section>',
    );
  await click("Generate section");
  await page.getByText("Validated").waitFor();
  await click("Settings");
  await panel.locator(".lf-tree-parent").first().click();
  const picker = panel.locator("input[type=file]");
  const buffer = await page.screenshot({
    clip: { x: 0, y: 0, width: 200, height: 100 },
  });
  const upload = (name, bytes = buffer) =>
    picker.setInputFiles({ name, mimeType: "image/png", buffer: bytes });
  await upload("bad.png", Buffer.from("invalid"));
  await panel.getByRole("alert").waitFor();
  await upload("Hero image.png");
  const cover = frame.locator("img.hero");
  await cover.waitFor().catch(async (e) => {
    console.log(await page.locator(".stage").innerText());
    throw e;
  });
  await cover.evaluate((el) => el.decode());
  assert.equal(await cover.getAttribute("alt"), "Cover");
  assert.match(await cover.getAttribute("src"), /^blob:/);
  const dimension = (label) => panel.getByLabel(label, { exact: true });
  const checkImage = async (locator, width, height, radius, alignment) => {
    await page.waitForFunction(
      () =>
        !!document
          .querySelector("iframe")
          ?.contentDocument?.querySelector("img.hero"),
    );
    const deadline = Date.now() + 3200;
    let actual;
    do {
      try {
        actual = await locator.evaluate((el) => {
          const css = getComputedStyle(el),
            r = el.getBoundingClientRect(),
            p = el.parentElement.getBoundingClientRect();
          const x = r.left - p.left;
          return [
            css.width,
            css.height,
            css.borderTopLeftRadius,
            Math.abs(x) < 1
              ? "left"
              : Math.abs(r.right - p.right) < 1
                ? "right"
                : "center",
          ];
        });
      } catch {
        actual = undefined;
      }
      if (!actual) {
        await page.waitForTimeout(75);
        continue;
      }
      if (
        JSON.stringify(actual) ===
        JSON.stringify([width, height, radius, alignment])
      )
        return;
      await page.waitForTimeout(75);
    } while (Date.now() < deadline);
    assert.deepEqual(actual, [width, height, radius, alignment]);
  };
  await dimension("Width (px)").fill("160");
  await dimension("Image alignment").selectOption("right");
  await dimension("Border radius (px)").fill("18");
  await checkImage(cover, "160px", "80px", "18px", "right");
  await panel.getByLabel("Mobile image settings").click();
  await dimension("Width (px)").fill("96");
  await dimension("Height (px)").fill("70");
  await dimension("Image alignment").selectOption("center");
  await dimension("Border radius (px)").fill("-5");
  assert.ok(await panel.locator(".lf-download").isDisabled());
  await dimension("Border radius (px)").fill("10");
  await checkImage(cover, "96px", "70px", "10px", "center");
  await panel.getByLabel("Desktop image settings").click();
  await checkImage(cover, "160px", "80px", "18px", "right");
  await upload("second.png");
  await panel.getByText("second.png", { exact: true }).waitFor();
  await panel.getByTitle("Remove image").click();
  await cover.waitFor({ state: "detached" });
  await panel.locator(".picker summary").click();
  await panel.getByTitle("Hero-image.png").click();
  await cover.waitFor();
  await panel.locator(".lf-tree-child-name").first().click();
  await upload("Card.png");
  await frame.locator("article img").evaluate((el) => el.decode());
  await dimension("Width (px)").fill("130");
  await dimension("Border radius (px)").fill("9");
  await dimension("Image alignment").selectOption("left");
  await checkImage(
    frame.locator("article img"),
    "130px",
    "65px",
    "9px",
    "left",
  );
  await panel.getByTitle("Move down").click();
  await frame.locator("article").nth(1).locator("img").waitFor();
  await checkImage(
    frame.locator("article img"),
    "130px",
    "65px",
    "9px",
    "left",
  );
  const imageDownload = page.waitForEvent("download");
  await panel.getByText("Download", { exact: true }).click();
  const imageCode = await readFile(await (await imageDownload).path(), "utf8");
  assert.ok(!imageCode.includes("blob:") && !imageCode.includes("data:image"));
  const imgSchema = JSON.parse(validate(imageCode).schema);
  assert.equal(imgSchema.presets[0].settings.image_desktop_width, 160);
  assert.equal(imgSchema.presets[0].settings.image_mobile_height, 70);
  assert.equal(imgSchema.presets[0].blocks[1].settings.image_desktop_radius, 9);
  assert.equal(
    imgSchema.presets[0].blocks[0].settings.image_desktop_radius,
    undefined,
  );
  assert.equal(
    imgSchema.presets[0].settings.image,
    "shopify://shop_images/Hero-image.png",
  );
  assert.equal(
    imgSchema.presets[0].blocks[1].settings.image,
    "shopify://shop_images/Card.png",
  );
  assert.equal(
    imgSchema.settings.find((s) => s.type === "image_picker").default,
    undefined,
  );
  await click("Done");
  await click("Load example");
  await click("Generate section");
  await page.getByText("Validated").waitFor();
  await click("Settings");
  await panel.locator(".lf-tree-parent").first().click();
  const typo = panel.locator(".typography");
  const control = (label) => typo.getByLabel(label, { exact: true });
  await typo.locator("summary").click();
  await control("Font size (px)").fill("37");
  await frame.locator("h2").waitFor();
  await frame.getByText("Free shipping").click();
  await typo.locator("summary").click();
  await control("Font size (px)").fill("29");
  await control("Font weight").selectOption("800");
  await control("Text color").fill("#aa1144");
  await control("Line height (px)").fill("38");
  await control("Alignment").selectOption("left");
  await typo.getByText("Description", { exact: true }).click();
  await control("Font size (px)").fill("17");
  await typo.getByText("Link", { exact: true }).click();
  await control("Alignment").selectOption("right");
  const checkType = async (css, props) => {
    const actual = async () => {
      try {
        return await frame
          .locator(css)
          .first()
          .evaluate(
            (el, keys) => keys.map((k) => getComputedStyle(el)[k]),
            Object.keys(props),
          );
      } catch {
        return undefined;
      }
    };
    const end = Date.now() + 3000;
    while (Date.now() < end) {
      if (
        JSON.stringify(await actual()) === JSON.stringify(Object.values(props))
      )
        return;
      await page.waitForTimeout(80);
    }
    assert.deepEqual(await actual(), Object.values(props));
  };
  await checkType("h2", { fontSize: "37px" });
  await checkType("h3", {
    fontSize: "29px",
    fontWeight: "800",
    color: "rgb(170, 17, 68)",
    lineHeight: "38px",
    textAlign: "left",
  });
  await checkType(".card p", { fontSize: "17px" });
  await checkType(".card a", { textAlign: "right", display: "block" });
  await checkType(".card:nth-child(2) a", { textAlign: "center" });
  await control("Mobile typography").click();
  await control("Font size (px)").fill("0");
  assert.ok(await panel.locator(".lf-download").isDisabled());
  await control("Font size (px)").fill("14");
  await control("Alignment").selectOption("left");
  await checkType(".card a", { fontSize: "14px", textAlign: "left" });
  await control("Desktop typography").click();
  await checkType(".card a", { textAlign: "right" });
  const saved = page.waitForEvent("download");
  await panel.locator(".lf-download").click();
  const exported = JSON.parse(
    validate(await readFile(await (await saved).path(), "utf8")).schema,
  );
  const first = exported.presets[0].blocks[0].settings;
  assert.equal(first.type_link_mobile_size, 14);
  assert.equal(first.type_heading_desktop_weight, "800");
  assert.equal(first.type_description_desktop_size, 17);
  assert.equal(exported.presets[0].settings.type_heading_desktop_size, 37);
  await click("Done");
  await click("Load example");
  await pickCommand("Command examples", "Add a banner section below the section");
  assert.equal(
    await page.locator("#notes").inputValue(),
    "Add a banner section below the section",
  );
  await click("Generate section");
  await page.getByText("Validated").waitFor();
  assert.equal(await page.getByRole("alert").count(), 0);
  await click("Preview");
  await page.locator(".stage iframe").waitFor({ timeout: 8000 });
  await frame.getByText("Discover our latest arrivals").waitFor();
  await click("Settings");
  await panel.locator(".lf-tree-parent").nth(1).click();
  const bannerHeading = panel.getByLabel("Banner heading", { exact: true });
  await bannerHeading.fill("Local banner");
  await frame.getByText("Local banner").waitFor();
  const bannerFile = page.waitForEvent("download");
  await panel.locator(".lf-download").click();
  const bannerCode = await readFile(await (await bannerFile).path(), "utf8");
  assert.equal(
    JSON.parse(validate(bannerCode).schema).presets[0].settings
      .lf_section_banner_below_heading,
    "Local banner",
  );
  await click("Done");
  await page
    .locator("form input")
    .fill('Add a banner above the section with text "Special offer"');
  await page.locator("form button").click();
  await frame.getByText("Special offer").waitFor();
  await frame.getByText("Local banner").waitFor();
  await click("Load example");
  await page
    .locator("#notes")
    .fill(
      'Add a heading "New arrivals" above the section; add a button "Browse" linking to /collections/new; add a new block titled "About us"; insert an image; create a slider with three slides',
    );
  await click("Generate section");
  await page.getByText("Validated").waitFor();
  assert.equal(await page.getByRole("alert").count(), 0);
  await click("Preview");
  await frame.getByText("New arrivals").waitFor();
  await frame.getByText("Browse").waitFor();
  await frame.getByText("About us").waitFor();
  await frame.locator('svg[aria-label="Image placeholder"]').first().waitFor();
  await frame.getByText("1 / 3").waitFor();
  await frame.getByRole("button", { name: "Next slide" }).click();
  await frame.getByText("2 / 3").waitFor();
  await frame.getByText("Slide 2", { exact: true }).click();
  await panel.locator(".lf-tree-parent").last().click();
  await panel.getByRole("button", { name: /Slide 2/ }).click();
  const selectedSlide = panel.locator(".lf-tree-child.is-selected");
  await selectedSlide.getByLabel("Slide heading", { exact: true }).fill("Second offer");
  await frame.getByText("Second offer").waitFor();
  await frame.getByText("2 / 3").waitFor();
  await click("Done");
  await page.locator("form input").fill('Add a slide called "Final offer"');
  await page.locator("form button").click();
  await frame.getByText("1 / 4").waitFor();
  await frame.getByRole("button", { name: "Previous slide" }).click();
  await frame.getByText("4 / 4").waitFor();
  const componentFile = page.waitForEvent("download");
  await page.getByTitle("Download .liquid").click();
  const componentCode = await readFile(
    await (await componentFile).path(),
    "utf8",
  );
  const componentPreset = JSON.parse(validate(componentCode).schema).presets[0];
  assert.equal(componentPreset.blocks.at(-1).settings.heading, "Final offer");
  assert.equal(componentPreset.blocks.at(-3).settings.heading, "Second offer");
  assert.equal(componentPreset.settings.lf_s_btn_1_url, "/collections/new");
  assert.ok(componentCode.includes("function setupCarousel"));
  const command = async (msg) => {
    await page.locator("form input").fill(msg);
    await page.locator("form button").click();
    await page.locator("form input:placeholder-shown").waitFor();
  };
  await command("change the first button color to red");
  await click("Schema");
  assert.equal(
    JSON.parse(await page.locator("pre").textContent()).presets[0].settings
      .lf_s_btn_1_bg,
    "#ff0000",
  );
  await click("Preview");
  await command("move the slider above the heading");
  await click("Liquid");
  const movedLiquid = await page.locator("pre").textContent();
  assert.ok(movedLiquid.indexOf("lf-section-slider") < movedLiquid.indexOf("lf-added-heading"));
  await click("Preview");
  await command(
    'duplicate the first card; change the second card heading to "Shop sale"',
  );
  await frame.getByText("Shop sale").waitFor();
  await command("remove the first button");
  await frame.getByText("Browse").waitFor({ state: "detached" });
  const finalDownload = page.waitForEvent("download");
  await page.getByTitle("Download .liquid").click();
  const finalCode = await readFile(await (await finalDownload).path(), "utf8");
  assert.ok(!finalCode.includes("# forge"));
  assert.ok(
    finalCode.indexOf("data-lf-carousel") <
    finalCode.indexOf('class="lf-added-heading"'),
  );
  assert.ok(finalCode.includes("Shop sale"));
  await page.locator('textarea[aria-label="html"]').fill("Ssdsdsd");
  await click("Generate section");
  await page.getByText(/Plain text alone/).waitFor();
  await frame.getByText("Shop sale").waitFor();
  await page
    .locator('textarea[aria-label="html"]')
    .fill("<section>\n<div>oops</section>");
  await page.getByText(/HTML line 2/).waitFor();
  await page
    .locator('textarea[aria-label="html"]')
    .fill("<button>Buy</button>");
  await page.locator("#notes").fill("change the first button color to red");
  await click("Generate section");
  await frame.getByText("Buy", { exact: true }).waitFor();
  await checkType("button", { backgroundColor: "rgb(255, 0, 0)" });
  assert.deepEqual(apiRequests, []);
} finally {
  await browser?.close();
  app.kill();
}

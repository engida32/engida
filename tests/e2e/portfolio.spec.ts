import { expect, test } from "@playwright/test";

test("internal rows say Internal System and offer no public link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("No public link.", { exact: true })).toHaveCount(0);

  const internal = page.locator('#work [data-stagger-item][data-internal="true"]');
  await expect(internal).toHaveCount(2);

  for (const title of ["Nib", "Aemro Motors"]) {
    const row = internal.filter({ hasText: title });
    await expect(row.getByText("Internal System", { exact: true })).toBeVisible();
    await expect(row.locator("a")).toHaveCount(0);
    await expect(row.getByText(title, { exact: true })).toBeVisible();
  }
});

test("profile rail carries facts and contact links", async ({ page }) => {
  await page.goto("/");
  const rail = page.locator('aside[aria-label="Profile and contact"]');
  await expect(rail).toBeVisible();

  for (const label of ["Full-Stack Software Engineer", "Open to", "Focus", "Stack", "Contact"]) {
    await expect(rail.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(rail.locator(".rail-portrait-name")).toHaveCount(0);
  await expect(rail.getByText("Senior Full-Stack Developer", { exact: true })).toBeVisible();
  await expect(
    rail.getByText("AI Engineer / AI platform roles", { exact: true }),
  ).toBeVisible();
  await expect(rail.getByText("Remote or Addis Ababa", { exact: true })).toBeVisible();
  await expect(rail.getByText("Available", { exact: true })).toHaveCount(0);
  await expect(rail.getByText("AI agent release and evaluation systems", { exact: true })).toBeVisible();
  await expect(rail.getByText("Full-stack product engineering", { exact: true })).toBeVisible();
  await expect(rail.getByText("TypeScript, React, Next.js, Node.js", { exact: true })).toBeVisible();
  await expect(
    rail.getByText("Python, FastAPI, Postgres, pgvector, GCP", { exact: true }),
  ).toBeVisible();

  await expect(rail.getByRole("link", { name: "engida32lishan@gmail.com" })).toHaveAttribute(
    "href",
    "mailto:engida32lishan@gmail.com",
  );
  await expect(rail.getByRole("link", { name: "CV" })).toHaveAttribute(
    "href",
    "/cv/engida-lishan-cv.pdf",
  );
  await expect(rail.getByRole("link", { name: "GitHub (opens in a new tab)" })).toBeVisible();
  await expect(rail.getByRole("link", { name: "LinkedIn (opens in a new tab)" })).toBeVisible();
  await expect(rail.getByRole("link", { name: "X (opens in a new tab)" })).toBeVisible();
  await expect(rail.getByRole("button", { name: "Copy email address" })).toBeVisible();
});

test("home metadata names the engineer and shares the new social image", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Engida Lishan | Full-Stack & AI Engineer");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Engida Lishan is a full-stack software engineer building commerce platforms/,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://engida.devs.et/images/engida-lishan-og-1200x630.jpg",
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    "https://engida.devs.et/images/engida-lishan-og-1200x630.jpg",
  );
});

test("profile rail portrait and header avatar render with stable dimensions", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto("/");

  const portrait = page.locator("[data-profile-rail] .rail-portrait-base img");
  await expect(portrait).toBeVisible();
  await expect(portrait).toHaveAttribute(
    "alt",
    "Portrait of Engida Lishan, software engineer.",
  );
  await expect(portrait).toHaveAttribute("loading", "eager");
  await expect(portrait).toHaveAttribute("fetchpriority", "high");
  await expect(portrait).toHaveAttribute("width", "1200");
  await expect(portrait).toHaveAttribute("height", "1600");
  await expect
    .poll(() => portrait.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  const colorPortrait = page.locator("[data-profile-rail] .rail-portrait-color img");
  await expect(colorPortrait).toHaveAttribute("loading", "lazy");
  await expect(colorPortrait).toHaveAttribute("fetchpriority", "low");

  const portraitBox = await portrait.boundingBox();
  expect(portraitBox).not.toBeNull();
  expect(portraitBox!.width / portraitBox!.height).toBeCloseTo(1, 1);

  const avatar = page.locator(".header-avatar img");
  await expect(avatar).toBeVisible();
  await expect(avatar).toHaveAttribute("alt", "");
  await expect(avatar).toHaveAttribute("width", "32");
  await expect(avatar).toHaveAttribute("height", "32");
  await expect
    .poll(() => avatar.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  const avatarFrame = page.locator(".header-avatar");
  await expect(avatarFrame).toHaveCSS("border-color", "rgb(10, 122, 69)");
  await expect(avatarFrame).toHaveCSS("border-width", "1px");

  const identity = page
    .getByRole("banner")
    .getByRole("link", { name: "Engida Lishan", exact: true });
  await expect(identity).toBeVisible();
  await expect(identity.locator(".header-identity")).toHaveText("Engida Lishan");
});

test("profile portrait reveals color under a pointer spotlight", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto("/");

  const portrait = page.locator("[data-profile-rail] .rail-portrait");
  const color = portrait.locator(".rail-portrait-color");
  await expect(color).toHaveCount(1);
  await expect(color).toHaveCSS("opacity", "0");
  await expect(color).toHaveCSS("pointer-events", "none");
  await expect(color.locator("img")).toHaveCSS("filter", "none");
  await expect
    .poll(() =>
      portrait.evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--reveal-radius").trim(),
      ),
    )
    .toBe("140px");

  const box = await portrait.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width * 0.25, box!.y + box!.height * 0.25);

  await expect(color).toHaveCSS("opacity", "1");
  await expect
    .poll(() =>
      portrait.evaluate((element) =>
        Number.parseFloat(element.style.getPropertyValue("--reveal-x")),
      ),
    )
    .toBeCloseTo(25, 0);
  await expect
    .poll(() =>
      portrait.evaluate((element) =>
        Number.parseFloat(element.style.getPropertyValue("--reveal-y")),
      ),
    )
    .toBeCloseTo(25, 0);

  await page.mouse.move(0, 0);
  await expect(color).toHaveCSS("opacity", "0");
  await expect
    .poll(() =>
      portrait.evaluate((element) =>
        Number.parseFloat(element.style.getPropertyValue("--reveal-x")),
      ),
    )
    .toBeCloseTo(50, 0);
});

test("profile spotlight removes the fade when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const color = page.locator("[data-profile-rail] .rail-portrait-color");
  await expect(color).toHaveCSS("transition-duration", "0s");
});

test("header reserves space for nav cues and marks the current page", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const cues = nav.locator(".nav-cue");
  await expect(cues).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await expect(cues.nth(index)).toHaveAttribute("aria-hidden", "true");
  }
  await expect(nav.getByRole("link", { name: "About" })).not.toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.goto("/about/");
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "About" }),
  ).toHaveAttribute("aria-current", "page");
});

test("experience highlights only the published metrics", async ({ page }) => {
  await page.goto("/");
  const metrics = page.locator("#experience strong.metric");
  await expect(metrics).toHaveCount(8);
  const texts = await metrics.evaluateAll((nodes) =>
    nodes.map((node) => node.textContent?.trim()),
  );
  expect(texts).toEqual([
    "200+ employees",
    "99.9% accuracy",
    "40%",
    "30% faster loads",
    "25% higher adoption",
    "50% faster releases",
    "30%",
    "50,000+ transactions",
  ]);
});

test("work titles stretch across the row while external actions stay clickable", async ({ page }) => {
  await page.goto("/");
  const title = page
    .locator("#work [data-stagger-item]")
    .filter({ hasText: "Turing agent platform" })
    .getByRole("link", { name: "Turing agent platform" });

  const titleStyle = await title.evaluate((element) => {
    const pseudo = getComputedStyle(element, "::after");
    return {
      position: pseudo.position,
      content: pseudo.content,
      inset: pseudo.inset,
    };
  });
  expect(titleStyle.position).toBe("absolute");
  expect(titleStyle.content).not.toBe("none");
  expect(titleStyle.inset).toBe("0px");

  const live = page.getByRole("link", { name: "Live: Che (opens in a new tab)" });
  await expect(live).toHaveCSS("position", "relative");
  await expect(live).toHaveCSS("z-index", "10");
});

test("CV page is an accessible HTML alternative with a PDF download", async ({ page }) => {
  await page.goto("/cv/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Curriculum vitae" }),
  ).toBeVisible();
  for (const heading of ["Experience", "Education", "Skills", "Selected projects"]) {
    await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Download PDF" }).first()).toHaveAttribute(
    "href",
    "/cv/engida-lishan-cv.pdf",
  );

  await page.goto("/about/");
  await expect(page.getByRole("link", { name: "Read my CV" })).toHaveAttribute("href", "/cv/");
});

test("About and CV use a role label without repeating the header name", async ({ page }) => {
  for (const path of ["/about/", "/cv/"]) {
    await page.goto(path);
    const main = page.locator("main");
    await expect(main.getByText("Engida Lishan", { exact: true })).toHaveCount(0);
    await expect(main.getByText("Full-Stack Software Engineer", { exact: true })).toBeVisible();
  }

  await page.goto("/about/");
  await expect(page.getByText("December 2026", { exact: true })).toBeVisible();
});

test("about page uses the shell, prose measure, and metadata scale", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/about/");

  const shell = await page.locator(".shell").first().boundingBox();
  expect(shell).not.toBeNull();
  expect(shell!.width).toBeLessThanOrEqual(1180);

  await expect(page.locator("h1")).toHaveCSS("font-size", "48px");
  await expect(page.locator("h2").first()).toHaveCSS("font-size", "24px");

  const measure = page.locator(".prose-measure").first();
  const maxWidth = await measure.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).maxWidth),
  );
  expect(maxWidth).toBeGreaterThan(0);
  expect(maxWidth).toBeLessThanOrEqual(760);
  await expect(measure).toHaveCSS("font-size", "18px");
});

test("not found has its own title and a way home", async ({ page }) => {
  await page.goto("/404.html");
  await expect(page).toHaveTitle(/404: command not found/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("command not found");
  await expect(page.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "Back to selected work" })).toHaveAttribute(
    "href",
    "/#work",
  );
});

test.describe("profile spotlight on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("stays monochrome after a tap", async ({ page }) => {
    await page.goto("/");

    const portrait = page.locator("[data-profile-rail] .rail-portrait");
    const color = portrait.locator(".rail-portrait-color");
    await expect(color).toHaveCSS("opacity", "0");
    await portrait.tap();
    await expect(color).toHaveCSS("opacity", "0");
  });
});

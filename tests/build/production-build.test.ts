import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { caseStudyBySlug } from "@/content/case-studies";

const out = join(process.cwd(), "out");
const site = "https://engida.devs.et";
const cases = [
  "turing-agent-platform",
  "bellboy",
  "che",
  "sewasew",
  "ride-plus",
  "serpentine",
  "vector-search-studio",
  "signal-engine",
];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

type Node = Record<string, unknown>;

function isObject(value: unknown): value is Node {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function blocks(file: string): unknown[] {
  const html = readFileSync(file, "utf8");
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1]) as unknown,
  );
}

function graphNodes(block: unknown): Node[] {
  if (!isObject(block)) return [];
  const graph = block["@graph"];
  if (Array.isArray(graph)) return graph.filter(isObject);
  return block["@type"] ? [block] : [];
}

function nodesOfType(nodes: Node[], type: string): Node[] {
  return nodes.filter((node) => {
    const nodeType = node["@type"];
    return nodeType === type || (Array.isArray(nodeType) && nodeType.includes(type));
  });
}

function collectTypes(value: unknown, acc: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) collectTypes(item, acc);
  } else if (isObject(value)) {
    const type = value["@type"];
    if (typeof type === "string") acc.push(type);
    else if (Array.isArray(type)) acc.push(...type.filter((item): item is string => typeof item === "string"));
    for (const child of Object.values(value)) collectTypes(child, acc);
  }
  return acc;
}

const htmlFiles = existsSync(out)
  ? walk(out).filter((file) => file.endsWith(".html"))
  : [];

describe("production build", () => {
  it("emits the home page, about page, CV page, eight case studies, 404, and CNAME", () => {
    expect(existsSync(join(out, "index.html"))).toBe(true);
    expect(existsSync(join(out, "about", "index.html"))).toBe(true);
    expect(existsSync(join(out, "cv", "index.html"))).toBe(true);
    expect(existsSync(join(out, "404.html"))).toBe(true);
    expect(existsSync(join(out, "favicon.ico"))).toBe(true);
    for (const slug of cases) expect(existsSync(join(out, "work", slug, "index.html"))).toBe(true);
    expect(readFileSync(join(out, "CNAME"), "utf8").trim()).toBe("engida.is-a.dev");

    for (const file of [
      "images/engida-lishan-profile.webp",
      "images/engida-lishan-profile.jpg",
      "images/engida-lishan-profile-480.webp",
      "images/engida-lishan-profile-720.webp",
      "images/engida-lishan-profile-960.webp",
      "images/engida-lishan-avatar.webp",
      "images/engida-lishan-avatar-160.webp",
      "images/engida-lishan-avatar-320.webp",
      "images/engida-lishan-og-1200x630.jpg",
      "images/engida-lishan-og-1200x630.webp",
    ]) {
      expect(existsSync(join(out, file)), file).toBe(true);
    }

    const home = readFileSync(join(out, "index.html"), "utf8");
    expect(home).toContain('href="https://engida.devs.et/favicon.ico"');
    expect(home).toMatch(
      /<title>Engida Lishan \| Full-Stack (?:&amp;|&) AI Engineer<\/title>/,
    );
    expect(home).toContain(
      "Engida Lishan is a full-stack software engineer building commerce platforms and AI-enabled systems.",
    );
    expect(home).toContain(
      'content="https://engida.devs.et/images/engida-lishan-og-1200x630.jpg"',
    );
    expect(home).toContain('property="og:image:width" content="1200"');
    expect(home).toContain('property="og:image:height" content="630"');
    expect(home).toContain('name="twitter:site" content="@morganfreak32"');
    expect(home).toContain(
      'name="twitter:image:alt" content="Engida Lishan, Full-Stack Software Engineer and AI Systems Engineer"',
    );
    expect(home).not.toContain("/og.png");
  });

  it("uses the final domain in every canonical", () => {
    for (const file of htmlFiles) {
      const html = readFileSync(file, "utf8");
      const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
      expect(canonicals.length, file).toBe(1);
      expect(canonicals[0], file).toMatch(/^https:\/\/engida\.devs\.et\/(?:[^/]+\/)*$/);
    }
    for (const file of htmlFiles) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/\bgithub\.io\b/);
    }
  });

  it("marks only not-found pages noindex", () => {
    const indexableHtmlFiles = [
      "index.html",
      "about/index.html",
      "cv/index.html",
      ...cases.map((slug) => `work/${slug}/index.html`),
    ];
    const notFoundFiles = ["404.html", "404/index.html", "_not-found/index.html"].filter((file) =>
      existsSync(join(out, file)),
    );

    for (const file of notFoundFiles) {
      const html = readFileSync(join(out, file), "utf8");
      expect(html, file).toContain("noindex");
      expect(html, file).not.toContain("index, follow");
      expect((html.match(/<meta name="robots"/g) ?? []).length, file).toBe(1);
    }
    for (const file of indexableHtmlFiles) {
      expect(readFileSync(join(out, file), "utf8"), file).not.toContain("noindex");
    }
  });

  it("ships an eleven-URL sitemap and an allowing robots file", () => {
    const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
    expect((sitemap.match(/<url>/g) ?? []).length).toBe(11);
    expect(sitemap).toContain("https://engida.devs.et/");
    expect(sitemap).toContain("https://engida.devs.et/about/");
    expect(sitemap).toContain("https://engida.devs.et/cv/");
    expect(sitemap).not.toContain("github.io");
    expect(sitemap).not.toContain("localhost");
    expect((sitemap.match(/<lastmod>/g) ?? []).length).toBe(11);
    expect(sitemap).toContain("<lastmod>2026-12-08T00:00:00.000Z</lastmod>");

    const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => ({
      url: match[1].match(/<loc>(.*?)<\/loc>/)?.[1],
      lastModified: match[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
    }));
    const lastModifiedByUrl = Object.fromEntries(
      sitemapEntries.map((entry) => [entry.url, entry.lastModified]),
    );
    expect(lastModifiedByUrl[`${site}/`]).toBe("2026-12-08T00:00:00.000Z");
    expect(lastModifiedByUrl[`${site}/work/bellboy/`]).toBe("2026-11-11T00:00:00.000Z");
    expect(lastModifiedByUrl[`${site}/work/che/`]).toBe("2026-12-08T00:00:00.000Z");
    expect(lastModifiedByUrl[`${site}/work/vector-search-studio/`]).toBe(
      "2026-10-28T00:00:00.000Z",
    );

    const robots = readFileSync(join(out, "robots.txt"), "utf8");
    expect(robots).toContain("Sitemap: https://engida.devs.et/sitemap.xml");
    const robotsLines = robots.split(/\r?\n/).map((line) => line.trim());
    expect(robotsLines).not.toContain("Disallow: /");
  });

  it("ships exact home structured data", () => {
    const homeBlocks = blocks(join(out, "index.html"));
    expect(homeBlocks).toHaveLength(1);

    const homeNodes = graphNodes(homeBlocks[0]);
    const people = nodesOfType(homeNodes, "Person");
    expect(people).toHaveLength(1);
    expect(people[0]).toMatchObject({
      image: `${site}/images/engida-lishan-profile.webp`,
      jobTitle: "Full-Stack & AI Engineer",
      description:
        "Engida Lishan is a full-stack software engineer building commerce platforms and AI-enabled systems. Explore selected projects and experience.",
      email: "engida32lishan@gmail.com",
      sameAs: [
        "https://github.com/engida32",
        "https://www.linkedin.com/in/engida/",
        "https://x.com/morganfreak32",
      ],
    });
    expect(people[0]?.knowsAbout).toEqual([
      "TypeScript",
      "React",
      "Next.js",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "GCP",
      "AI agents",
      "RAG",
      "pgvector",
    ]);
    expect(nodesOfType(homeNodes, "WebSite")).toHaveLength(1);
    expect(nodesOfType(homeNodes, "WebSite")[0]).toMatchObject({
      alternateName: "Engida Lishan Portfolio",
      description:
        "Engida Lishan is a full-stack software engineer building commerce platforms and AI-enabled systems. Explore selected projects and experience.",
    });

    const profilePages = nodesOfType(homeNodes, "ProfilePage");
    expect(profilePages).toHaveLength(1);
    expect(profilePages[0]).toMatchObject({
      "@id": `${site}/#profilepage`,
      url: `${site}/`,
      mainEntity: { "@id": `${site}/#person` },
      about: { "@id": `${site}/#person` },
    });

    const works = nodesOfType(homeNodes, "CreativeWork");
    expect(works).toHaveLength(cases.length);

    for (const node of [...people, ...nodesOfType(homeNodes, "WebSite"), ...works]) {
      expect(node.url, JSON.stringify(node)).toMatch(/^https:\/\/engida\.devs\.et\//);
    }
    for (const slug of cases) {
      expect(
        works.some((work) => work.url === `${site}/work/${slug}/`),
        slug,
      ).toBe(true);
    }
    for (const work of works) {
      expect(work.dateCreated, String(work.url)).toBeUndefined();
    }
    expect(JSON.stringify(homeBlocks[0])).not.toMatch(/localhost|github\.io/);
  });

  it("gives every indexable page a unique title and description", () => {
    const files = [
      "index.html",
      "about/index.html",
      "cv/index.html",
      ...cases.map((slug) => `work/${slug}/index.html`),
    ];
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const file of files) {
      const html = readFileSync(join(out, file), "utf8");
      const title = html.match(/<title>(.*?)<\/title>/)?.[1];
      const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
      expect(title, file).toBeTruthy();
      expect(description, file).toBeTruthy();
      expect(html, file).toContain(
        'content="https://engida.devs.et/images/engida-lishan-og-1200x630.jpg"',
      );
      expect(html, file).toContain('property="og:image:width" content="1200"');
      expect(html, file).toContain('property="og:image:height" content="630"');
      expect(html, file).not.toContain("/og.png");
      titles.add(title!);
      descriptions.add(description!);
    }

    expect(titles.size).toBe(files.length);
    expect(descriptions.size).toBe(files.length);
  });

  it("ships ProfilePage structured data on About and CV", () => {
    for (const [file, path, name] of [
      ["about/index.html", "/about/", "About Engida Lishan"],
      ["cv/index.html", "/cv/", "Engida Lishan CV"],
    ] as const) {
      const pageBlocks = blocks(join(out, file));
      expect(pageBlocks, file).toHaveLength(1);

      const nodes = graphNodes(pageBlocks[0]);
      expect(nodesOfType(nodes, "Person"), file).toHaveLength(1);
      expect(nodesOfType(nodes, "WebSite"), file).toHaveLength(1);

      const profilePages = nodesOfType(nodes, "ProfilePage");
      expect(profilePages, file).toHaveLength(1);
      expect(profilePages[0], file).toMatchObject({
        "@id": `${site}${path}#profilepage`,
        url: `${site}${path}`,
        name,
        mainEntity: { "@id": `${site}/#person` },
        about: { "@id": `${site}/#person` },
      });
    }
  });

  it("ships exact case-study structured data and no commerce nodes", () => {
    const forbidden = ["Review", "Rating", "Offer", "PriceSpecification"];
    for (const file of htmlFiles) {
      for (const block of blocks(file)) {
        const types = collectTypes(block);
        for (const type of forbidden) expect(types, file).not.toContain(type);
      }
    }

    for (const slug of cases) {
      const file = join(out, "work", slug, "index.html");
      const study = caseStudyBySlug(slug);
      expect(study, slug).toBeDefined();
      const html = readFileSync(file, "utf8");
      expect(html, file).toContain(
        `property="article:published_time" content="${study?.dates.published}"`,
      );
      expect(html, file).toContain(
        `property="article:modified_time" content="${study?.dates.modified}"`,
      );
      expect(html, file).toContain('property="article:author" content="Engida Lishan"');
      expect(html, file).toContain('property="article:section" content="Case studies"');

      const pageBlocks = blocks(file);
      expect(pageBlocks, file).toHaveLength(1);

      const nodes = graphNodes(pageBlocks[0]);
      const people = nodesOfType(nodes, "Person");
      const sites = nodesOfType(nodes, "WebSite");
      expect(people, file).toHaveLength(1);
      expect(people[0]["@id"], file).toBe(`${site}/#person`);
      expect(sites, file).toHaveLength(1);
      expect(sites[0]["@id"], file).toBe(`${site}/#website`);

      const work = nodes.find(
        (node) => node["@type"] === "Article" && node.url === `${site}/work/${slug}/`,
      );
      expect(work, file).toBeDefined();
      expect(work?.headline, file).toBe(study?.title);
      expect(work?.author).toEqual({ "@id": `${site}/#person` });
      expect(work?.isPartOf).toEqual({ "@id": `${site}/#website` });
      expect(work?.datePublished, file).toBe(study?.dates.published);
      expect(work?.dateModified, file).toBe(study?.dates.modified);
      expect(work?.dateCreated, file).toBeUndefined();

      const breadcrumbs = nodesOfType(nodes, "BreadcrumbList");
      expect(breadcrumbs, file).toHaveLength(1);
      expect(breadcrumbs[0].itemListElement, file).toEqual([
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${site}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Selected work",
          item: `${site}/#work`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: caseStudyBySlug(slug)?.title,
          item: `${site}/work/${slug}/`,
        },
      ]);

      if (study?.hero) {
        expect(work?.image, file).toMatchObject({
          "@type": "ImageObject",
          url: `${site}${study.hero.src}`,
          width: study.hero.width,
          height: study.hero.height,
          caption: study.hero.caption,
        });
      }
      expect(JSON.stringify(pageBlocks[0])).not.toMatch(/localhost|github\.io/);
    }
  });
});

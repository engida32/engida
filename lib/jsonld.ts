import { profile } from "@/content/profile";
import { caseStudies } from "@/content/case-studies";
import { siteMeta } from "@/content/site-meta";
import type { CaseStudy } from "@/content/types";
import { absoluteUrl } from "@/lib/site";

const personId = absoluteUrl("/#person");
const siteId = absoluteUrl("/#website");

function personNode() {
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    url: absoluteUrl("/"),
    image: absoluteUrl(profile.images.portrait),
    jobTitle: profile.jobTitle,
    description: profile.seoDescription,
    address: { "@type": "PostalAddress", addressLocality: "Addis Ababa", addressCountry: "ET" },
    email: profile.email,
    sameAs: [profile.github, profile.linkedin, profile.x],
    knowsAbout: [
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
    ],
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Adama Science and Technology University",
    },
  };
}

function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": siteId,
    url: absoluteUrl("/"),
    name: profile.name,
    alternateName: siteMeta.alternateName,
    description: profile.seoDescription,
    inLanguage: "en",
    publisher: { "@id": personId },
  };
}

function profilePageNode(path: string, name: string) {
  const url = absoluteUrl(path);
  return {
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    name,
    inLanguage: "en",
    isPartOf: { "@id": siteId },
    mainEntity: { "@id": personId },
    about: { "@id": personId },
  };
}

function workSummaryNode(study: CaseStudy) {
  return {
    "@type": "CreativeWork",
    name: study.title,
    description: study.summary,
    url: absoluteUrl(`/work/${study.slug}/`),
    creator: { "@id": personId },
    keywords: study.stack.join(", "),
    isPartOf: { "@id": siteId },
  };
}

function articleNode(study: CaseStudy) {
  const url = absoluteUrl(`/work/${study.slug}/`);
  const node = {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: study.title,
    name: study.title,
    description: study.summary,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@id": personId },
    publisher: { "@id": personId },
    articleSection: "Case studies",
    keywords: study.stack.join(", "),
    isPartOf: { "@id": siteId },
    datePublished: study.dates.published,
    dateModified: study.dates.modified,
  };

  if (!study.hero) return node;

  return {
    ...node,
    image: {
      "@type": "ImageObject",
      url: absoluteUrl(study.hero.src),
      width: study.hero.width,
      height: study.hero.height,
      caption: study.hero.caption,
    },
  };
}

function breadcrumbNode(study: CaseStudy) {
  const url = absoluteUrl(`/work/${study.slug}/`);
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Selected work",
        item: `${absoluteUrl("/")}#work`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: study.title,
        item: url,
      },
    ],
  };
}

export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(),
      websiteNode(),
      profilePageNode("/", profile.seoTitle),
      ...caseStudies.map(workSummaryNode),
    ],
  };
}

export function aboutJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(),
      websiteNode(),
      profilePageNode("/about/", `About ${profile.name}`),
    ],
  };
}

export function cvJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(),
      websiteNode(),
      profilePageNode("/cv/", `${profile.name} CV`),
    ],
  };
}

export function caseStudyJsonLd(study: CaseStudy) {
  return {
    "@context": "https://schema.org",
    "@graph": [personNode(), websiteNode(), breadcrumbNode(study), articleNode(study)],
  };
}

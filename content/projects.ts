import type { WorkItem } from "@/content/types";

export const projects: WorkItem[] = [
  {
    title: "Serpentine Arcade",
    year: "2026",
    description:
      "Eight retro games in an offline-first PWA built for TV remotes and gamepads.",
    stack: ["React", "TypeScript", "Vite", "Supabase"],
    caseStudySlug: "serpentine",
    featured: true,
    liveUrl: "https://serpentine-arcade.vercel.app/",
    sourceUrl: "https://github.com/engida32/serpentine",
    image: {
      src: "/work/serpentine/serpentine-card.webp",
      alt: "Serpentine Arcade game-selection screen with eight game cards and keyboard controls.",
      width: 1200,
      height: 800,
    },
  },
  {
    title: "Vector Search Studio",
    year: "2026",
    description:
      "Semantic search over Supabase docs with pgvector and a local embedder. No API keys.",
    stack: ["Next.js", "TypeScript", "pgvector", "HNSW"],
    caseStudySlug: "vector-search-studio",
    featured: true,
    sourceUrl: "https://github.com/engida32/vector-search-studio",
  },
  {
    title: "Real-time signal engine",
    year: "2026",
    description:
      "A BTC prediction-market engine and terminal dashboard, from feature pipeline to execution simulator.",
    stack: ["Python", "LightGBM", "FastAPI", "React", "WebSockets"],
    caseStudySlug: "signal-engine",
    note: "Private, in progress.",
  },
  {
    title: "Paismo",
    year: "2023-2024",
    description:
      "HR and payroll platform covering people, time, leave, payroll, and recruitment. Built with Next.js and TypeScript, including payroll processing, tax filing, employee self-service, and benefits administration.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB", "Stripe"],
    liveUrl: "https://paismo.com",
  },
  {
    title: "Pocket Approve",
    year: "2026",
    description:
      "Watches coding-agent permission requests and sends the decision back from a phone or desktop. Self-hosted and local-first, with no silent approval.",
    stack: ["JavaScript", "Node.js"],
    sourceUrl: "https://github.com/engida32/pocket-approve",
  },
  {
    title: "Payload Cache Service",
    year: "2026",
    description:
      "FastAPI service that reuses transformed strings and payload identifiers, so repeated transformer calls are cached at both levels.",
    stack: ["Python", "FastAPI", "SQLModel", "Postgres", "Docker"],
    sourceUrl: "https://github.com/engida32/payload-cache-service",
  },
];

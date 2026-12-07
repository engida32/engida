export const cv = {
  summary:
    "Senior full-stack developer with over six years building fintech, commerce, and AI products. I build the systems that release and evaluate AI agents: release control planes, browser-based evaluation environments, task assertions, and LLM-as-judge review. I led front-end work for a 500+ merchant B2B platform and now build agent tooling for client environments. I work mostly in TypeScript, Next.js, Python, FastAPI, PostgreSQL, and GCP.",
  education: {
    degree: "Bachelor's degree in Computer Science and Engineering",
    school: "Adama Science and Technology University",
    year: "2020",
  },
  skillGroups: [
    {
      label: "Languages",
      items: ["TypeScript", "JavaScript", "Python"],
    },
    {
      label: "Front end",
      items: ["React", "Next.js (App Router, React Server Components)", "Redux", "Tailwind CSS"],
    },
    {
      label: "Backend",
      items: ["Node.js", "Express", "FastAPI", "REST APIs", "GraphQL", "WebSockets"],
    },
    {
      label: "Data",
      items: ["PostgreSQL", "pgvector", "Prisma", "SQLModel", "MongoDB"],
    },
    {
      label: "Cloud and delivery",
      items: ["GCP Cloud Build", "Cloud Run", "AWS (EC2, S3, Lambda)", "Docker", "GitHub Actions", "CI/CD"],
    },
    {
      label: "AI",
      items: [
        "LLM agent tool use",
        "RAG",
        "pgvector retrieval",
        "prompt and workflow design",
        "task assertions",
        "rubric design",
        "LLM-as-judge review",
        "OpenAI API",
      ],
    },
    {
      label: "Testing",
      items: ["Playwright", "Vitest"],
    },
    {
      label: "Front-end quality",
      items: ["server rendering", "technical SEO", "Core Web Vitals"],
    },
  ],
} as const;

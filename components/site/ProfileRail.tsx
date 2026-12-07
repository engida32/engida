import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";
import { CopyEmail } from "@/components/site/CopyEmail";
import { XMark } from "@/components/site/XMark";
import { profile } from "@/content/profile";
import { assetPath } from "@/lib/asset-path";

const portraitSrcSet = [
  `${assetPath("/images/engida-lishan-profile-480.webp")} 480w`,
  `${assetPath("/images/engida-lishan-profile-720.webp")} 720w`,
  `${assetPath("/images/engida-lishan-profile-960.webp")} 960w`,
  `${assetPath(profile.images.portrait)} 1200w`,
].join(", ");

const facts = [
  {
    label: "Open to",
    value: (
      <span className="rail-stack">
        <span>{profile.availability.role}</span>
        <span>{profile.availability.location}</span>
      </span>
    ),
  },
  {
    label: "Focus",
    value: (
      <span className="rail-stack">
        <span>AI agent release and evaluation systems</span>
        <span>Full-stack product engineering</span>
      </span>
    ),
  },
  {
    label: "Stack",
    value: (
      <span className="rail-stack">
        <span>TypeScript, React, Next.js, Node.js</span>
        <span>Python, FastAPI, Postgres, pgvector, GCP</span>
      </span>
    ),
  },
];

export function ProfileRail() {
  return (
    <aside
      data-profile-rail
      aria-label="Profile and contact"
      className="site-rail overflow-hidden border border-site-border bg-site-surface"
    >
      <div className="rail-portrait">
        <picture>
          <source
            type="image/webp"
            srcSet={portraitSrcSet}
            sizes="(min-width: 1280px) 340px, (min-width: 1024px) 300px, 100vw"
          />
          <img
            src={assetPath(profile.images.portraitJpg)}
            alt={profile.portraitAlt}
            width={profile.imageSize.portraitWidth}
            height={profile.imageSize.portraitHeight}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="rail-portrait-copy">
          <p className="rail-portrait-name">{profile.name}</p>
          <p className="rail-portrait-role">{profile.jobTitle}</p>
        </div>
      </div>

      <div className="p-5">
        <dl className="rail-facts">
          {facts.map((fact) => (
            <div key={fact.label} className="rail-fact">
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="rail-contact">
          <div className="rail-contact-header">
            <p className="rail-contact-label">Contact</p>
            <CopyEmail email={profile.email} variant="rail" />
          </div>

          <div className="rail-contact-list">
            <a className="rail-email" href={`mailto:${profile.email}`}>
              <Mail aria-hidden="true" />
              <span>{profile.email}</span>
              <ArrowRight aria-hidden="true" className="rail-row-arrow" />
            </a>

            <div className="rail-secondary">
              <a className="rail-contact-link" href={assetPath(profile.cvPath)}>
                <FileText aria-hidden="true" />
                <span>CV</span>
                <ArrowUpRight aria-hidden="true" className="rail-row-arrow" />
              </a>
              <a
                className="rail-contact-link"
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight aria-hidden="true" className="rail-row-arrow" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                className="rail-contact-link"
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight aria-hidden="true" className="rail-row-arrow" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                className="rail-contact-link"
                href={profile.x}
                target="_blank"
                rel="noopener noreferrer"
              >
                <XMark className="rail-x-icon" />
                <span>X</span>
                <ArrowUpRight aria-hidden="true" className="rail-row-arrow" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

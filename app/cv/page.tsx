import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { assetPath } from "@/lib/asset-path";
import { cvJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { basePath } from "@/lib/site";
import { cv } from "@/content/cv";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export const metadata: Metadata = pageMetadata({
  title: "CV",
  description:
    "Curriculum vitae for Engida Lishan, a full-stack software engineer in Addis Ababa working on commerce, fintech, and AI-enabled products.",
  path: "/cv/",
  type: "profile",
});

export default function CvPage() {
  return (
    <div className="shell section pt-10">
      <JsonLd data={cvJsonLd()} />
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-site-accent">
          {profile.jobTitle}
        </p>
        <h1 className="mt-4">Curriculum vitae</h1>
        <p className="prose-measure mt-4 text-lg text-site-muted">{cv.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
          <a href={`mailto:${profile.email}`} className="prose-link tap-target">
            {profile.email}
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="prose-link tap-target"
          >
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="prose-link tap-target"
          >
            LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={assetPath(profile.cvPath)}
            type="application/pdf"
            className="prose-link tap-target"
          >
            Download PDF
          </a>
        </div>
        <p className="mt-3 text-[13px] text-site-muted">
          This page is the accessible HTML alternative to the PDF. Both contain the same role history.
        </p>
      </header>

      <section className="mt-12" aria-labelledby="cv-experience">
        <h2 id="cv-experience">Experience</h2>
        <ol className="mt-6 space-y-8">
          {experience.map((item) => (
            <li
              key={`${item.company}-${item.start}`}
              className="timeline-item grid grid-cols-1 gap-x-6 gap-y-1 pl-6 sm:grid-cols-[minmax(0,1fr)_minmax(120px,max-content)]"
            >
              <p className="col-start-1 font-mono text-[11px] uppercase tracking-[0.12em] text-site-accent">
                {item.companyUrl ? (
                  <a
                    href={item.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="prose-link tap-target"
                  >
                    {item.company}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  item.company
                )}
              </p>
              <p className="col-start-1 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.06em] text-site-muted tabular sm:col-start-2 sm:row-start-1 sm:text-right sm:text-[13px] sm:tracking-normal">
                {item.start} to {item.end}
                <span className="block">{item.location}</span>
              </p>
              <h3 className="col-start-1 mt-1 font-mono text-lg font-semibold leading-snug">
                {item.role}
              </h3>
              <p className="col-start-1 mt-2 max-w-[62ch] text-[15px]">{item.scope}</p>
              <p className="col-start-1 mt-1 max-w-[62ch] text-[15px] text-site-muted">
                {item.outcome}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="cv-education">
        <h2 id="cv-education">Education</h2>
        <div className="mt-4">
          <h3 className="font-mono text-lg font-semibold leading-snug">
            {cv.education.degree}
          </h3>
          <p className="mt-1 text-[15px] text-site-muted">
            {cv.education.school}, {cv.education.year}
          </p>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="cv-skills">
        <h2 id="cv-skills">Skills</h2>
        <dl className="mt-4 space-y-4">
          {cv.skillGroups.map((group) => (
            <div
              key={group.label}
              className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-[minmax(130px,max-content)_minmax(0,1fr)]"
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-site-accent">
                {group.label}
              </dt>
              <dd className="text-[15px]">
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12" aria-labelledby="cv-projects">
        <h2 id="cv-projects">Selected projects</h2>
        <ul className="mt-4 divide-y divide-site-border border-t border-site-border">
          {projects.map((project) => (
            <li key={project.title} className="py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-mono text-base font-semibold">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link tap-target"
                    >
                      {project.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : project.sourceUrl ? (
                    <a
                      href={project.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link tap-target"
                    >
                      {project.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    project.title
                  )}
                </h3>
                <span className="font-mono text-[13px] text-site-muted tabular">{project.year}</span>
              </div>
              <p className="mt-1 max-w-[62ch] text-[15px]">{project.description}</p>
              <p className="mt-1 font-mono text-[12px] text-site-muted">
                {project.stack.join(", ")}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-site-border pt-6 text-[15px]">
        <a href={`${basePath()}/about/`} className="prose-link tap-target">
          More about how I work
        </a>
        <a href={assetPath(profile.cvPath)} type="application/pdf" className="prose-link tap-target">
          Download PDF
        </a>
      </div>
    </div>
  );
}

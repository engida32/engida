import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ExperienceList } from "@/components/site/ExperienceList";
import { JsonLd } from "@/components/site/JsonLd";
import { ProfileRail } from "@/components/site/ProfileRail";
import { Reveal } from "@/components/site/Reveal";
import { SectionLabel } from "@/components/site/SectionLabel";
import { WorkList } from "@/components/site/WorkList";
import { Button } from "@/components/ui/button";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { workItems } from "@/content/work";
import { assetPath } from "@/lib/asset-path";
import { homeJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { basePath } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: profile.seoTitle,
  description: profile.seoDescription,
  path: "/",
  type: "profile",
  absoluteTitle: true,
});

const portraitSrcSet = [
  `${assetPath("/images/engida-lishan-profile-480.webp")} 480w`,
  `${assetPath("/images/engida-lishan-profile-720.webp")} 720w`,
  `${assetPath("/images/engida-lishan-profile-960.webp")} 960w`,
  `${assetPath(profile.images.portrait)} 1200w`,
].join(", ");

export default function HomePage() {
  return (
    <div className="shell">
      <JsonLd data={homeJsonLd()} />
      <div className="site-layout">
        <div className="site-layout-hero">
          <section className="section hero-section">
            <div className="hero-grid" data-hero-grid>
              <div className="hero-copy">
                <h1>
                  <span className="hero-eyebrow">{profile.name}</span>
                  <span className="sr-only">. </span>
                  <span className="hero-headline">{profile.headline}</span>
                </h1>
                <p className="hero-supporting">{profile.supporting}</p>
                <div className="hero-actions">
                  <Button
                    asChild
                    size="lg"
                    className="hero-cta hero-cta-primary w-full font-mono text-xs uppercase tracking-[0.08em] sm:w-auto"
                  >
                    <a href="#work">
                      View selected work
                      <ArrowRight
                        aria-hidden="true"
                        data-icon="inline-end"
                        className="hero-cta-arrow"
                      />
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="secondary"
                    size="lg"
                    className="hero-cta hero-cta-secondary w-full font-mono text-xs uppercase tracking-[0.08em] sm:w-auto"
                  >
                    <a href={`mailto:${profile.email}`}>Email me</a>
                  </Button>
                </div>
              </div>
              <figure className="hero-portrait" data-hero-portrait>
                <picture>
                  <source
                    type="image/webp"
                    srcSet={portraitSrcSet}
                    sizes="(min-width: 720px) 240px, 180px"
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
              </figure>
            </div>
          </section>
        </div>

        <div className="site-layout-main">
          <Reveal delay={40}>
            <section id="work" aria-labelledby="work-label" className="section work-section">
              <SectionLabel id="work-label">Selected work</SectionLabel>
              <WorkList items={workItems} />
            </section>
          </Reveal>

          <Reveal delay={80}>
            <section id="experience" aria-labelledby="experience-label" className="section">
              <SectionLabel id="experience-label">Experience</SectionLabel>
              <ExperienceList items={experience} />
            </section>
          </Reveal>

          <Reveal delay={120}>
            <section id="about" aria-labelledby="about-label" className="section">
              <SectionLabel id="about-label">About</SectionLabel>
              <p className="prose-measure text-[15px]">{profile.about}</p>
              <a
                href={`${basePath()}/about/`}
                className="prose-link tap-target mt-3 font-mono text-xs uppercase tracking-[0.08em]"
              >
                More about how I work
              </a>
            </section>
          </Reveal>
        </div>

        <div className="site-layout-rail">
          <ProfileRail />
        </div>
      </div>
    </div>
  );
}

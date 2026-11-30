import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { getSiteContent } from "@/lib/content/repository";
import { Icon } from "@/components/ui/icon";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return pageMetadata({ title: "About", description: content.pages.about.introduction, path: "/about" });
}

export default async function AboutPage() {
  const content = await getSiteContent();

  const milestones = [
    {
      step: "01",
      stage: "Where it started",
      title: "Navodaya",
      description: "Jawahar Navodaya Vidyalaya alumnus, where I grew up. I took part in Vidyarthi Vigyan Manthan (VVM) and reached the state level.",
      icon: "book" as const,
    },
    {
      step: "02",
      stage: "Learning by building",
      title: "Sitare University",
      description: "B.Tech in Computer Science (class of 2028). Member of the AI Club and Rhetoric Club.",
      icon: "graduation" as const,
    },
    {
      step: "03",
      stage: "Right now",
      title: "Building what’s next",
      description: "Currently building Thravia (thravia.in) to make hospital visits easier for families, publishing developer tools like brg-cli on npm and shipping products for real people.",
      icon: "code" as const,
    },
  ];

  const recognitions = [
    {
      title: "Reliance Foundation Scholar",
      description: "Recipient of the Reliance Foundation undergraduate scholarship supporting students in technology.",
      icon: "sparkles" as const,
      logo: "/images/logos/reliance-foundation.svg",
      href: "https://www.scholarships.reliancefoundation.org/",
      linkLabel: "Reliance Foundation Scholarships",
    },
    {
      title: "Sitare Foundation Scholar",
      description: "Four-year full scholarship recipient for Computer Science excellence at Sitare University.",
      icon: "graduation" as const,
      logo: "/images/logos/sitare-foundation.webp",
      href: "https://sitare.org/",
      linkLabel: "Sitare Foundation",
    },
  ];

  return (
    <main id="main-content" className="inner-page about-page">
      {/* 1. Hero Section */}
      <section className="site-container about-hero-section">
        <div className="about-hero-grid">
          <div className="about-intro">
            <h1 id="about-heading">{content.pages.about.title}</h1>
            <p className="about-lead">{content.pages.about.introduction}</p>
            <p className="about-body">{content.pages.about.continuation}</p>
            <div className="inner-actions">
              <Link href="/work" className="button">
                See my work
                <Icon name="arrow-right" size={17} />
              </Link>
              <Link href="/contact" className="button button-secondary">
                Say hello
              </Link>
            </div>
          </div>

          <div className="about-profile-card">
            <div className="about-card-avatar">
              {content.profile.photoUrl ? (
                <Image
                  src={content.profile.photoUrl}
                  alt={`Portrait of ${content.profile.name}`}
                  fill
                  sizes="(max-width: 760px) 140px, 180px"
                  unoptimized
                />
              ) : (
                <div className="about-avatar-monogram">
                  <span>{content.profile.initials.toUpperCase()}</span>
                </div>
              )}
            </div>
            <div className="about-card-info">
              <h3>{content.profile.name}</h3>
              <p className="about-card-role">Product Builder &amp; CS Student</p>
              <div className="about-card-meta">
                <span><Icon name="globe" size={14} /> Lucknow, India</span>
                <span><Icon name="graduation" size={14} /> <a href="https://sitare.org/" target="_blank" rel="noopener noreferrer">Sitare University &apos;28</a></span>
                <span><a href="https://www.scholarships.reliancefoundation.org/" target="_blank" rel="noopener noreferrer">Reliance Scholar</a></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Journey Banner */}
      <section className="site-container about-banner-section" aria-label="Panoramic artwork illustrating Shivam’s journey">
        <div className="journey-banner">
          <Image
            src="/images/about-journey.png"
            alt="A playful landscape illustrating a journey from home to new ideas"
            width={3584}
            height={1184}
            sizes="(max-width: 760px) 94vw, 1100px"
            priority
          />
        </div>
      </section>

      {/* 3. Timeline / Milestones */}
      <section className="site-container inner-section about-timeline-section">
        <div className="inner-section-heading">
          <h2>{content.pages.about.timelineHeading}</h2>
        </div>
        <div className="about-milestones">
          {milestones.map((item, index) => (
            <article key={item.title} className="milestone-card">
              <div className="milestone-badge-col">
                <div className={`milestone-icon milestone-icon-${index}`}>
                  <Icon name={item.icon} size={22} />
                </div>
                <span className="milestone-step">{item.step}</span>
              </div>
              <div className="milestone-main">
                <div className="milestone-header">
                  <span className="milestone-stage">{item.stage}</span>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Capabilities ("What I do") */}
      <section className="site-container inner-section about-capabilities-section">
        <div className="inner-section-heading">
          <h2>{content.pages.about.capabilitiesHeading}</h2>
        </div>
        <div className="about-capabilities-grid">
          {content.pages.about.capabilities.map((capability, index) => (
            <article key={capability.title} className={`capability-card capability-card-${index}`}>
              <div className="capability-icon">
                <Icon name={capability.icon} size={22} />
              </div>
              <h3>{capability.title}</h3>
              <p>{capability.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Recognition & Scholarships */}
      <section className="site-container inner-section about-recognition-section">
        <div className="inner-section-heading">
          <h2>People Who Backed the Journey</h2>
        </div>
        <div className="recognition-grid">
          {recognitions.map((item) => (
            <article key={item.title} className="recognition-card">
              <a className="recognition-logo logo-chip" href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.linkLabel}>
                <img src={item.logo} alt={item.linkLabel} height="40" loading="lazy" />
              </a>
              <h3><a href={item.href} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
              <p>{item.description}</p>
              <a className="recognition-link" href={item.href} target="_blank" rel="noopener noreferrer">{item.linkLabel}</a>
            </article>
          ))}
        </div>
      </section>

      <section className="site-container inner-section about-cta-section">
        <div className="about-cta-card">
          <div className="about-cta-copy">
            <h2>Got a Project or an Idea? Say Hello</h2>
          </div>
          <div className="about-cta-actions">
            <Link href="/contact" className="button button-on-blue">Contact me</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

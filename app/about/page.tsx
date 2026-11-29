import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSiteContent } from "@/lib/content/repository";
import { Icon } from "@/components/ui/icon";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return {
    title: "About",
    description: content.pages.about.introduction,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const content = await getSiteContent();

  const milestones = [
    {
      step: "01",
      stage: "Where it started",
      title: "Navodaya",
      description: "Jawahar Navodaya Vidyalaya alumnus. Served as class captain from class 7 to 11 and school captain in class 11. That was where I learned to take responsibility and show up for people.",
      icon: "book" as const,
    },
    {
      step: "02",
      stage: "Learning by building",
      title: "Sitare University",
      description: "B.Tech in Computer Science (class of 2028). Member of the AI Club and Rhetoric Club. Elected Class Representative of my batch in second year.",
      icon: "graduation" as const,
    },
    {
      step: "03",
      stage: "Right now",
      title: "Building what’s next",
      description: "Currently building Thravia (thravia.app) to make hospital visits easier for families, publishing developer tools like brg-cli on npm, and collaborating with clients.",
      icon: "code" as const,
    },
  ];

  const recognitions = [
    {
      title: "Reliance Foundation Scholar",
      description: "Recipient of the Reliance Foundation undergraduate scholarship supporting students in technology.",
      icon: "sparkles" as const,
    },
    {
      title: "Sitare Foundation Scholar",
      description: "Four-year full scholarship recipient for Computer Science excellence at Sitare University.",
      icon: "graduation" as const,
    },
    {
      title: "Student Leadership",
      description: "School captain, five-year class captain at JNV, and second-year batch Class Representative at Sitare University.",
      icon: "heart" as const,
    },
  ];

  return (
    <main id="main-content" className="inner-page about-page">
      {/* 1. Hero Section */}
      <section className="site-container about-hero-section">
        <div className="about-hero-grid">
          <div className="about-intro">
            <span className="page-kicker">About {content.profile.shortName}</span>
            <h1 id="about-heading">{content.pages.about.title}</h1>
            <p className="about-lead">{content.pages.about.introduction}</p>
            <p className="about-body">{content.pages.about.continuation}</p>
            <div className="inner-actions">
              <Link href="/work" className="button">
                See my work
                <Icon name="arrow-right" size={17} />
              </Link>
              <Link href="/hire-me" className="button button-secondary">
                Collaborate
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
                <span><Icon name="graduation" size={14} /> Sitare University &apos;28</span>
                <span><Icon name="sparkles" size={14} /> Reliance Scholar</span>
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
          <span>How I got here</span>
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
          <span>What I do</span>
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
          <span>Scholarships &amp; Leadership</span>
          <h2>Responsibility, given and earned.</h2>
        </div>
        <div className="recognition-grid">
          {recognitions.map((item) => (
            <article key={item.title} className="recognition-card">
              <div className="recognition-icon">
                <Icon name={item.icon} size={22} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Friendly closing collaboration CTA */}
      <section className="site-container inner-section about-cta-section">
        <div className="about-cta-card">
          <div className="about-cta-copy">
            <span className="page-kicker">Collaborate</span>
            <h2>Have something in mind? Let&apos;s build together.</h2>
            <p>I like collaborating on clear, useful software — whether it&apos;s a new product idea, a mobile app, or developer tools.</p>
          </div>
          <div className="about-cta-actions">
            <Link href="/hire-me" className="button button-on-blue">
              Let&apos;s collaborate
              <Icon name="arrow-up-right" size={17} />
            </Link>
            <Link href="/work" className="button button-secondary">
              See my work
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

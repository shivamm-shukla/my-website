import Link from "next/link";
import Image from "next/image";
import type { SiteContent } from "@/lib/content/types";
import { Icon } from "@/components/ui/icon";
import { BrandIcon } from "@/components/ui/brand-icon";
import { SocialLinks } from "@/components/ui/social-links";
import { EditorialArt, Sculpture } from "./editorial-art";
import { HeroScene } from "./hero-scene";
import { ProjectArt } from "./project-art";
import { heading } from "@/lib/headline";

export function HeroSection({ content }: { content: SiteContent }) {
  const { hero } = content.home;
  const availableSocials = content.socials.filter((social) => social.url);
  return <section className="hero-section site-container" aria-labelledby="hero-heading">
    <div className="hero-copy">
      <h1 id="hero-heading"><span>{heading(hero.title)}</span><span className="hero-emphasis">{heading(hero.emphasis)}</span></h1>
      <p className="hero-description">{hero.description}</p>
      <div className="hero-actions"><a href="#work" className="button">See my work <Icon name="arrow-right" size={17} /></a><Link href="/blog" className="button button-secondary">Read my writing</Link></div>
      {availableSocials.length > 0 && <SocialLinks links={availableSocials} />}
    </div>
    <HeroScene />
  </section>;
}

function SectionHeader({ title, description, href, linkText }: { title: string; description: string; href?: string; linkText?: string }) {
  return <div className="section-heading"><div><h2>{heading(title)}</h2><p>{description}</p></div>{href && <Link href={href} className="section-link">{linkText}<Icon name="arrow-up-right" size={18} /></Link>}</div>;
}

/** The home page shows only the strongest few projects. Everything else lives on /work. */
const HOME_PROJECT_COUNT = 3;

export function WorkSection({ content }: { content: SiteContent }) {
  return <section className="work-section section-space site-container" id="work" aria-label="Selected work">
    <SectionHeader {...content.home.work} href="/work" linkText="All projects" />
    <div className="project-grid">{content.projects.slice(0, HOME_PROJECT_COUNT).map((project) => <article key={project.id} className={`project-card project-${project.treatment}${project.coverUrl ? " project-card-has-cover" : ""}`}>
      <div className="project-link project-card-main">
        <div className="project-copy"><div className="project-topline"><span className="project-category">{project.category}</span><span className="project-open"><Icon name="arrow-up-right" size={18} /></span></div><h3><Link href={`/work/${project.slug}`}>{project.title}</Link></h3><p className="project-tagline">{heading(project.headline)}</p><p className="project-description">{project.summary}</p></div>
        {project.coverUrl ? <div className="project-cover-frame"><Image className="project-art-cover" src={project.coverUrl} alt={`${project.title} preview`} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized/></div> : <ProjectArt treatment={project.treatment} />}
      </div>
      <div className="project-card-footer">
        <span className="project-status"><span className={project.id === "thravia" ? "status-dot" : "status-symbol"}>{project.id === "brg-cli" ? <Icon name="code" size={14} /> : project.id === "jeetlo" ? <Icon name="book" size={13} /> : null}</span>{project.status}</span>
        <div className="project-card-actions"><Link href={`/work/${project.slug}`}>Case study<Icon name="arrow-right" size={15} /></Link>{project.externalUrl && <a href={project.externalUrl} target="_blank" rel="noopener noreferrer">Live site<Icon name="arrow-up-right" size={15} /></a>}</div>
      </div>
    </article>)}</div>
  </section>;
}

export function FocusSection({ content }: { content: SiteContent }) {
  const currentProject = content.projects.find((project) => project.title === content.home.focus.title);
  return <section className="focus-strip site-container" aria-label="Currently building"><span className="focus-icon"><Icon name="heart" size={23} /></span><div className="focus-copy"><span>{content.home.focus.label}</span><p><strong>{content.home.focus.title}.</strong> {content.home.focus.description}</p></div>{currentProject?.externalUrl && <a href={currentProject.externalUrl} target="_blank" rel="noopener noreferrer" className="focus-link">Take a look <Icon name="arrow-up-right" size={17} /></a>}</section>;
}

export function JourneySection({ content }: { content: SiteContent }) {
  return <section className="journey-section section-space site-container" id="journey" aria-label="Journey">
    <SectionHeader {...content.home.journey} description="" href="/about" linkText="More about me" />
    <div className="journey-grid">{content.timeline.filter((entry) => entry.subtitle !== "Right now").map((entry, index) => <article className="journey-item" key={entry.title}><div className={`journey-icon journey-icon-${index}`}><Icon name={entry.icon} size={26} /></div><div className="journey-body"><span className="journey-subtitle">{entry.subtitle}</span><h3>{entry.title}</h3><p>{entry.description}</p>{entry.title.includes("Sitare") && <div className="journey-logos"><a href="https://sitare.org/" target="_blank" rel="noopener noreferrer" className="journey-logo-link"><span className="logo-chip"><img src="/images/logos/sitare-foundation.webp" alt="" width="64" height="30" loading="lazy" /></span><span>Sitare Foundation scholarship recipient</span></a><a href="https://www.scholarships.reliancefoundation.org/" target="_blank" rel="noopener noreferrer" className="journey-logo-link"><span className="logo-chip"><img src="/images/logos/reliance-foundation.svg" alt="" width="64" height="24" loading="lazy" /></span><span>Reliance Foundation Scholar</span></a></div>}</div></article>)}</div>
  </section>;
}

export function PostsSection({ content }: { content: SiteContent }) {
  if (!content.posts.length) return null;
  return <section className="posts-section section-space" id="posts"><div className="site-container">
    <SectionHeader {...content.home.posts} href="/posts" linkText="All posts" />
    <div className="posts-grid">{content.posts.slice(0, 3).map((post) => <article className="post-card" key={post.id}><div className="post-author"><BrandIcon platform={post.platform} size={20} /><strong>{post.platform === "linkedin" ? "LinkedIn" : "X"}</strong></div><p className="post-caption">{post.caption || "A post from Shivam."}</p><div className="post-bottom">{post.url ? <a className="social-post-open" href={post.url} target="_blank" rel="noopener noreferrer">Open on {post.platform === "linkedin" ? "LinkedIn" : "X"}<Icon name="arrow-up-right" size={16} /></a> : <span />}{post.isDemo && <span className="sample-label">Sample post</span>}</div></article>)}</div>
    {content.posts.some((post) => post.isDemo) && <p className="sample-explanation">A preview of the feed. These sample posts will be replaced with my own.</p>}
  </div></section>;
}

export function WritingSection({ content }: { content: SiteContent }) {
  if (!content.articles.length) return null;
  return <section className="writing-section section-space site-container" id="writing" aria-label="Blog">
    <SectionHeader {...content.home.writing} href="/blog" linkText="Visit the blog" />
    <div className="writing-grid">{content.articles.map((article) => <article className="writing-card" key={article.slug}>
      <Link href={"/blog/" + article.slug} className="writing-link">
        {article.coverUrl ? <div className="editorial-art"><Image className="editorial-image" src={article.coverUrl} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized/></div> : <EditorialArt treatment={article.treatment || "blue"} />}
        <div className="writing-body">
          <div className="writing-meta"><span>{article.tags?.[0] || article.tag || "Journal"}</span><span>{article.readingTime} min read</span></div>
          <h3>{article.title}</h3>
          <div className="writing-bottom">{article.isDemo && <span className="sample-label">Sample article</span>}<span className="writing-open" aria-hidden="true"><Icon name="arrow-up-right" size={20} /></span></div>
        </div>
      </Link>
    </article>)}</div>
  </section>;
}

export function HireSection({ content }: { content: SiteContent }) {
  return <section className="hire-section site-container" id="hire" aria-label="Work with Shivam"><div className="hire-banner"><div className="hire-copy"><span className="hire-availability"><span />Good ideas are always welcome.</span><h2>{content.home.hire.title}</h2><p>{content.home.hire.description}</p><Link className="button button-on-blue" href="/contact">{content.home.hire.action}<Icon name="arrow-up-right" size={18} /></Link></div><div className="hire-art" aria-hidden="true"><Sculpture /></div></div></section>;
}

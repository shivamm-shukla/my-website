import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSiteContent, isPreview, siteUrl } from "@/lib/content/repository";
import { Icon } from "@/components/ui/icon";
import { VideoPlayer } from "@/components/ui/video-player";
import { parseVideoUrl } from "@/lib/video";
import { pageMetadata } from "@/lib/seo";
import { ProjectArt } from "@/components/sections/project-art";
import { heading } from "@/lib/headline";

export async function generateStaticParams() { return (await getSiteContent()).projects.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getSiteContent()).projects.find((item) => item.slug === slug);
  if (!project) return {};
  return pageMetadata({ title: project.title, description: project.summary || project.headline, path: `/work/${slug}`, image: project.bannerUrl || project.coverUrl });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getSiteContent();
  const projects = content.projects;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const moreProjects = projects.filter((item) => item.slug !== slug);
  const cover = project.bannerUrl || project.coverUrl;
  const video = parseVideoUrl(project.videoUrl);
  const links = [
    ...(project.externalUrl ? [{ label: project.externalLabel || "Live site", url: project.externalUrl }] : []),
    ...(project.sourceUrl ? [{ label: "Source code", url: project.sourceUrl }] : []),
    ...(project.tutorialUrl ? [{ label: "Tutorial", url: project.tutorialUrl }] : []),
    ...project.extraLinks,
  ];
  const featureContent = project.features.map((item) => { const [title, ...body] = item.split("::"); return { title: title.trim(), body: body.join("::").trim() }; });
  const processContent = project.processSteps.map((item) => { const [title, ...body] = item.split("::"); return { title: title.trim(), body: body.join("::").trim() }; });
  const projectUrl = `${siteUrl}/work/${project.slug}`;
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CreativeWork", name: project.title, description: project.summary, url: projectUrl, image: project.bannerUrl || project.coverUrl, author: { "@type": "Person", name: content.profile.name, url: siteUrl }, ...(project.externalUrl ? { sameAs: [project.externalUrl] } : {}) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Work", item: `${siteUrl}/work` }, { "@type": "ListItem", position: 2, name: project.title, item: projectUrl }] },
  ];
  return <main id="main-content" className={`inner-page case-page case-${project.treatment}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <article className="project-story site-container">
      <Link href="/work" className="back-link"><Icon name="arrow-left" size={16}/>Work</Link>
      <header className="project-story-header"><span className="project-category">{project.status || project.category}</span><h1>{project.title}</h1><p>{heading(project.headline)}</p><div className="case-actions">{links.slice(0, 2).map((link) => <a key={link.url} className="button button-secondary" href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<Icon name="arrow-up-right" size={16}/></a>)}</div></header>
      <div className="case-cover">{cover ? <Image src={cover} alt={`${project.title} project cover`} fill priority sizes="(max-width: 760px) 94vw, 820px" unoptimized/> : <ProjectArt treatment={project.treatment}/>}</div>
      {video && <section className="project-detail-section project-video" aria-label="Demo video"><h2>Demo</h2><VideoPlayer video={video} title={project.title} /></section>}
      <section className="case-facts" aria-label="Project facts"><div><strong>{project.category}</strong><span>Type</span></div><div><strong>{project.status || ""}</strong><span>Status</span></div>{project.tech.length > 0 && <div><strong>{project.tech.join(", ")}</strong><span>Built with</span></div>}</section>
      <div className="project-copy-body"><section><h2>Overview</h2><p>{project.summary}</p>{project.built && <p>{project.built}</p>}</section>{project.problem && <section><h2>The Problem</h2>{isPreview && <small className="draft-copy-note">Draft wording · needs owner review</small>}<p>{project.problem}</p></section>}</div>
      {featureContent.length > 0 && <section className="project-detail-section"><h2>{project.featuresHeading || "What it does"}</h2><div className="project-feature-grid">{featureContent.map((feature, index) => <article key={`${index}-${feature.title}`}><h3>{feature.title}</h3>{feature.body && <p>{feature.body}</p>}</article>)}</div></section>}
      {processContent.length > 0 && <section className="project-detail-section"><h2>How to Use It</h2><ol className="project-step-list">{processContent.map((step, index) => <li key={`${index}-${step.title}`}><b>{index + 1}</b><div><h3>{step.title}</h3>{step.body && <p>{step.body}</p>}</div></li>)}</ol></section>}
      {project.gallery.length > 0 && <section className="project-detail-section"><h2>Screenshots</h2><div className="project-gallery">{project.gallery.map((shot) => <figure key={shot.url}><img src={shot.url} alt={shot.alt || `${project.title} screenshot`} loading="lazy" />{shot.alt && <figcaption>{shot.alt}</figcaption>}</figure>)}</div></section>}
      {project.outcome && <section className="project-detail-section"><h2>Where It Stands</h2><p>{project.outcome}</p></section>}
      {links.length > 0 && <section className="project-detail-section"><h2>Links</h2><div className="project-link-list">{links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<Icon name="arrow-up-right" size={16}/></a>)}</div></section>}
    </article>
    {moreProjects.length > 0 && <section className="site-container more-projects"><h2>More Projects</h2><div>{moreProjects.map((item) => <Link key={item.slug} href={`/work/${item.slug}`}><span>{item.category}</span><strong>{item.title}</strong><p>{item.summary}</p><Icon name="arrow-up-right" size={18}/></Link>)}</div></section>}
  </main>;
}

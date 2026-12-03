import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBlog, getPublishedBlogs, getSiteContent, siteUrl } from "@/lib/content/repository";
import { renderMarkdown } from "@/lib/markdown";
import { ogImage, pageMetadata } from "@/lib/seo";
import { EditorialArt } from "@/components/sections/editorial-art";
import { ArticleBody, ArticleProgress, ArticleToolbar } from "@/components/sections/blog-interactions";
import { Icon } from "@/components/ui/icon";
import { WriterCard } from "@/components/sections/editorial-promotions";

// Scheduled articles become reachable at their own URL without a redeploy.
export const revalidate = 60;

export async function generateStaticParams() { return (await getPublishedBlogs()).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const article = await getPublishedBlog((await params).slug);
  if (!article) return {};
  return pageMetadata({ title: article.title, description: article.excerpt || article.title, path: `/blog/${article.slug}`, image: article.coverUrl, type: "article", publishedTime: article.publishedAt || undefined, modifiedTime: article.updatedAt || undefined, tags: article.tags });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [article, articles, content] = await Promise.all([getPublishedBlog(slug), getPublishedBlogs(), getSiteContent()]);
  if (!article) notFound();
  const { html, headings } = renderMarkdown(article.contentMd || "");
  const date = article.publishedAt ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(article.publishedAt)) : article.isDemo ? "Sample article" : "";
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.excerpt, image: [article.coverUrl || `${siteUrl}${ogImage(article.title)}`], datePublished: article.publishedAt || undefined, dateModified: article.updatedAt || article.publishedAt || undefined, keywords: article.tags?.join(", "), author: { "@type": "Person", name: content.profile.name, url: siteUrl }, publisher: { "@type": "Person", name: content.profile.name }, mainEntityOfPage: `${siteUrl}/blog/${article.slug}` },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Blog", item: `${siteUrl}/blog` }, { "@type": "ListItem", position: 2, name: article.title, item: `${siteUrl}/blog/${article.slug}` }] },
  ];
  const related = articles.filter((item) => item.slug !== slug).slice(0, 2);
  const articleUrl = `${siteUrl}/blog/${article.slug}`;
  return <main id="main-content" className="inner-page article-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}/>
    <ArticleProgress/>
    <header className="article-header site-container">
      <Link href="/blog" className="back-link"><Icon name="arrow-left" size={16}/>Back to blog</Link>
      <div className="article-header-copy"><div className="blog-card-meta"><span>{article.tags?.[0] || article.tag || "Journal"}</span><span>{article.readingTime} min read</span></div><h1>{article.title}</h1>{article.excerpt && <p>{article.excerpt}</p>}<span className="article-date">{date}{date && " · "}By {content.profile.name}</span>{article.isDemo && <span className="sample-label">Sample article for design review</span>}</div>
      <div className="article-cover">{article.coverUrl ? <Image src={article.coverUrl} alt={article.title} fill priority unoptimized sizes="(max-width: 760px) 94vw, 1100px"/> : <EditorialArt treatment={article.treatment || "blue"}/>}</div>
    </header>
    <div className="site-container"><ArticleToolbar content={article.contentMd || ""}/></div>
    <div className="article-layout site-container">
      {headings.length >= 3 && <aside className="article-toc"><details open><summary>On this page</summary>{headings.map((heading) => <a key={heading.id} href={`#${heading.id}`} className={heading.level === 3 ? "toc-sub" : ""}>{heading.text}</a>)}</details></aside>}
      <ArticleBody html={html} url={articleUrl} title={article.title}/>
      <aside className="article-share"><strong>Share this article</strong><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(article.title)}`} target="_blank" rel="noopener noreferrer">X</a><a href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${articleUrl}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></aside>
    </div>
    {article.links && article.links.length > 0 && <section className="site-container article-resource-links"><h2>Links From This Post</h2><div>{article.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<Icon name="arrow-up-right" size={16}/></a>)}</div></section>}
    <section className="site-container article-editorial-extras"><WriterCard name={content.profile.name} description={content.profile.description} initials={content.profile.initials}/></section>
    {related.length > 0 && <section className="site-container read-next"><div><h2>Read Next</h2></div><div>{related.map((item) => <Link key={item.slug} href={`/blog/${item.slug}`}><span>{item.tags?.[0] || "Notes"} · {item.readingTime} min read</span><strong>{item.title}</strong><Icon name="arrow-up-right" size={19}/></Link>)}</div></section>}
  </main>;
}

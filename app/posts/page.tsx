import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Script from "next/script";
import { getPublishedPosts, getSiteContent } from "@/lib/content/repository";
import { sanitizePostEmbed } from "@/lib/markdown";
import { PostsWall } from "@/components/sections/posts-wall";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Posts", description: "Posts by Shivam Shukla on LinkedIn and X, collected in one place.", path: "/posts" });
}

export default async function PostsPage() {
  const [posts, siteContent] = await Promise.all([getPublishedPosts(), getSiteContent()]);
  const hasTwitterEmbed = posts.some((post) => post.platform === "twitter" && post.url && !post.isDemo);
  return <main id="main-content" className="inner-page posts-page">
    {hasTwitterEmbed && <Script src="https://platform.twitter.com/widgets.js" strategy="lazyOnload" />}
    <section className="inner-hero site-container compact-inner-hero posts-hero"><span className="page-kicker">Posts</span><h1>{siteContent.home.posts.title}</h1><p>{siteContent.home.posts.description}</p></section>
    <section className="site-container posts-section">
      {posts.length ? <PostsWall posts={posts.map((post) => ({ id: post.id, platform: post.platform, url: post.url, embedHtml: post.embedHtml ? sanitizePostEmbed(post.embedHtml) : undefined, caption: post.caption, pinned: post.pinned, createdAt: post.createdAt, isDemo: !!post.isDemo }))} />
        : <div className="public-empty"><h2>Nothing here yet.</h2><p>Posts I share on LinkedIn and X will show up here.</p></div>}
    </section>
  </main>;
}

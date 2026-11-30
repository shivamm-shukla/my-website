"use client";

import { useState } from "react";
import { BrandIcon } from "@/components/ui/brand-icon";
import { Icon } from "@/components/ui/icon";

export type WallPost = { id: string; platform: "linkedin" | "twitter"; url?: string; embedHtml?: string; caption?: string; pinned?: boolean; createdAt?: string; isDemo?: boolean };

const platformName = { linkedin: "LinkedIn", twitter: "X" } as const;
const filters = [{ id: "all", label: "All" }, { id: "linkedin", label: "LinkedIn" }, { id: "twitter", label: "X" }] as const;

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function PostCard({ post }: { post: WallPost }) {
  const date = formatDate(post.createdAt);
  const label = platformName[post.platform];
  return <article className={`social-post${post.pinned ? " social-post-pinned" : ""}`} data-platform={post.platform}>
    <div className="social-post-head">
      <span className="social-post-platform"><BrandIcon platform={post.platform} size={18} />{label}</span>
      <span className="social-post-meta">{post.pinned && <small>Pinned</small>}{date && <time dateTime={post.createdAt}>{date}</time>}</span>
    </div>
    {post.embedHtml ? <div className="social-embed" dangerouslySetInnerHTML={{ __html: post.embedHtml }} />
      : post.platform === "twitter" && post.url && !post.isDemo ? <blockquote className="twitter-tweet"><a href={post.url}>{post.caption || "View post on X"}</a></blockquote>
      : <p className="social-post-copy">{post.caption || "A post from Shivam."}</p>}
    {post.url && <a href={post.url} target="_blank" rel="noopener noreferrer" className="social-post-open">Open on {label}<Icon name="arrow-up-right" size={16} /></a>}
    {post.isDemo && <span className="sample-label">Sample post</span>}
  </article>;
}

/** `posts` arrive with embed HTML already sanitised on the server. */
export function PostsWall({ posts }: { posts: WallPost[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const available = filters.filter((item) => item.id === "all" || posts.some((post) => post.platform === item.id));
  return <>
    {available.length > 2 && <div className="filter-chips" role="group" aria-label="Filter posts by platform">{available.map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}</div>}
    <div className="posts-wall" aria-label="Posts from LinkedIn and X">
      {posts.map((post) => <div key={post.id} className="posts-wall-item" hidden={filter !== "all" && post.platform !== filter}><PostCard post={post} /></div>)}
    </div>
  </>;
}

import { MarkdownEditor } from "./markdown-editor";
import { deleteRecord, saveBlog, savePost, saveProject, saveSettings } from "@/app/admin/actions";
import { logoutOwner } from "@/app/admin/login/actions";
import { Icon } from "@/components/ui/icon";
import type { SiteContent } from "@/lib/content/types";
import { SocialLinksEditor } from "./site-settings-editors";
import { ConfirmSubmitButton } from "./confirm-submit-button";
import { AdminActionForm } from "./admin-action-form";
import { IMAGE_LIMIT_HELP } from "@/lib/upload-limits";
import { formatIstDateTime, toIstDateTimeInput } from "@/lib/india-time";

type Row = Record<string, unknown>;
export type AdminTab = "overview" | "posts" | "blog" | "projects" | "inbox" | "settings";
export const adminTabs: { id: AdminTab; label: string }[] = [
  { id: "overview", label: "Overview" }, { id: "blog", label: "Blog" }, { id: "posts", label: "Posts" },
  { id: "projects", label: "Projects" }, { id: "inbox", label: "Inbox" }, { id: "settings", label: "Settings" },
];
const text = (row: Row, key: string) => String(row[key] || "");

function blogStatus(row: Row) {
  if (!row.published) return <span className="admin-status admin-status-draft" title="Not visible on the public site yet">Draft</span>;
  const publishedAt = text(row, "published_at");
  if (publishedAt && new Date(publishedAt).getTime() > Date.now()) return <span className="admin-status admin-status-scheduled" title={`Scheduled for ${formatIstDateTime(publishedAt)} IST`}>Scheduled</span>;
  return null;
}

function DeleteButton({ table, id }: { table: string; id: string }) { return <form action={deleteRecord}><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><ConfirmSubmitButton className="admin-delete" prompt="Delete this item permanently? This cannot be undone.">Delete</ConfirmSubmitButton></form>; }


function Section({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return <section className="admin-section"><div className="admin-section-title"><div><h2>{title}</h2></div><p>{intro}</p></div>{children}</section>;
}

const TAB_ICONS = { overview: "folder", blog: "book", posts: "share", projects: "code", inbox: "message", settings: "command" } as const;

export function AdminStudio({ posts, blogs, projects, messages, email, content, setupWarnings = [], tab = "overview" }: { posts: Row[]; blogs: Row[]; projects: Row[]; messages: Row[]; email: string; content: SiteContent; setupWarnings?: string[]; tab?: AdminTab }) {
  return <main id="main-content" className="admin-page">
    <header className="admin-topbar"><div><span className="brand-mark">ss<span>.</span></span><span>Owner studio</span><span className="admin-topbar-title">{adminTabs.find((item) => item.id === tab)?.label}</span></div><div><a className="admin-topbar-site" href="/" target="_blank" rel="noopener noreferrer">View site</a><span className="admin-email">{email}</span><form action={logoutOwner}><button type="submit">Sign out</button></form></div></header>
    <div className="admin-shell">
      <nav className="admin-sidebar" aria-label="Studio sections">
        {adminTabs.map((item) => <a key={item.id} href={`/admin?tab=${item.id}`} aria-current={tab === item.id ? "page" : undefined}><Icon name={TAB_ICONS[item.id as keyof typeof TAB_ICONS] ?? "file"} size={20} className="admin-tab-icon" /><b>{item.label}</b>{item.id === "inbox" && messages.length > 0 && <span>{messages.length}</span>}</a>)}
        <a className="admin-view-site" href="/" target="_blank" rel="noopener noreferrer"><b>View website</b></a>
      </nav>
      <div className="admin-content">
        {setupWarnings.length > 0 && <aside className="admin-schema-warning" role="alert"><strong>Setup needed</strong><ul>{setupWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></aside>}
        {tab === "overview" && <section className="admin-welcome"><h1>Your publishing desk</h1><p>Write an article, add a post, update a project. Everything saves straight to the live site.</p>
          <div className="admin-stats"><a href="/admin?tab=blog"><strong>{blogs.length}</strong><span>Articles</span></a><a href="/admin?tab=posts"><strong>{posts.length}</strong><span>Posts</span></a><a href="/admin?tab=projects"><strong>{projects.length}</strong><span>Projects</span></a><a href="/admin?tab=inbox"><strong>{messages.length}</strong><span>Messages</span></a></div></section>}
        {tab === "blog" && <Section title="Blog" intro="Write in Markdown. Paste a YouTube, Vimeo or Loom link on its own line to embed a video. Use the Image button to add pictures.">
          <details className="admin-editor" open={!blogs.length}><summary>New article</summary><BlogForm /></details>
          {blogs.map((blog) => <details className="admin-editor" key={text(blog, "id")}><summary><span className="admin-summary-label"><span className="admin-summary-title">{text(blog, "title")}</span>{blogStatus(blog)}</span></summary><BlogForm row={blog} /><DeleteButton table="blogs" id={text(blog, "id")} /></details>)}</Section>}
        {tab === "posts" && <Section title="Posts" intro="Add links to your LinkedIn and X posts. They show on the Posts page with the platform and a link to open them.">
          <details className="admin-editor" open={!posts.length}><summary>Add a post</summary><PostForm /></details>
          {posts.map((post) => <details className="admin-editor" key={text(post, "id")}><summary>{text(post, "caption").slice(0, 55) || text(post, "url")}{!post.published && " (hidden)"}</summary><PostForm row={post} /><DeleteButton table="posts" id={text(post, "id")} /></details>)}</Section>}
        {tab === "projects" && <Section title="Projects" intro="Add the story, links, a banner and a demo video for each project.">
          <details className="admin-editor" open={!projects.length}><summary>New project</summary><ProjectForm /></details>
          {projects.map((project) => <details className="admin-editor" key={text(project, "id")}><summary>{text(project, "title")}{!project.published && " (draft)"}</summary><ProjectForm row={project} /><DeleteButton table="projects" id={text(project, "id")} /></details>)}</Section>}
        {tab === "inbox" && <Section title="Inbox" intro="Messages sent from the contact form.">
          <div className="admin-inbox">{messages.length ? messages.map((message) => <article key={text(message, "id")}><div><strong>{text(message, "name")}</strong><a href={`mailto:${text(message, "email")}`}>{text(message, "email")}</a><time>{new Date(text(message, "created_at")).toLocaleString("en-IN")}</time></div><p>{text(message, "message")}</p><DeleteButton table="messages" id={text(message, "id")} /></article>) : <p className="admin-empty">No messages yet.</p>}</div></Section>}
        {tab === "settings" && <Section title="Settings" intro="Your name, photo, home headline, social links and the robot."><SettingsForm content={content} /></Section>}
      </div>
    </div>
  </main>;
}

function SettingsForm({ content }: { content: SiteContent }) {
  const { profile, home } = content;
  return <AdminActionForm action={saveSettings} className="admin-form site-copy-form">
    <fieldset><legend>Profile</legend><label>Name<input name="profile_name" defaultValue={profile.name} required/></label><label>Short name<input name="profile_short_name" defaultValue={profile.shortName} required/></label><label className="wide">About line<textarea name="profile_description" rows={2} defaultValue={profile.description}/></label><label>Photo URL<input name="profile_photo_url" type="url" defaultValue={profile.photoUrl || ""}/></label><label>Or upload portrait<input name="profile_photo" type="file" accept="image/png,image/jpeg,image/webp,image/avif"/><small className="field-help">{IMAGE_LIMIT_HELP}</small></label></fieldset>
    <fieldset><legend>Home headline</legend><label>Headline<input name="hero_title" defaultValue={home.hero.title}/></label><label>Highlighted words<input name="hero_emphasis" defaultValue={home.hero.emphasis}/></label><label className="wide">Introduction<textarea name="hero_description" rows={3} defaultValue={home.hero.description}/></label></fieldset>
    <fieldset><legend>Social links</legend><p className="wide">Only links with a valid address show on the site. WhatsApp: use https://wa.me/91XXXXXXXXXX</p><SocialLinksEditor initial={content.socials}/></fieldset>
    <fieldset><legend>Site robot</legend><label className="check"><input type="checkbox" name="assistant_enabled" defaultChecked={content.assistantEnabled}/>Show the robot and chat assistant</label></fieldset>
    <button className="button button-small">Save settings</button>
  </AdminActionForm>;
}

function PostForm({ row = {} }: { row?: Row }) {
  return <AdminActionForm action={savePost} className="admin-form"><input type="hidden" name="id" value={text(row, "id")} />
    <label>Platform<select name="platform" defaultValue={text(row, "platform") || "linkedin"}><option value="linkedin">LinkedIn</option><option value="twitter">X / Twitter</option></select></label>
    <label>Post link<input name="url" type="url" defaultValue={text(row, "url")} placeholder="https://" required /></label>
    <label className="wide">Caption<textarea name="caption" rows={3} defaultValue={text(row, "caption")} /><small className="field-help">Shown on the card. For X posts the tweet itself is shown automatically.</small></label>
    <label className="wide">LinkedIn embed code (optional)<textarea name="embed_html" rows={3} defaultValue={text(row, "embed_html")} /><small className="field-help">LinkedIn does not allow automatic previews. Without this, the post shows as a card with your caption and an “Open on LinkedIn” button. To show the full post, open it on LinkedIn, choose ⋯ then “Embed this post”, and paste the code here.</small></label>
    <label className="check"><input type="checkbox" name="pinned" defaultChecked={Boolean(row.pinned)} />Pin first</label><label className="check"><input type="checkbox" name="published" defaultChecked={row.published === undefined ? true : Boolean(row.published)} />Show on site</label>
    <button className="button button-small">Save post</button>
  </AdminActionForm>;
}
function BlogForm({ row = {} }: { row?: Row }) {
  const links = Array.isArray(row.links) ? (row.links as Row[]).map((item) => `${text(item, "label")} | ${text(item, "url")}`).join("\n") : "";
  return <AdminActionForm action={saveBlog} className="admin-form"><input type="hidden" name="id" value={text(row, "id")} />
    <label>Title<input name="title" defaultValue={text(row, "title")} required /></label><label>Slug<input name="slug" defaultValue={text(row, "slug")} /></label>
    <label className="wide">Excerpt<textarea name="excerpt" rows={3} defaultValue={text(row, "excerpt")} required /></label><label>Tags, comma separated<input name="tags" defaultValue={Array.isArray(row.tags) ? row.tags.join(", ") : ""} /></label>
    <label>Cover URL<input name="cover_url" type="url" defaultValue={text(row, "cover_url")} /></label><label>Or upload cover<input name="cover_file" type="file" accept="image/png,image/jpeg,image/webp,image/avif" /><small className="field-help">{IMAGE_LIMIT_HELP}</small></label><label>Publish date (IST)<input name="published_at" type="datetime-local" defaultValue={toIstDateTimeInput(text(row, "published_at"))} /><small className="field-help">Times are in IST. Leave empty to publish right now. Pick a future date to schedule.</small></label><label className="check"><input name="published" type="checkbox" defaultChecked={row.published === undefined ? true : Boolean(row.published)} />Published</label>
    <label className="wide">Links from this post, one per line: Label | URL<textarea name="links" rows={3} defaultValue={links}/></label>
    <div className="wide"><MarkdownEditor initial={text(row, "content_md")} draftKey={text(row, "id") || text(row, "slug") || "new"} /></div><button className="button button-small">Save article</button>
  </AdminActionForm>;
}
function ProjectForm({ row = {} }: { row?: Row }) {
  const links = (row.links || {}) as Row;
  const extraLinks = Array.isArray(links.extra) ? (links.extra as Row[]).map((item) => `${text(item, "label")} | ${text(item, "url")}`).join("\n") : "";
  return <AdminActionForm action={saveProject} className="admin-form">
    <input type="hidden" name="id" value={text(row, "id")} />
    <label>Title<input name="title" defaultValue={text(row, "title")} required /></label><label>Slug<input name="slug" defaultValue={text(row, "slug")} /></label>
    <label>Category<select name="category" defaultValue={text(row, "category") || "Product"}><option>Product</option><option>Developer tools</option><option>Education</option></select></label><label>Card style<select name="treatment" defaultValue={text(row, "treatment") || "care"}><option value="care">Care</option><option value="terminal">Terminal</option><option value="learning">Learning</option></select></label>
    <label className="wide">Summary<textarea name="summary" rows={2} defaultValue={text(row, "summary")} /></label><label>Headline<input name="headline" defaultValue={text(row, "headline")} /></label><label>Status<input name="status" defaultValue={text(row, "status")} /></label>
    <label className="wide">Problem<textarea name="problem" rows={4} defaultValue={text(row, "problem")} /></label><label className="wide">What I built<textarea name="built" rows={4} defaultValue={text(row, "built")} /></label><label className="wide">Result<textarea name="result" rows={4} defaultValue={text(row, "result")} /></label>
    <label>Features heading<input name="features_heading" defaultValue={text(row, "features_heading")} /></label><label className="wide">Key features, one per line<textarea name="features" rows={4} defaultValue={Array.isArray(row.features) ? row.features.join("\n") : ""} /></label><label className="wide">How it works, one step per line<textarea name="process_steps" rows={4} defaultValue={Array.isArray(row.process_steps) ? row.process_steps.join("\n") : ""} /></label>
    <label>Tech, comma separated<input name="tech" defaultValue={Array.isArray(row.tech) ? row.tech.join(", ") : ""} /></label><label>Order<input name="order" type="number" defaultValue={text(row, "order") || "0"} /></label>
    <label>External URL<input name="external_url" type="url" defaultValue={text(links, "primary")} /></label><label>Link label<input name="external_label" defaultValue={text(links, "label")} /></label><label>Source code URL<input name="source_url" type="url" defaultValue={text(links, "source")} /></label>
    <label className="wide">Other links, one per line: Label | URL<textarea name="extra_links" rows={3} defaultValue={extraLinks} /></label>
    <label className="wide">Demo video link<input name="video_url" type="url" defaultValue={text(links, "video")} placeholder="https://www.youtube.com/watch?v=..." /><small className="field-help">YouTube is best: it plays muted when visitors scroll to it and has a sound on/off button. Vimeo and Loom work too, with their own player controls.</small></label>
    <label>Tutorial link<input name="tutorial_url" type="url" defaultValue={text(links, "tutorial")} /><small className="field-help">A guide, docs page or video that shows how to use it.</small></label><label>Banner image URL<input name="banner_url" type="url" defaultValue={text(links, "banner")} /></label><label>Or upload banner<input name="banner_file" type="file" accept="image/png,image/jpeg,image/webp,image/avif" /><small className="field-help">{IMAGE_LIMIT_HELP}</small></label>
    <label className="wide">Screenshots, one per line: Image URL | Description<textarea name="gallery" rows={3} defaultValue={Array.isArray(links.gallery) ? (links.gallery as Row[]).map((item) => `${text(item, "url")} | ${text(item, "alt")}`).join("\n") : ""} /></label>
    <label>Cover URL<input name="cover_url" type="url" defaultValue={text(row, "cover_url")} /></label><label>Or upload cover<input name="cover_file" type="file" accept="image/png,image/jpeg,image/webp,image/avif" /><small className="field-help">{IMAGE_LIMIT_HELP}</small></label>
    <label className="check"><input name="published" type="checkbox" defaultChecked={Boolean(row.published)} />Published</label><button className="button button-small">Save project</button>
  </AdminActionForm>;
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminStudio, adminTabs, type AdminTab } from "@/components/admin/admin-studio";
import { createSupabaseAdminClient, getOwner } from "@/lib/supabase/server";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { getSiteContent } from "@/lib/content/repository";

export const metadata: Metadata = { title: "Owner studio", robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: rawTab } = await searchParams;
  const tab = adminTabs.some((item) => item.id === rawTab) ? rawTab as AdminTab : "overview";
  if (!hasSupabaseAdminConfig) return <main id="main-content" className="admin-setup"><span className="page-kicker">Owner studio</span><h1>Connect Supabase to open the studio.</h1><p>Add the Supabase URL, anon key, service role key, and OWNER_EMAIL to the environment. Then apply the migrations in <code>supabase/migrations/</code>.</p></main>;
  const owner = await getOwner(); if (!owner) redirect("/admin/login");
  const client = createSupabaseAdminClient(); if (!client) throw new Error("Supabase admin configuration missing.");
  const [posts, blogs, projects, messages] = await Promise.all([
    client.from("posts").select("*").order("created_at", { ascending: false }),
    client.from("blogs").select("*").order("updated_at", { ascending: false }),
    client.from("projects").select("*").order("order", { ascending: true }),
    client.from("messages").select("*").order("created_at", { ascending: false }),
  ]);
  const [siteSettingsSchema, projectStorySchema, blogLinksSchema] = await Promise.all([
    client.from("site_settings").select("id").limit(1),
    client.from("projects").select("features_heading").limit(1),
    client.from("blogs").select("links").limit(1),
  ]);
  const setupWarnings = [
    ...(siteSettingsSchema.error ? ["Site settings could not be read. Confirm migrations 001–003 are applied and Supabase service access is working."] : []),
    ...(projectStorySchema.error || blogLinksSchema.error ? ["Project and blog editor fields are missing. Apply the additive migration 005_project_story_fields.sql after your already-applied migrations."] : []),
  ];
  const siteContent = await getSiteContent();
  return <AdminStudio email={owner.email || "Owner"} posts={posts.data || []} blogs={blogs.data || []} projects={projects.data || []} messages={messages.data || []} tab={tab} content={siteContent} setupWarnings={setupWarnings} />;
}

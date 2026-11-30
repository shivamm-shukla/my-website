import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/contact-form";
import { BrandIcon } from "@/components/ui/brand-icon";
import { Icon } from "@/components/ui/icon";
import { getSiteContent } from "@/lib/content/repository";
import type { SocialLink } from "@/lib/content/types";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Contact", description: "Write to Shivam Shukla with a question, a thought or a hello.", path: "/contact" });
}

/** Turns a profile URL into the short text people recognise, such as @handle or the address. */
function displayValue(link: SocialLink) {
  const url = link.url || "";
  if (url.startsWith("mailto:")) return url.slice(7);
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || "";
    return link.platform === "linkedin" ? `in/${last}` : `@${last}`;
  } catch { return link.label; }
}

export default async function ContactPage() {
  const content = await getSiteContent();
  const channels = content.socials.filter((social) => social.url);
  const { title, introduction, formHeading, formDescription } = content.pages.contact;
  return <main id="main-content" className="inner-page contact-page">
    <section className="site-container contact-layout">
      <div className="contact-intro">
        <h1>{title}</h1>
        <p>{introduction}</p>
        {channels.length > 0 && <ul className="contact-channels" aria-label="Where to find me">
          {channels.map((link) => {
            const external = link.platform !== "email";
            return <li key={link.platform}><a href={link.url || undefined} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
              <span className="contact-channel-icon"><BrandIcon platform={link.platform} /></span>
              <span className="contact-channel-text"><small>{link.platform === "twitter" ? "X" : link.label}</small><strong>{displayValue(link).replace("@", "\u200b@")}</strong></span>
              <Icon name="arrow-up-right" size={16} />
            </a></li>;
          })}
        </ul>}
      </div>
      <div className="contact-card">
        <h2>{formHeading}</h2>
        <p>{formDescription}</p>
        <ContactForm />
      </div>
    </section>
  </main>;
}

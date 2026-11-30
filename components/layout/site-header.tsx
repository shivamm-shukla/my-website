"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme-provider";
import { Icon } from "@/components/ui/icon";

export const mainNav = [
  { label: "Work", href: "/work" },
  { label: "Blog", href: "/blog" },
  { label: "Posts", href: "/posts" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({ name }: { name: string; navigation?: unknown; allPages?: unknown }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMobileOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mobileOpen) { setMobileOpen(false); menuTrigger.current?.focus(); }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); window.removeEventListener("keydown", onKeyDown); };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return <header className="site-header" ref={menuRef}>
    <div className="header-inner site-container">
      <Link href="/" className="brand" aria-label={`${name}, home`}>
        <span className="brand-mark"><img src="/icon.svg" alt="" width="38" height="38" /></span>
        <span className="brand-name">{name}</span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">{mainNav.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={isActive(item.href) ? "active" : undefined}>{item.label}</Link>)}</nav>
      <div className="header-actions">
        <ThemeToggle />
        <button ref={menuTrigger} type="button" className="icon-button mobile-menu-trigger" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="mobile-nav" onClick={() => setMobileOpen((open) => !open)}><Icon name={mobileOpen ? "close" : "menu"} size={22} /></button>
      </div>
    </div>
    <nav id="mobile-nav" className={`mobile-nav-panel${mobileOpen ? " open" : ""}`} aria-label="Mobile navigation" aria-hidden={!mobileOpen}>
      {mainNav.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>{item.label}<Icon name="arrow-up-right" size={17} /></Link>)}
    </nav>
  </header>;
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { MotionToggle } from "@/components/motion-toggle";
import { Robot } from "./robot";
import { attachRoaming } from "@/lib/robot/motion.mjs";

type Message = { role: "user" | "bot"; text: string; href?: string };
const suggestions = ["What is Shivam building?", "Tell me about him", "Where can I read his writing?", "Shivam kya build kar raha hai?"];
const linkLabels: Record<string, string> = { "/work": "See the work", "/about": "Read his story", "/blog": "Read the writing", "/posts": "See the posts", "/contact": "Say hello" };

export default function AssistantWidget({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const [thread, setThread] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const history = useRef<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const trigger = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);
  const threadEnd = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bubbleId = useId();
  const pathname = usePathname();
  const router = useRouter();
  const lastPath = useRef(pathname);
  openRef.current = open;

  useEffect(() => {
    const theme = (event: Event) => {
      setBubble((event as CustomEvent<string>).detail === "dark" ? "Raat ho gayi." : "Subah ho gayi. Hello, sunshine!");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setBubble(null), 3200);
    };
    const show = () => { setBubble(null); setOpen(true); };
    const botSays = (event: Event) => {
      setBubble((event as CustomEvent<string>).detail);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setBubble(null), 2800);
    };
    window.addEventListener("site:theme", theme);
    window.addEventListener("site:assistant", show);
    window.addEventListener("site:bot-say", botSays);
    const pinState = (event: Event) => setBubble((event as CustomEvent<boolean>).detail ? "Pinned here. Tap me to let me roam again." : "Free to roam again.");
    window.addEventListener("site:robot-pin-state", pinState);
    return () => {
      window.removeEventListener("site:theme", theme);
      window.removeEventListener("site:assistant", show);
      window.removeEventListener("site:bot-say", botSays);
      window.removeEventListener("site:robot-pin-state", pinState);
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event("site:assistant-open")));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    setOpen(false);
    window.dispatchEvent(new Event("site:route"));
    setBubble(pathname.includes("work") ? "Have you seen Thravia?" : pathname.includes("blog") ? "Grab something to read." : pathname.includes("contact") ? "Say hi, I’ll point you to the form." : null);
  }, [pathname]);

  useLayoutEffect(() => {
    if (trigger.current) return attachRoaming(trigger.current, { isOpen: () => openRef.current });
  }, []);

  useEffect(() => { threadEnd.current?.scrollIntoView({ block: "end", behavior: "instant" }); }, [thread, asking]);

  const greeting = pathname.includes("work") ? "Have you seen Thravia?" : pathname.includes("blog") ? "Grab something to read." : pathname.includes("contact") ? "Say hi, I’ll point you to the form." : "Psst. I can show you around.";

  const say = (text: string, href?: string) => setThread((current) => [...current, { role: "bot", text, href }]);

  async function ask(event: React.FormEvent | null, preset?: string) {
    event?.preventDefault(); const clean = (preset ?? question).trim(); if (!clean || asking) return;
    setQuestion(""); setThread((current) => [...current, { role: "user", text: clean }]);
    const lower = clean.toLowerCase();
    const words = lower.split(/\s+/).filter(Boolean).length;
    // Only short, explicit commands are handled here. Everything else goes to /api/chat.
    const project = words <= 3 ? lower.match(/\b(thravia|brg[ -]?cli|jeetlo)\b/) : null;
    if (project) { const name = project[1].replace(/brg[ -]?cli/, "brg-cli"); setOpen(false); router.push(`/work/${name}`); return; }
    if (/^(please )?(switch|change|toggle)( the)? (theme|mode)\b|^(dark|light) mode\b/.test(lower)) { document.querySelector<HTMLButtonElement>(".theme-toggle")?.click(); say("Done, I changed the theme."); return; }
    if (/^(read aloud|listen)\b/.test(lower)) {
      const button = [...document.querySelectorAll<HTMLButtonElement>(".article-toolbar button")].find((item) => item.textContent?.includes("Listen"));
      button?.click(); say(button ? "Reading the article aloud." : "Open an article and I can read it to you."); return;
    }
    setAsking(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: [...history.current.slice(-4), { role: "user", content: clean }] }) });
      if (!response.ok || !response.body) throw new Error();
      const href = response.headers.get("X-Chat-Link") || undefined;
      const reader = response.body.getReader(); const decoder = new TextDecoder();
      let reply = ""; let started = false;
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        reply += decoder.decode(value, { stream: true });
        const text = reply; const link = href; const first = !started;
        setThread((current) => first ? [...current, { role: "bot", text, href: link }] : [...current.slice(0, -1), { role: "bot", text, href: link }]);
        started = true;
      }
      history.current = [...history.current.slice(-4), { role: "user" as const, content: clean }, { role: "assistant" as const, content: reply.slice(0, 600) }];
    } catch { say("I could not answer that just now. You can write to Shivam on the contact page.", "/contact"); }
    finally { setAsking(false); }
  }

  return <>
    <button ref={trigger} className="assistant-launcher" type="button" data-state="idle"
      aria-label="Open Shivam’s assistant" aria-haspopup="dialog" aria-expanded={open}
      aria-describedby={bubble && !open ? bubbleId : undefined}
      onClick={() => { setBubble(null); setOpen(true); }}
      onPointerEnter={() => setBubble(greeting)} onPointerLeave={() => setBubble(null)}
      onFocus={() => setBubble(greeting)} onBlur={() => setBubble(null)}>
      <Robot pose="wave" follow />
      {bubble && !open && <span id={bubbleId} className="assistant-bubble" role="tooltip">{bubble}</span>}
    </button>
    <Dialog open={open} onClose={() => setOpen(false)} title="Ask about Shivam" className="assistant-dialog">
      <div className="assistant-thread" role="log" aria-live="polite" aria-label="Conversation">
        <div className="assistant-msg assistant-msg-bot"><Robot pose={asking ? "think" : "wave"} /><p>Hi! I know a little about Shivam and his work. Ask in English, Hindi or Hinglish.</p></div>
        {thread.map((message, index) => message.role === "user"
          ? <div key={index} className="assistant-msg assistant-msg-user"><p>{message.text}</p></div>
          : <div key={index} className="assistant-msg assistant-msg-bot assistant-answer"><div><p>{message.text}</p>{message.href && linkLabels[message.href] && <Link className="assistant-answer-link" href={message.href} onClick={() => setOpen(false)}>{linkLabels[message.href]}<Icon name="arrow-up-right" size={16} /></Link>}</div></div>)}
        {asking && thread.at(-1)?.role === "user" && <div className="assistant-msg assistant-msg-bot"><p className="assistant-typing" aria-label="Thinking"><span /><span /><span /></p></div>}
        <div ref={threadEnd} />
      </div>
      {thread.length === 0 && <div className="assistant-suggestions" aria-label="Suggested questions">{suggestions.map((item, index) => <button type="button" key={item} data-dialog-autofocus={index === 0 ? true : undefined} onClick={() => ask(null, item)}>{item}</button>)}</div>}
      <form className="assistant-form" onSubmit={(event) => ask(event)}>
        <label htmlFor="assistant-question" className="visually-hidden">Your question</label>
        <input id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value.slice(0, 1000))} placeholder="Ask a question" autoComplete="off" enterKeyHint="send" />
        <button type="submit" aria-label="Send question" disabled={asking || !question.trim()}><Icon name="send" size={18} /></button>
      </form>
      <div className="assistant-bottom"><span><Icon name="lock" size={13} />Questions are not stored.</span><MotionToggle compact /></div>
    </Dialog>
  </>;
}

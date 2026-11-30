/**
 * Answers from the verified facts in content/knowledge.md when no AI provider is configured or it is down.
 * It never invents anything: unknown questions point to the contact page.
 */
export type LocalAnswer = { text: string; href: string };
type Lang = "en" | "hl" | "hi";
/** Live site content, so new projects, articles and facts are answered without editing this file. */
export type ChatContext = { projects: Array<{ slug: string; title: string; summary?: string }>; articles: Array<{ slug: string; title: string; excerpt?: string }>; knowledge: string };
type Entry = { match: RegExp; href: string; en: string; hl: string; hi: string };

const entries: Entry[] = [
  { match: /\b(hire|freelance|rates?|price|pricing|available for|work for you)\b|नौकरी|काम पर रख/i, href: "/contact",
    en: "This is not a hiring site. It is where Shivam shares what he builds and writes. If you want to say hello, the contact page is the place.",
    hl: "Ye hiring site nahi hai. Yahan Shivam apna kaam aur likhna share karta hai. Hello bolna ho to contact page par jaiye.",
    hi: "यह नौकरी या काम मांगने वाली साइट नहीं है। यहाँ शिवम अपना बनाया और लिखा हुआ साझा करता है। नमस्ते कहना हो तो संपर्क पेज पर जाइए।" },
  { match: /\bthravia\b|थ्राविया/i, href: "/work/thravia",
    en: "Thravia (thravia.in) lets families book a trusted companion for a loved one's hospital visit, even when they live far away. Shivam is building it right now.",
    hl: "Thravia (thravia.in) mein families door se bhi apne parents ke hospital visit ke liye ek bharosemand companion book kar sakti hain. Shivam abhi isi par kaam kar raha hai.",
    hi: "Thravia (thravia.in) से परिवार दूर रहकर भी अपनों के अस्पताल जाने के लिए भरोसेमंद साथी बुक कर सकते हैं। शिवम अभी इसी पर काम कर रहा है।" },
  { match: /\bbrg[ -]?cli\b|\bcli\b/i, href: "/work/brg-cli",
    en: "brg-cli is a git-style command line tool that switches between AI coding CLIs such as Claude Code and Codex, and carries your project context along. It is on npm as brg-cli.",
    hl: "brg-cli ek git-style command line tool hai jo Claude Code aur Codex jaise AI coding CLIs ke beech switch karta hai aur project context saath le jaata hai. npm par brg-cli naam se hai.",
    hi: "brg-cli एक git जैसा कमांड लाइन टूल है जो Claude Code और Codex जैसे AI कोडिंग CLI के बीच बदलता है और प्रोजेक्ट का संदर्भ साथ रखता है। यह npm पर brg-cli नाम से है।" },
  { match: /\bjeetlo\b|\bjnvst\b|जीतलो/i, href: "/work/jeetlo",
    en: "Jeetlo is an AI-powered exam preparation Android app for Hindi-medium students from rural areas who are preparing for JNVST and CHS.",
    hl: "Jeetlo ek AI-powered exam preparation Android app hai, un Hindi-medium gramin students ke liye jo JNVST aur CHS ki taiyari kar rahe hain.",
    hi: "Jeetlo एक AI आधारित परीक्षा तैयारी Android ऐप है, उन हिंदी माध्यम के ग्रामीण छात्रों के लिए जो JNVST और CHS की तैयारी कर रहे हैं।" },
  { match: /project|build|built|making|made|working on|work\b|kya bana|kya build|बना|प्रोजेक्ट|काम/i, href: "/work",
    en: "Right now Shivam is building Thravia. He also made brg-cli, a tool for switching between AI coding CLIs, and Jeetlo, an exam prep app for Hindi-medium students.",
    hl: "Abhi Shivam Thravia bana raha hai. Usne brg-cli (AI coding CLIs ke beech switch karne ka tool) aur Jeetlo (Hindi-medium students ka exam prep app) bhi banaya hai.",
    hi: "अभी शिवम Thravia बना रहा है। उसने brg-cli (AI कोडिंग CLI के बीच बदलने वाला टूल) और Jeetlo (हिंदी माध्यम के छात्रों का परीक्षा तैयारी ऐप) भी बनाया है।" },
  { match: /scholar|reliance|छात्रवृत्ति|स्कॉलर/i, href: "/about",
    en: "Shivam is a Reliance Foundation Scholar and also a recipient of the Sitare Foundation scholarship.",
    hl: "Shivam Reliance Foundation Scholar hai aur use Sitare Foundation ki scholarship bhi mili hai.",
    hi: "शिवम Reliance Foundation Scholar है और उसे Sitare Foundation की छात्रवृत्ति भी मिली है।" },
  { match: /navodaya|jnv|school|नवोदय|स्कूल/i, href: "/about",
    en: "Shivam studied at Jawahar Navodaya Vidyalaya before joining Sitare University. There he took part in Vidyarthi Vigyan Manthan (VVM) and reached the state level.",
    hl: "Shivam ne Sitare University se pehle Jawahar Navodaya Vidyalaya mein padhai ki. Wahan usne Vidyarthi Vigyan Manthan (VVM) mein state level tak participate kiya.",
    hi: "शिवम ने सितारे यूनिवर्सिटी से पहले जवाहर नवोदय विद्यालय में पढ़ाई की।" },
  { match: /sitare|college|university|study|studies|student|degree|b\.?tech|kahan pad|कहाँ पढ़|कॉलेज|यूनिवर्सिटी|पढ़ाई/i, href: "/about",
    en: "Shivam is a third-year B.Tech Computer Science student at Sitare University in Lucknow, graduating in May 2028. He is in the AI Club and the Rhetoric Club.",
    hl: "Shivam Sitare University, Lucknow mein B.Tech Computer Science ke third year mein hai, May 2028 mein graduate hoga. Wo AI Club aur Rhetoric Club ka member hai.",
    hi: "शिवम लखनऊ की सितारे यूनिवर्सिटी में B.Tech Computer Science के तीसरे साल में है और मई 2028 में पास होगा। वह AI Club और Rhetoric Club का सदस्य है।" },
  { match: /blog|article|writ|read|likh|लेख|ब्लॉग/i, href: "/blog",
    en: "Shivam writes articles on the blog. You can read them there, and listen to them too.",
    hl: "Shivam blog par articles likhta hai. Aap wahan padh sakte hain, aur sun bhi sakte hain.",
    hi: "शिवम ब्लॉग पर लेख लिखता है। आप वहाँ पढ़ सकते हैं और सुन भी सकते हैं।" },
  { match: /post|linkedin|twitter|\bx\b|instagram|social|पोस्ट/i, href: "/posts",
    en: "His LinkedIn and X posts are collected on the Posts page, each with a link to open it on the original platform.",
    hl: "Uski LinkedIn aur X ki posts Posts page par ek jagah hain, har ek ke saath original platform par kholne ka link hai.",
    hi: "उसकी LinkedIn और X की पोस्ट Posts पेज पर एक जगह हैं, हर पोस्ट के साथ मूल प्लेटफ़ॉर्म पर खोलने का लिंक है।" },
  { match: /contact|email|mail|reach|message|talk|hello|संपर्क|मैसेज|ईमेल/i, href: "/contact",
    en: "You can write to Shivam from the contact page, or find him on LinkedIn, X, Instagram and GitHub from the same page.",
    hl: "Aap Shivam ko contact page se message kar sakte hain, wahin se uske LinkedIn, X, Instagram aur GitHub bhi mil jayenge.",
    hi: "आप शिवम को संपर्क पेज से संदेश भेज सकते हैं, वहीं उसके LinkedIn, X, Instagram और GitHub भी मिल जाएँगे।" },
  { match: /who|about|tell me|himself|kaun|kaun hai|bare mein|baare mein|कौन|बारे/i, href: "/about",
    en: "Shivam Shukla is a third-year Computer Science student at Sitare University in Lucknow. He builds products for real people and is building Thravia right now.",
    hl: "Shivam Shukla Sitare University, Lucknow mein Computer Science ka third year student hai. Wo real logon ke liye products banata hai aur abhi Thravia bana raha hai.",
    hi: "शिवम शुक्ला लखनऊ की सितारे यूनिवर्सिटी में कंप्यूटर साइंस के तीसरे साल का छात्र है। वह असली लोगों के लिए प्रोडक्ट बनाता है और अभी Thravia बना रहा है।" },
];

const greeting: Entry = { match: /^(hi|hello|hey|namaste|namaskar|hii+|नमस्ते|हेलो)\b/i, href: "/work",
  en: "Hi! I am the small guide on Shivam's site. Ask me about his projects, his studies or his writing.",
  hl: "Namaste! Main Shivam ki site ka chhota guide hoon. Uske projects, padhai ya likhne ke baare mein pooch sakte hain.",
  hi: "नमस्ते! मैं शिवम की साइट का छोटा गाइड हूँ। उसके प्रोजेक्ट, पढ़ाई या लेखन के बारे में पूछ सकते हैं।" };

const fallback: Entry = { match: /./, href: "/contact",
  en: "I am not sure about that one. The best way to ask Shivam is the contact page.",
  hl: "Is baare mein mujhe pakka nahi pata. Shivam se seedha poochna ho to contact page best hai.",
  hi: "इस बारे में मुझे पक्का नहीं पता। शिवम से सीधे पूछने के लिए संपर्क पेज सबसे अच्छा है।" };

function detect(question: string): Lang {
  if (/[ऀ-ॿ]/.test(question)) return "hi";
  if (/\b(kya|kaun|kahan|kaise|hai|hain|ho|raha|rahi|karta|karte|batao|bataiye|mujhe|aap|tum|ka|ki|ke|mein|se|ko)\b/i.test(question)) return "hl";
  return "en";
}

const stop = new Set("a an and are as at be by can do does for from has have he her him his how i in is it its me of on or please shivam shukla tell the their there this to was what when where which who why will with you your about know any".split(" "));
const tokens = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter((word) => !stop.has(word)).map((word) => word.length > 4 ? word.replace(/(ing|es|s)$/, "") : word);
const clip = (text: string, max = 300) => text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}...` : text;

function fromContext(question: string, lang: Lang, context?: ChatContext): LocalAnswer | null {
  if (!context) return null;
  const lower = question.toLowerCase();
  const project = context.projects.find((item) => lower.includes(item.title.toLowerCase()));
  if (project) return { text: `${project.title}: ${clip(project.summary || "Details are on its page.")}`, href: `/work/${project.slug}` };
  const article = context.articles.find((item) => lower.includes(item.title.toLowerCase()));
  if (article) return { text: `${article.title}. ${clip(article.excerpt || "You can read it on the blog.")}`, href: `/blog/${article.slug}` };
  if (/project|build|built|making|work\b|kya bana|बना|प्रोजेक्ट/i.test(question) && context.projects.length) {
    const lead = { en: "Projects so far: ", hl: "Ab tak ke projects: ", hi: "अब तक के प्रोजेक्ट: " }[lang];
    return { text: lead + context.projects.map((item) => item.title).join(", ") + ".", href: "/work" };
  }
  const wanted = new Set(tokens(question));
  if (!wanted.size) return null;
  const lines = context.knowledge.split("\n").map((line) => line.replace(/^[-#\s]+/, "").trim()).filter((line) => line.length > 25 && !/^do not claim/i.test(line));
  const best = lines.map((line) => ({ line, score: tokens(line).filter((word) => wanted.has(word)).length })).sort((x, y) => y.score - x.score)[0];
  return best && best.score > 0 ? { text: clip(best.line, 360), href: "/about" } : null;
}

export function answerLocally(question: string, context?: ChatContext): LocalAnswer {
  const clean = question.trim();
  const lang = detect(clean);
  const pick = (entry: Entry): LocalAnswer => ({ text: entry[lang], href: entry.href });
  if (greeting.match.test(clean) && clean.split(/\s+/).length <= 3) return pick(greeting);
  const [hire, ...rest] = entries;
  if (hire.match.test(clean)) return pick(hire);
  // Confirmed projects keep hand-written Hindi and Hinglish answers; anything else comes from live content.
  const named = rest.slice(0, 3).find((item) => item.match.test(clean));
  if (named) return pick(named);
  const live = fromContext(clean, lang, context);
  if (live) return live;
  return pick(rest.slice(3).find((item) => item.match.test(clean)) || fallback);
}

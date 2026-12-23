import { readFileSync } from "node:fs";
import { getCollection } from "astro:content";
import { getBlogById } from "../services/notion";
import resume from "../content/resume.json";
import ongoing from "../content/ongoing-projects.json";

export const prerender = true;

const site = "https://prannaykedia.com";
const PROJECTS = ["manuscript-ai", "art"];
const POSTS = [
  "fintech-thesis-2026",
  "primer-on-the-use-of-ai-in-early-stage-venture-capital",
  "how-i-built-the-fastest-blog-on-internet",
];

// Rough HTML/Astro-markup to text: enough for LLM readers, not a full parser.
function toText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/\{"\s*"\}/g, " ")
    .replace(/<h([1-6])[^>]*>/gi, (_, n) => "\n\n" + "#".repeat(+n) + " ")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|ul|ol|blockquote|figure|summary)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^(#+) *\n+/gm, "$1 ") // heading text that sat on its own line
    .replace(/^(#{1,5}) /gm, "#$1 ") // page headings sit one level below each page's "##"
    .trim();
}

export async function GET() {
  const about = (await getCollection("about"))[0].data;
  const projects = await getCollection("projects");
  const blogs = await getCollection("blogs");

  const sections: string[] = [];

  sections.push(
    `## About Prannay Kedia\nURL: ${site}/about-me/\n\n${about.longBio.trim()}\n\n### Resume\n` +
      resume.map((r) => `- ${r.title} (${r.time}): ${r.description}`).join("\n") +
      `\n\n### Ongoing projects\n` +
      ongoing.map((p) => `- ${p.title} (${p.time}): ${p.description} ${new URL(p.link, site).href}`).join("\n")
  );

  for (const id of PROJECTS) {
    const p = projects.find((x) => x.id === id);
    if (p) sections.push(`## ${p.data.title}\nURL: ${site}${p.data.link}/\n\n${toText(p.body ?? "")}`);
  }

  // The Writee page is hand-written markup; take its text from the source.
  const writee = readFileSync("src/pages/writee-ai.astro", "utf8");
  sections.push(
    `## Writee AI (2022-23), my first startup\nURL: ${site}/writee-ai/\n\n${toText(writee.slice(writee.indexOf('<section')))}`
  );

  for (const slug of POSTS) {
    const entry = blogs.find((b) => b.data.slug === slug);
    const post = entry && (await getBlogById(entry.data.ID.toString()));
    // Fail the build rather than publish the file without a post it promises.
    if (!post?.content) throw new Error(`llms-full.txt: could not load post "${slug}"`);
    const date = new Date(post.publishedDate || post.createdDate).toISOString().slice(0, 10);
    sections.push(`## ${post.title}\nURL: ${site}/blog/${slug}/\nPublished: ${date}\n\n${toText(post.content)}`);
  }

  const body =
    `# Prannay Kedia: full profile and key pages\n\n` +
    `> The full text of the pages listed in ${site}/llms.txt. Generated at build time.\n\n` +
    sections.join("\n\n---\n\n") +
    "\n";

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

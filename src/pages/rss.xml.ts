import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getBlogById, hostedCover as cover } from "../services/notion";

// Built once at deploy: full post text comes from Notion, too slow to fetch per request.
export const prerender = true;

export async function GET(context: any) {
  const blog = await getCollection("blogs");
  // One at a time: parallel fetches hit Notion's rate limit.
  const posts = [];
  for (const post of blog) {
    posts.push({ post, full: await getBlogById(post.data.ID.toString()) });
  }

  return rss({
    title: "Prannay Kedia's Blog",
    description:
      "Essays by Prannay Kedia, founder of Manuscript AI, on consumer AI, Indian fintech, venture capital and building startups.",
    site: context.site,
    items: posts.map(({ post, full }) => ({
      title: post.data.title,
      pubDate: new Date(post.data.publishedDate ?? ""),
      description: post.data.seoDescription,
      link: `/blog/${post.data.slug}`,
      author: "hi@prannaykedia.com (Prannay Kedia)",
      content: full?.content,
      customData: cover(post.data.coverImage?.[0])
        ? `
        <enclosure url="${cover(post.data.coverImage[0])}" type="image/jpeg" />
        <img src="${cover(post.data.coverImage[0])}" alt="${post.data.title} cover" />
      `
        : "",
    })),
  });
}

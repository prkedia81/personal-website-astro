import { NotionBlog } from "@prkedia81/notion-blogs";
import { NOTION_BLOG_ID, NOTION_KEY, NOTION_TAG_ID } from "astro:env/server";

const notionClient = new NotionBlog({
  notionKey: NOTION_KEY,
  blogDatabaseId: NOTION_BLOG_ID,
  tagDatabaseId: NOTION_TAG_ID,
});

export async function getAllBlogs() {
  return await notionClient.getAllPosts();
}

// Post pages, the RSS feed and llms-full.txt all need the same posts during a build.
// Fetch each once so the build stays under Notion's rate limit. Dev skips the cache to keep edits live.
const blogCache = new Map<string, ReturnType<typeof notionClient.getBlogById>>();

export function getBlogById(postId: string) {
  if (!import.meta.env.PROD) return notionClient.getBlogById(postId);
  if (!blogCache.has(postId)) {
    const post = notionClient.getBlogById(postId).then((result) => {
      if (result === null) blogCache.delete(postId); // let a later caller retry a failed fetch
      return result;
    });
    blogCache.set(postId, post);
  }
  return blogCache.get(postId)!;
}

export async function getAllTags() {
  return await notionClient.getAllTags();
}

// Notion cover links are pre-signed and expire within hours. astro-preload's <Image>
// saves each cover at build under assets/preloaded/<last path segment>; link there instead.
export function hostedCover(url?: string) {
  return url
    ? `https://prannaykedia.com/assets/preloaded/${new URL(url).pathname.split("/").pop()}`
    : undefined;
}

// The name BlogContent saves the pictures inside a post under. It keeps Notion's file id, because several
// posts have an "image.png" or a "3.png" and they would overwrite each other.
// shortcut: covers still go by file name alone; use this for them too if two covers ever share one.
export const postImageName = (url: string) => new URL(url).pathname.split("/").slice(-2).join("-");

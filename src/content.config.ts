import { defineCollection, reference, z } from "astro:content";
import { getAllBlogs, getAllTags } from "./services/notion";
import type { BlogPost } from "@prkedia81/notion-blogs";
import { file, glob } from "astro/loaders";
import type { Tags } from "@prkedia81/notion-blogs";

const blogs = defineCollection({
  loader: async () => {
    const blogs = await getAllBlogs();
    return blogs.map((blog) => ({ id: blog.ID.toString(), ...blog }));
  },
  schema: z.custom<BlogPost>(),
});

const tags = defineCollection({
  loader: async () => {
    const tags = await getAllTags();
    return tags.map((tag) => ({ ...tag, id: tag.id.toString() }));
  },
  schema: z.custom<Tags>(),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    link: z.string(),
    linkUrl: z.string().optional(),
    bannerImg: z.string(),
    cardImage: z.string(),
    order: z.number().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
  }),
});

const about = defineCollection({
  loader: glob({ pattern: "about.md", base: "./src/content" }),
  schema: z.object({
    title: z.string(),
    shortBio: z.string(),
    longBio: z.string(),
    shortAbout: z.string(),
  }),
});

const resume = defineCollection({
  loader: file("./src/content/resume.json"),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    time: z.string(),
    description: z.string(),
    short: z.string().optional(), // the one line shown on the About page's curved timeline
  }),
});

const films = defineCollection({
  loader: file("./src/content/films.json"),
  schema: z.object({
    id: z.string(),
    youtubeLink: z.string().url(),
    title: z.string(),
    about: z.string(),
  }),
});

// The one set of sector tags; a typo in about-page.yaml fails the build.
export const SECTORS = ["Consumer", "Consumer AI", "Fintech", "Publishing", "Sports", "Developer tools", "Pharma & medtech", "Real estate", "EV", "Climate", "Venture"] as const;
// Both halves of the two-panel section.
const panel = z.array(z.object({ title: z.string(), text: z.string(), href: z.string().optional() }));

const aboutPage = defineCollection({
  loader: glob({ pattern: "about-page.yaml", base: "./src/content" }),
  schema: ({ image }) =>
    z.object({
      tagline: z.string(),
      sections: z.object({ intro: z.string(), work: z.string(), experience: z.string(), outside: z.string(), contact: z.string() }),
      areas: z.array(
        z.object({
          name: z.string(),
          line: z.string().optional(),
          proofs: z.array(
            z.object({
              title: z.string(),
              text: z.string(),
              time: z.coerce.string().optional(), // coerced, because yaml reads a bare 2021 as a number
              project: reference("projects").optional(),
              href: z.string().optional(),
              image: image().optional(),
              logo: image().optional(),
              tags: z.array(z.enum(SECTORS)).max(2).default([]),
            }),
          ),
        }),
      ),
      outside: panel,
      contact: panel,
    }),
});

export const collections = { blogs, projects, resume, films, about, tags, aboutPage };

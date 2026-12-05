/*
 * Content collections: this file tells Astro where your data lives (the YAML
 * files in src/data/) and what fields each entry must have. If you mistype a
 * field or forget a required one, `npm run dev` shows a clear error.
 */
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

/** Reads a YAML list and gives each item an id (its position), so you don't have to. */
const yamlList = (path: string) =>
  file(path, {
    parser: (text) =>
      ((parse(text) ?? []) as Record<string, unknown>[]).map((item, index) => ({
        id: String(item.id ?? index),
        ...item,
      })),
  });

const profile = defineCollection({
  loader: file('src/data/profile.yaml', {
    parser: (text) => [{ id: 'profile', ...parse(text) }],
  }),
  schema: z.object({
    name: z.string(),
    // Other spellings of your name in author lists, so they get highlighted too.
    aliases: z.array(z.string()).default([]),
    position: z.string(),
    affiliation: z.string(),
    location: z.string().optional(),
    // Path to a photo in the public/ folder, e.g. /images/profile.jpg
    photo: z.string().optional(),
    // Paragraphs of the "About" text on the home page (may contain HTML links).
    about: z.array(z.string()).default([]),
    interests: z.array(z.string()).default([]),
    links: z
      .array(
        z.object({
          label: z.string(),
          url: z.string(),
          icon: z.enum(['email', 'scholar', 'github', 'orcid', 'linkedin', 'researchgate', 'link']),
        }),
      )
      .default([]),
  }),
});

const news = defineCollection({
  loader: yamlList('src/data/news.yaml'),
  schema: z.object({
    date: z.coerce.date(),
    text: z.string(),
    url: z.string().optional(),
  }),
});

const publications = defineCollection({
  loader: yamlList('src/data/publications.yaml'),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    venue: z.string(),
    year: z.number().int(),
    type: z.enum(['journal', 'conference', 'preprint', 'thesis', 'other']),
    // Show this paper under "Selected publications" on the home page.
    selected: z.boolean().default(false),
    // Optional image for the home page, e.g. /images/papers/my-paper.png
    teaser: z.string().optional(),
    // The BibTeX entry itself (as text). The BibTeX button shows it with a Copy button.
    bibtex: z.string().optional(),
    links: z
      .object({
        pdf: z.string().optional(),
        doi: z.string().optional(),
        code: z.string().optional(),
        slides: z.string().optional(),
        video: z.string().optional(),
        website: z.string().optional(),
      })
      .default({}),
  }),
});

const research = defineCollection({
  loader: file('src/data/research.yaml', {
    parser: (text) => [{ id: 'research', ...parse(text) }],
  }),
  schema: z.object({
    // Paragraphs at the top of the Research page (may contain HTML links).
    intro: z.array(z.string()).default([]),
    themes: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          // Optional figure, e.g. /images/research/my-theme.png
          image: z.string().optional(),
          // Exact titles of papers in publications.yaml.
          papers: z.array(z.string()).default([]),
        }),
      )
      .default([]),
  }),
});

const teaching = defineCollection({
  loader: yamlList('src/data/teaching.yaml'),
  schema: z.object({
    course: z.string(),
    institution: z.string(),
    role: z.string(),
    // General course page; the course title links here.
    url: z.string().optional(),
    description: z.string().optional(),
    // Each time you taught it, most recent first, optionally with that year's page.
    periods: z
      .array(
        z.object({
          term: z.string(),
          url: z.string().optional(),
        }),
      )
      .min(1),
  }),
});

const projects = defineCollection({
  loader: yamlList('src/data/projects.yaml'),
  schema: z.object({
    title: z.string(),
    period: z.string().optional(),
    description: z.string(),
    // Optional picture at the top of the box, e.g. /images/projects/my-project.png
    image: z.string().optional(),
    tags: z.array(z.string()).default([]),
    // Buttons at the bottom of the box; they open in a new tab.
    links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    // Optional progress donut on the right of the box: a number from 0 to 100
    // and the goal written in its centre (e.g. MVP, V1, V2).
    progress: z.number().min(0).max(100).optional(),
    goal: z.string().optional(),
  }),
});

// The CV page: one file (src/data/cv.yaml) holding every section.
const cvEntry = z.object({
  period: z.string(),
  title: z.string(),
  place: z.string(),
  note: z.string().optional(), // may contain HTML links
});

const cv = defineCollection({
  loader: file('src/data/cv.yaml', {
    parser: (text) => [{ id: 'cv', ...parse(text) }],
  }),
  schema: z.object({
    updated: z.string().optional(),
    // Path to the PDF in public/, e.g. /files/cv.pdf. No value = no Download button.
    pdf: z.string().optional(),
    positions: z.array(cvEntry).default([]),
    education: z.array(cvEntry).default([]),
    research: z.array(cvEntry).default([]),
    events: z.array(cvEntry).default([]),
    skills: z.array(z.object({ label: z.string(), items: z.array(z.string()) })).default([]),
    languages: z.array(z.string()).default([]),
  }),
});

export const collections = { profile, news, publications, research, teaching, projects, cv };

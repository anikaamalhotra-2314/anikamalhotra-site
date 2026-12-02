import fs from "fs";
import path from "path";
import type { ReactNode } from "react";

export type LoadedProject = {
  slug: string;
  title: string;
  order: number;
  role?: string;
  team?: string;
  stack?: string;
  time?: string;
  summary?: string;
  // Project page only: the big title if it needs a set line break, the date in
  // short form, and the opening paragraph that stays put beside the write-up.
  heading?: string;
  date?: string;
  lead?: string;
  body: ReactNode;
};

const dir = path.join(process.cwd(), "src/content/projects");

// Reads every .mdx file in src/content/projects at build time. Add a project by
// dropping a new .mdx file in that folder — no code changes needed here.
export async function getProjects(): Promise<LoadedProject[]> {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));

  const projects = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.mdx$/, "");
      const mod = await import(`../content/projects/${slug}.mdx`);
      const Body = mod.default;
      const metadata = (mod.metadata ?? {}) as {
        title?: string;
        order?: number;
        role?: string;
        team?: string;
        stack?: string;
        time?: string;
        summary?: string;
        heading?: string;
        date?: string;
        lead?: string;
      };
      return {
        slug,
        title: metadata.title ?? slug,
        order: metadata.order ?? 999,
        role: metadata.role,
        team: metadata.team,
        stack: metadata.stack,
        time: metadata.time,
        summary: metadata.summary,
        heading: metadata.heading,
        date: metadata.date ?? metadata.time,
        lead: metadata.lead,
        body: <Body />,
      };
    })
  );

  return projects.sort((a, b) => a.order - b.order);
}

export async function getProject(slug: string): Promise<LoadedProject | null> {
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}

// `stack` is one comma- (or semicolon-) separated string in each .mdx file.
export function stackTags(stack: string | undefined): string[] {
  return (stack ?? "")
    .split(/[,;]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

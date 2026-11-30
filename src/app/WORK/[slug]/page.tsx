import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects, stackTags } from "@/lib/projects";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

// One narrow reading column, top to bottom: back link and index, then
// date / title / role / tech tags, the write-up itself, and prev/next links.
// Everything inside the write-up is styled in mdx-components.tsx.
export default async function ProjectPage(props: PageProps<"/WORK/[slug]">) {
  const { slug } = await props.params;
  const project = await getProject(slug);
  if (!project) notFound();

  // Already sorted by `order`, so neighbours here match the grid's numbering.
  const projects = await getProjects();
  const position = projects.findIndex((p) => p.slug === slug);
  const previous = projects[position - 1];
  const next = projects[position + 1];

  const index = String(project.order).padStart(2, "0");
  const subtitle = [project.role, project.team].filter(Boolean).join(", ");
  const tags = stackTags(project.stack);

  return (
    <main className="relative min-h-screen bg-[var(--background)]">
      <div className="mx-auto w-full max-w-5xl px-6 pt-8 pb-24">
        <header className="flex items-center justify-between border-b border-black/10 pb-4">
          <Link
            href="/WORK"
            aria-label="Back to work"
            scroll={false}
            className="hover:opacity-60"
          >
            ← work
          </Link>
          <span>[{index}]</span>
        </header>

        <div className="mt-20 border-b border-black/10 pb-7 md:mt-32">
          {project.time && (
            <p className="mb-3 text-sm text-black/60">{project.time}</p>
          )}
          <h1 className="text-2xl font-medium leading-snug">{project.title}</h1>
          {subtitle && <p className="text-black/70">{subtitle}</p>}
          {tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded bg-black/5 px-2 py-0.5 text-xs uppercase tracking-normal text-black/70"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* data-lightbox-group: images in here page through together when
            expanded (see GalleryContext.tsx). */}
        <article data-lightbox-group className="mt-7 flex flex-col gap-8">
          {project.body}
        </article>

        {/* scroll={false} for the same reason as ProjectsSection.tsx's links:
            ScrollReset.tsx handles scroll on navigation. */}
        <nav
          aria-label="Projects"
          className="mt-12 flex justify-between gap-8 border-t border-black/10 pt-7"
        >
          {previous ? (
            <Link
              href={`/WORK/${previous.slug}`}
              scroll={false}
              className="min-w-0 truncate hover:opacity-60"
            >
              ← {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/WORK/${next.slug}`}
              scroll={false}
              className="flex min-w-0 gap-1 text-right hover:opacity-60"
            >
              <span className="truncate">{next.title}</span>
              <span>→</span>
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}

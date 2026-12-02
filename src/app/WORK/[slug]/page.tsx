import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects, stackTags } from "@/lib/projects";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

// Two columns under a pinned top bar. The left (title at the top, opening
// paragraph and tags at the bottom) stays put while the page scrolls the
// write-up on the right. On phones they stack. The write-up is styled in
// mdx-components.tsx.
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
  // A lead that opens with the project's name sets it in bold.
  const named = project.lead?.startsWith(project.title) ?? false;
  const lead = named ? project.lead?.slice(project.title.length) : project.lead;
  const tags = stackTags(project.stack);

  return (
    <main className="project-page min-h-screen bg-[var(--background)] font-normal">
      <header className="sticky top-0 z-10 flex h-[var(--project-bar)] items-center justify-between border-b border-[var(--foreground)] bg-[var(--background)] px-6 text-sm md:px-[3.5vw]">
        <Link
          href="/WORK"
          aria-label="Back to projects"
          scroll={false}
          className="hover:opacity-60"
        >
          ← back
        </Link>
        <span>[{index}]</span>
      </header>

      <div className="px-6 text-[length:var(--project-text)] md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,13fr)] md:gap-x-[6vw] md:px-[3.5vw]">
        {/* Only scrolls itself if the window is too short to fit it. */}
        <div className="flex flex-col pt-12 pb-10 md:text-[0.9em] md:sticky md:top-[var(--project-bar)] md:h-[calc(100vh-var(--project-bar))] md:overflow-y-auto md:pt-[max(2rem,3.6vw)] md:pb-[3.5vw]">
          <div>
            <h1
              aria-label={project.title}
              className="project-title -ml-[0.05em] whitespace-pre-line font-medium"
            >
              {project.heading ?? project.title}
            </h1>
            {project.date && <p className="mt-[1.1em]">{project.date}</p>}
            {subtitle && <p className="text-black/60">{subtitle}</p>}
          </div>

          <div className="mt-10 md:mt-auto md:pt-10">
            {project.lead && (
              <p className="leading-[1.7]">
                {named && <strong className="font-bold">{project.title}</strong>}
                {lead}
              </p>
            )}
            {tags.length > 0 && (
              <ul className="mt-[1.8em] flex flex-wrap gap-1.5 text-[0.82em]">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-[0.3em] border border-[var(--foreground)] px-[0.55em] py-[0.1em]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="min-w-0 pb-24 md:pt-[max(2rem,3.6vw)]">
          {/* data-lightbox-group: images in here page through together when
              expanded (see GalleryContext.tsx). A demo that opens the write-up
              goes without its visible caption. */}
          <article
            data-lightbox-group
            className="flex flex-col gap-10 [&>figure:first-child>figcaption]:sr-only"
          >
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
      </div>
    </main>
  );
}

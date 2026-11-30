import Image from "next/image";
import Link from "next/link";
import { getProjects } from "@/lib/projects";

// `id` is the project's /WORK/[slug]; its title and summary come from that
// .mdx file. Hovering crossfades from the first image to the second.
const SELECTED = [
  { id: "listening-hours", images: ["/lh-thumb.png", "/lh-thumb-2.png"] },
  { id: "vino", images: ["/vino-home-page.png", "/vino-color.png"] },
];

// Links opt back into the pointer, which the layer around this ignores
// (ProjectScene.tsx).
export default async function SelectedWorks() {
  const projects = await getProjects();

  return (
    <div className="mt-8 md:absolute md:left-[56%] md:right-8 md:top-5 md:mt-0">
      <div className="flex items-baseline justify-between border-b border-[var(--foreground)] pb-1.5 text-[0.8rem]">
        <h2>Selected Works</h2>
        <Link
          href="/WORK"
          // scroll={false}: ScrollReset.tsx handles scroll.
          scroll={false}
          className="group/all pointer-events-auto"
        >
          View All{" "}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-300 group-hover/all:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </div>

      <ol className="group/list">
        {SELECTED.map((work, i) => {
          const project = projects.find((p) => p.slug === work.id);
          if (!project) return null;
          return (
            <li
              key={work.id}
              // Hovering one row dims the others.
              className="border-b border-black/15 transition-opacity duration-500 ease-out group-has-[a:hover]/list:opacity-40 group-has-[a:hover]/list:has-[a:hover]:opacity-100"
            >
              <Link
                href={`/WORK/${work.id}`}
                scroll={false}
                className="group/row pointer-events-auto grid grid-cols-[1.75rem_1fr_30vw] gap-x-2 py-2.5 md:grid-cols-[1.75rem_1fr_11vw] md:gap-x-3"
              >
                <span className="pt-0.5 text-[0.7rem] text-black/55">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="transition-transform duration-500 ease-out group-hover/row:translate-x-1 motion-reduce:transition-none">
                  <span className="block text-base leading-tight">
                    {project.title}
                  </span>
                  <span className="mt-1 block max-w-[15rem] text-xs font-normal leading-snug text-black/60">
                    {project.summary}
                  </span>
                </span>
                <span className="relative block aspect-video self-start overflow-hidden border border-black/15">
                  {work.images.map((src, n) => (
                    <Image
                      key={src}
                      src={src}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 11vw, 30vw"
                      className={`object-cover object-top transition-opacity duration-700 ease-in-out ${
                        n === 0
                          ? "opacity-100"
                          : "opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100"
                      }`}
                    />
                  ))}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

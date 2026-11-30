import Image from "next/image";
import Link from "next/link";
import { getProjects } from "@/lib/projects";

// `id` is the project's /WORK/[slug]; its title comes from that .mdx file. Hovering shows the first image, then
// crossfades to the second.
const SELECTED = [
  { id: "listening-hours", images: ["/lh-thumb.png", "/lh-thumb-2.png"] },
  {
    id: "pillbox",
    images: ["/pillbox-home.png", "/pillbox-today.png"],
    portrait: true, // phone screenshots
  },
  { id: "vino", images: ["/vino-home-page.png", "/vino-color.png"] },
];

// On wide screens this spans the bio's height beside it (see (scene)/layout.tsx)
// and shares its type size and line height, so their lines match up: the bio's 7
// lines leave a blank line either side of the list. The smaller text sits in
// spans so it keeps that line height's baseline.
// Links opt back into the pointer, which the layer around this ignores
// (ProjectScene.tsx).
export default async function SelectedWorks() {
  const projects = await getProjects();

  return (
    <div className="mt-8 flex flex-col gap-5 text-right text-[0.9rem] leading-[1.15] md:absolute md:inset-y-0 md:right-0 md:mt-0 md:w-44 md:justify-between md:gap-0">
      <h2>
        <span className="text-xs leading-none">Selected Works</span>
      </h2>

      <ol className="group/list relative">
        {SELECTED.map((work, i) => {
          const project = projects.find((p) => p.slug === work.id);
          if (!project) return null;
          return (
            <li
              key={work.id}
              // Hovering one row dims the others.
              className="transition-opacity duration-500 ease-out group-has-[a:hover]/list:opacity-40 group-has-[a:hover]/list:has-[a:hover]:opacity-100"
            >
              <Link
                href={`/WORK/${work.id}`}
                scroll={false}
                className="group/row pointer-events-auto grid grid-cols-[1fr_1.5rem] items-baseline gap-x-2 py-1 md:py-0"
              >
                <span className="transition-transform duration-500 ease-out group-hover/row:-translate-x-1 motion-reduce:transition-none">
                  {project.title}
                </span>
                <span className="text-[0.65rem] leading-none text-black/55">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {/* Hover only, beside the list (it's positioned against the
                    <ol>). Fades in, then crossfades to the second image. */}
                <span className={`pointer-events-none absolute right-full top-1/2 mr-6 hidden -translate-y-1/2 overflow-hidden rounded-md border border-black/15 opacity-0 transition-opacity duration-500 ease-in-out group-hover/row:opacity-100 group-focus-visible/row:opacity-100 md:block ${
                    work.portrait ? "aspect-[393/852] w-[9vw]" : "aspect-video w-[18vw]"
                  }`}>
                  {work.images.map((src, n) => (
                    <Image
                      key={src}
                      src={src}
                      alt=""
                      fill
                      sizes="18vw"
                      className={`object-cover object-top ${
                        n === 0
                          ? ""
                          : "opacity-0 transition-opacity duration-700 ease-in-out group-hover/row:opacity-100 group-hover/row:delay-900 group-focus-visible/row:opacity-100 group-focus-visible/row:delay-900"
                      }`}
                    />
                  ))}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <Link
        href="/WORK"
        // scroll={false}: ScrollReset.tsx handles scroll.
        scroll={false}
        className="group/all pointer-events-auto self-end"
      >
        <span className="text-xs leading-none">
          View All{" "}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-300 group-hover/all:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        </span>
      </Link>
    </div>
  );
}

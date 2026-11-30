import Image from "next/image";
import Link from "next/link";

// `id` is the project's /WORK/[slug]. Reorder, add or swap entries here.
const SELECTED = [
  { id: "listening-hours", title: "Listening Hours", year: "2026", image: "/lh-thumb.png" },
  { id: "vino", title: "VINO", year: "2024", image: "/vino-home-page.png" },
];

// Three columns on desktop: label, numbered list, screenshots. Links opt back
// into the pointer, which the layer around this ignores (ProjectScene.tsx).
export default function SelectedWorks() {
  return (
    <div className="mt-8 text-sm md:absolute md:left-1/2 md:right-8 md:top-5 md:mt-0 md:grid md:grid-cols-3 md:gap-x-4">
      <h2 className="mb-4 flex justify-between md:mb-0 md:pr-6">
        Selected Works <span aria-hidden="true">→</span>
      </h2>
      <div className="md:col-span-2">
        <ol className="flex flex-col gap-2">
          {SELECTED.map((work, i) => (
            <li key={work.id}>
              <Link
                href={`/WORK/${work.id}`}
                // scroll={false}: ScrollReset.tsx handles scroll.
                scroll={false}
                className="pointer-events-auto grid grid-cols-2 gap-x-4 hover:opacity-60"
              >
                <span className="grid grid-cols-[2rem_1fr] content-start leading-tight">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{work.title}</span>
                  <span className="col-span-2">({work.year})</span>
                </span>
                <span className="relative block aspect-video overflow-hidden">
                  <Image
                    src={work.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 17vw, 50vw"
                    className="object-cover"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <Link
          href="/WORK"
          scroll={false}
          className="pointer-events-auto mt-3 inline-grid grid-cols-[2rem_auto] hover:opacity-60"
        >
          <span aria-hidden="true">→</span>
          View All Work
        </Link>
      </div>
    </div>
  );
}

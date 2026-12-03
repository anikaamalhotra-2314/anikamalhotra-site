import { getProjects, stackTags } from "@/lib/projects";
import { GRID_PROJECTS } from "../ProjectsSection";
import ProjectScene from "../ProjectScene";
import SelectedWorks from "../SelectedWorks";

// HOME (/) and Projects (/WORK) are two ends of one scroll, so they share this
// layout and it stays mounted between them. Their page.tsx files render
// nothing of their own — see ProjectScene.tsx.
export default async function SceneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const projects = await getProjects();
  const bySlug = new Map(projects.map((p) => [p.slug, p]));

  return (
    <ProjectScene
      items={GRID_PROJECTS.map((p) => ({
        id: p.id,
        icon: p.icon.src,
        title: bySlug.get(p.id)?.title ?? p.id,
        date: bySlug.get(p.id)?.time ?? "",
        summary: bySlug.get(p.id)?.summary ?? "",
        tools: stackTags(bySlug.get(p.id)?.stack),
      }))}
    >
      {/* This layer ignores the pointer (see ProjectScene.tsx) so the icons
          under it can be reached; text and links opt back in. */}
      {/* SelectedWorks is placed against this row, level with the bio. Its
          rows only sit on the bio's lines when the bio runs to an odd number
          of lines (9 here), so recheck the width if the wording changes. */}
      <div className="relative mt-14 md:my-auto">
        <p className="pointer-events-auto max-w-[20rem] text-[0.9rem] font-normal leading-[1.15]">
          I’m an engineer in NYC; I love the art of building full-stack apps and designing
          thoughtful &amp; beautiful interfaces and experiences. I’m interested
          in making space for art &amp; creativity in tech, learning by doing,
          and staying grounded through a growth mindset. At MongoDB, I
          engineer AI developer tooling and automations for our documentation team.
          I graduated from Barnard College of Columbia University with a degree
          in Computer Science.
        </p>

        <SelectedWorks />
      </div>

      <h1 className="outline-text mt-auto pt-16 md:mt-0 text-[14vw] font-normal leading-none md:ml-5 md:pt-0 md:text-[8.8vw]">
        Anika Malhotra
      </h1>
      {children}
    </ProjectScene>
  );
}

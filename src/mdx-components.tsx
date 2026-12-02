import type { MDXComponents } from "mdx/types";
import { ImageProps } from "next/image";
import DemoVideo from "./app/DemoVideo";
import ExpandableImage from "./app/ExpandableImage";

// Global styling for markdown rendered from .mdx files. Editing these classes
// restyles every project panel at once — no need to touch the content files.
const components: MDXComponents = {
  h2: ({ children }) => (
    <h2 className="border-b border-black/10 pb-2 pt-2 font-bold">{children}</h2>
  ),
  // Subheads sat at text-lg in the same weight and colour as body copy, so they
  // read as another paragraph rather than a break. Smaller, tracked-out, and
  // uppercase gives them contrast without adding visual weight — and matches
  // the uppercase treatment in the nav and project titles.
  h3: ({ children }) => (
    <h3 className="pt-2 text-sm uppercase tracking-[0.2em] opacity-50">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="leading-[1.7]">{children}</p>,
  ul: ({ children }) => (
    <ul className="list-disc pl-5 flex flex-col gap-2 leading-[1.7]">{children}</ul>
  ),
  a: ({ children, ...props }) => (
    <a className="underline" target="_blank" rel="noreferrer" {...props}>
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded bg-black/5 px-1.5 py-0.5 text-[0.85em] text-black/70">
      {children}
    </code>
  ),
  // next/image needs intrinsic dimensions to reserve layout space, but a
  // markdown ![]() has no way to pass them. `fill` sidesteps that by having
  // the image size itself to a positioned parent instead. ExpandableImage
  // also makes every project screenshot click-to-enlarge.
  img: (props) => <ExpandableImage {...(props as ImageProps)} />,
  // Collapsible section: <Section title="..."> in any .mdx file, plus `open` to
  // start expanded. Built on <details>, so it needs no JS and the browser opens
  // a collapsed section when you find-in-page.
  //
  // Note: styling has to live on a capitalized component like this one. Writing
  // <details> directly in .mdx bypasses this map and renders unstyled.
  Section: ({
    title,
    open,
    children,
  }: {
    title: string;
    open?: boolean;
    children?: React.ReactNode;
  }) => (
    <details open={open} className="group border-b border-black/10 pb-3 last:border-b-0 last:pb-0">
      {/* `flex` is what hides the native disclosure triangle: it stops the
          summary being a list-item, so there's no ::marker to suppress. */}
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold hover:opacity-60">
        {title}
        <span className="transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="flex flex-col gap-[1.6em] pt-5 pb-8">{children}</div>
    </details>
  ),
  // Captioned screenshot: title, then the image (still
  // click-to-enlarge). On its own a <Figure> spans the column; wrap two or
  // more in <Figures> to set them side by side. For phone screenshots, put
  // `portrait` on both. An .mp4 src autoplays and loops; give it `aspect` if it
  // isn't 16:9.
  Figure: ({
    title,
    src,
    alt,
    portrait,
    aspect,
  }: {
    title: string;
    src: string;
    alt?: string;
    portrait?: boolean;
    aspect?: string;
  }) => (
    <figure className="min-w-0">
      <figcaption className="mb-3 text-[0.9em] font-medium">
        {title}
      </figcaption>
      {src.endsWith(".mp4") ? (
        <DemoVideo src={src} alt={alt ?? title} aspect={aspect} />
      ) : (
        <ExpandableImage src={src} alt={alt ?? title} portrait={portrait} />
      )}
    </figure>
  ),
  Figures: ({
    children,
    portrait,
  }: {
    children?: React.ReactNode;
    portrait?: boolean;
  }) => (
    <div
      className={`grid gap-x-5 gap-y-8 ${
        portrait ? "grid-cols-2 sm:grid-cols-4 md:grid-cols-2" : "grid-cols-1 sm:grid-cols-2"
      }`}
    >
      {children}
    </div>
  ),
  // Grouping markers: <Intro> holds the opening narrative and <Details> the
  // collapsible <Section>s. Both just stack in the project page's
  // scrolling column (src/app/WORK/[slug]/page.tsx).
  Intro: ({ children }: { children?: React.ReactNode }) => (
    <div className="flex flex-col gap-[1.6em]">{children}</div>
  ),
  Details: ({ children }: { children?: React.ReactNode }) => (
    <div className="flex flex-col gap-3">{children}</div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}

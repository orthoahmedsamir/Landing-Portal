import type { Block } from "@/content/types";
import { cn } from "@/lib/cn";

/** Renders service/article body blocks with the design's typography. */
export function RichContent({ blocks, className }: { blocks: Block[]; className?: string }) {
  return (
    <div className={cn("space-y-5 text-sm leading-loose text-muted sm:text-[15px]", className)}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "p":
            return <p key={i}>{block.text}</p>;
          case "h":
            return (
              <h2 key={i} className="pt-2 text-lg font-bold text-ink sm:text-xl">
                {block.text}
              </h2>
            );
          case "list":
            return (
              <ul key={i} className="space-y-2 ps-5 font-medium text-ink marker:text-primary-500 [list-style:disc]">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "numbered":
            return <NumberedSections key={i} items={block.items} />;
        }
      })}
    </div>
  );
}

/**
 * Numbered sub-sections with teal headings. Uses an <ol> so numbering is semantic.
 * Figma: articles use "1. Title", service steps use "1-Title".
 */
export function NumberedSections({
  items,
  marker = "dot",
  className,
}: {
  items: { title: string; text: string }[];
  marker?: "dot" | "dash";
  className?: string;
}) {
  return (
    <ol className={cn("space-y-5", className)}>
      {items.map((item, i) => (
        <li key={item.title}>
          <h3 className={cn("flex text-base font-bold text-primary-500 sm:text-lg", marker === "dot" ? "gap-2" : "gap-0")}>
            <span dir="ltr" aria-hidden="true">
              {marker === "dot" ? `${i + 1}.` : `${i + 1}-`}
            </span>
            {item.title}
          </h3>
          <p className="mt-1 text-sm leading-loose text-muted sm:text-[15px]">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

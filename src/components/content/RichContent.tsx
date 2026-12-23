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

/** Numbered sub-sections with teal headings ("1. …"). Uses an <ol> so numbering is semantic. */
export function NumberedSections({
  items,
  className,
}: {
  items: { title: string; text: string }[];
  className?: string;
}) {
  return (
    <ol className={cn("space-y-5", className)}>
      {items.map((item, i) => (
        <li key={item.title}>
          <h3 className="flex gap-2 text-base font-bold text-primary-500 sm:text-lg">
            <span dir="ltr" aria-hidden="true">
              {i + 1}.
            </span>
            {item.title}
          </h3>
          <p className="mt-1 text-sm leading-loose text-muted sm:text-[15px]">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

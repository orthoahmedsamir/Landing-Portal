import Image from "next/image";
import { cn } from "@/lib/cn";

/** White ring around each icon, drifting gently (animate-float is off for reduced motion). */
const bubble =
  "animate-float absolute flex h-10 w-10 items-center justify-center rounded-full bg-white p-1 shadow-lg ring-1 ring-black/5 sm:h-12 sm:w-12";

/**
 * Decorative icons floating around the doctor in the home hero (as in the design): a pill on the
 * text side (on desktop, just past the end of the "no pain" note, level with it), and a knee on the
 * far side over the teal arc. Positioned in the hero's media column. Logical insets mirror them
 * between Arabic and English.
 */
export function HeroFloatingIcons() {
  return (
    <>
      <span aria-hidden="true" className={cn(bubble, "start-[6%] top-[13%] lg:start-[-13%] lg:top-[34%] ltr:lg:start-[-24%] ltr:lg:top-[31%]")}>
        <Image src="/images/hero/icon-pill.png" alt="" width={73} height={73} className="h-full w-full" />
      </span>
      <span
        aria-hidden="true"
        style={{ animationDelay: "-2.5s" }}
        className={cn(bubble, "end-[4%] top-[52%] lg:end-[-4%] lg:top-[50%]")}
      >
        <Image src="/images/hero/icon-knee.png" alt="" width={60} height={60} className="h-7 w-7 sm:h-9 sm:w-9" />
      </span>
    </>
  );
}

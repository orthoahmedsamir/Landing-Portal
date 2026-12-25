import { getTranslations } from "next-intl/server";
import { site } from "@/content/site";
import { Container } from "../ui/Container";
import { InlineVideo } from "./InlineVideo";

/** Doctor's intro video inside a laptop frame (PRD §5.12, About page). */
export async function VideoShowcase() {
  const t = await getTranslations("about.video");

  return (
    <section aria-labelledby="about-video-title" className="py-12 lg:py-16">
      <Container>
        <h2 id="about-video-title" className="sr-only">
          {t("title")}
        </h2>
        <div className="mx-auto max-w-[880px]">
          {/* Screen */}
          <div className="rounded-t-[1.25rem] bg-navy-900 p-2 shadow-[var(--shadow-soft)] ring-1 ring-black/10 sm:rounded-t-[1.75rem] sm:p-3.5">
            <div className="relative aspect-video overflow-hidden rounded-md bg-black sm:rounded-lg">
              <InlineVideo
                url={site.aboutVideoUrl}
                poster={site.images.aboutVideoPoster}
                posterFit="contain"
                title={t("title")}
                playLabel={t("play")}
              />
            </div>
          </div>
          {/* Base */}
          <div aria-hidden="true" className="relative -mx-[6%] h-3 rounded-b-[1.25rem] bg-gradient-to-b from-slate-200 to-slate-400 shadow-md sm:h-4">
            <div className="absolute inset-x-[42%] top-0 h-1.5 rounded-b-lg bg-slate-400/70" />
          </div>
        </div>
      </Container>
    </section>
  );
}

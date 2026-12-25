import { getLocale, getTranslations } from "next-intl/server";
import { getTestimonials } from "@/content/home";
import { Carousel } from "../ui/Carousel";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { VideoTestimonialCard } from "./VideoTestimonialCard";

/** Patient video testimonials (PRD §5.9). */
export async function TestimonialsSection() {
  const [t, locale] = await Promise.all([getTranslations("testimonials"), getLocale()]);
  const testimonials = getTestimonials(locale);
  if (testimonials.length === 0) return null;

  // play/rating keep their {name}/{rating} placeholders; the card fills them per item.
  const labels = { play: t.raw("play") as string, close: t("close"), rating: t.raw("rating") as string };

  return (
    <section aria-labelledby="testimonials-title" className="py-16 lg:py-24">
      <Container>
        <SectionHeading
          id="testimonials-title"
          showMark
          eyebrow={t("eyebrow")}
          title={t("title")}
          echo={1}
          subtitle={t("subtitle")}
        />
        <Carousel
          className="mx-auto mt-10 max-w-[1000px]"
          label={t("title")}
          prevLabel={t("prev")}
          nextLabel={t("next")}
          itemClassName="w-[78%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
        >
          {testimonials.map((item) => (
            <VideoTestimonialCard key={item.id} testimonial={item} labels={labels} />
          ))}
        </Carousel>
      </Container>
    </section>
  );
}

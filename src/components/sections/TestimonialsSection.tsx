import { getLocale, getTranslations } from "next-intl/server";
import { getTestimonials } from "@/content/home";
import { getRatings } from "@/content/ratings";
import { RatingCard } from "../cards/RatingCard";
import { Carousel } from "../ui/Carousel";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { PlatformRatings } from "./PlatformRatings";
import { VideoTestimonialCard } from "./VideoTestimonialCard";

/** Patient video testimonials (PRD §5.9). */
export async function TestimonialsSection() {
  const [t, locale] = await Promise.all([getTranslations("testimonials"), getLocale()]);
  const testimonials = getTestimonials(locale);
  const ratings = await getRatings(locale);
  if (testimonials.length === 0 && ratings.length === 0) return null;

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
        <div data-reveal>
          <PlatformRatings className="mt-10" />
        </div>
        {testimonials.length > 0 && (
          <div data-reveal>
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
          </div>
        )}
        {ratings.length > 0 && (
          <div data-reveal>
            <Carousel
              className="mx-auto mt-12 max-w-[1000px]"
              label={t("reviews")}
              autoPlay={4000}
              highlight
              prevLabel={t("prev")}
              nextLabel={t("next")}
              itemClassName="w-[78%] sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              {ratings.map((item, i) => (
                <RatingCard
                  key={item.id}
                  rating={item}
                  index={i}
                  labels={{ rating: labels.rating, readComment: t("readComment") }}
                />
              ))}
            </Carousel>
          </div>
        )}
      </Container>
    </section>
  );
}

import { Header } from "../layout/Header";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { Swirls } from "../ui/Swirls";

type Props = {
  eyebrow: string;
  title: string;
  /** Optional content (e.g. the article cover) that overlaps the hero's bottom edge (PRD §5.2). */
  overlap?: React.ReactNode;
};

/** Inner-page hero (PRD §5.2). */
export function PageHero({ eyebrow, title, overlap }: Props) {
  return (
    <section className="px-2 pt-2 sm:px-4 sm:pt-4">
      <div className="hero-frame relative overflow-hidden rounded-[1.75rem] text-white sm:rounded-[var(--radius-frame)]">
        <Swirls className="text-white/[0.04]" />
        <Header />
        <Container className={overlap ? "relative pb-28 pt-4 sm:pb-36 lg:pb-44" : "relative pb-14 pt-4 lg:pb-20"}>
          <SectionHeading as="h1" tone="dark" showMark eyebrow={eyebrow} title={title} />
        </Container>
      </div>
      {overlap && <Container className="relative -mt-20 sm:-mt-28 lg:-mt-36">{overlap}</Container>}
    </section>
  );
}

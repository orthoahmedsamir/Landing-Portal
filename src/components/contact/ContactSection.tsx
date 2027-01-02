import { Container } from "../ui/Container";
import { ClinicsSection } from "./ClinicsSection";
import { HelpCta } from "./HelpCta";

/** Pre-footer block on every page except Contact: clinics + "Need help?" (PRD §3). */
export function ContactSection() {
  return (
    <section aria-labelledby="clinics-title" className="pb-16 pt-6 lg:pb-24">
      <Container>
        <hr className="mx-auto mb-12 max-w-4xl border-primary-100 lg:mb-16" />
        <div data-reveal>
          <ClinicsSection />
        </div>
        <div data-reveal className="mt-16 lg:mt-20">
          <HelpCta />
        </div>
      </Container>
    </section>
  );
}

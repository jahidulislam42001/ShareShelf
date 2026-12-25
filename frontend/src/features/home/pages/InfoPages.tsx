import { ButtonLink } from '@/shared/components/Button';
import { Container, SceneBanner } from '@/shared/components/Layout';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useReveal } from '@/shared/hooks/useReveal';
import { HowItWorks } from '../components/HowItWorks';
import { PrivacySection } from '../components/PrivacySection';

export function HowItWorksPage() {
  useDocumentTitle('How it works');
  const root = useReveal<HTMLDivElement>();
  return (
    <div ref={root}><Container className="py-10 sm:py-12">
      <SceneBanner title="How ShareShelf works" description="Owners earn from things they rarely use. Borrowers pay for a few days instead of buying." />
      <div className="mt-16"><HowItWorks /></div>
      <div className="mt-20 flex flex-wrap justify-center gap-3"><ButtonLink to="/browse" size="lg">Browse items</ButtonLink><ButtonLink to="/items/new" size="lg" variant="outline">Lend something</ButtonLink></div>
    </Container></div>
  );
}

const advice: [string, string[]][] = [
  ['Before you meet', ['Read the other person’s reviews and profile.', 'Meet on campus in daylight: at the library, the canteen or the gate.', 'Pay only on ShareShelf. Money sent outside the site can’t be held or refunded.', 'Plan everything in the messages on the borrowing. You never have to give out your phone number.', 'Don’t write your home address in a listing, a message or a meeting point.', 'Owners: check that the person matches the student ID shown on the borrowing.']],
  ['At the handover', ['Owners: ask for a deposit on things that are expensive to repair.', 'Look at the item together and compare it with the condition report.', 'Try it before you leave, if you can.', 'Confirm the handover in the app only once the item has changed hands.']],
  ['If something goes wrong', ['Raise a concern on the borrowing. A moderator reviews it, with the borrower’s verified student ID at hand, and can pay the owner from the deposit.', 'Report listings or people that break the rules.', 'Block anyone you don’t want to hear from.', 'If you are in danger, contact your local emergency services first.']],
];
export function SafetyPage() {
  useDocumentTitle('Safety and privacy');
  const root = useReveal<HTMLDivElement>();
  return (
    <div ref={root}>
      <Container className="py-10 sm:py-12">
        <SceneBanner title="Safety and privacy" description="ShareShelf is for checked students of one university. These habits keep it comfortable for everyone." />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {advice.map(([title, items]) => (
            <section key={title} className="rounded-2xl border border-border bg-surface p-7"><h2 className="text-2xl">{title}</h2>
              <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-muted">{items.map((t) => <li key={t} className="border-t border-border pt-3">{t}</li>)}</ul></section>
          ))}
        </div>
      </Container>
      <PrivacySection />
    </div>
  );
}

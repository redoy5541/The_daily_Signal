import Plans from "@/components/Plans";
import { questions } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Pricing", "Starting prices for one-page sites, business sites and monthly care.", site.name);

export default function Pricing() {
  return (
    <>
      <section className="tone-terra">
        <div className="wrap">
          <h1>Honest, <em>simple</em> pricing</h1>
          <p className="lead">Starting prices. We confirm your quote in writing before any work begins.</p>
          <Plans />
        </div>
      </section>
      <section className="tone-sand">
        <div className="wrap faq">
          <h2>Common questions</h2>
          {questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </>
  );
}

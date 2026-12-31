import Link from "next/link";
import Art from "@/components/Art";
import Mock from "@/components/Mock";
import Tile from "@/components/Tile";
import { industries, steps } from "@/lib/content";

export default function Home() {
  return (
    <>
      <section className="showcase">
        <div className="intro">
          <h1>A website puts you on the map</h1>
          <Link className="btn white" href="/contact">Get started</Link>
          <p>Your quote is confirmed in writing before any work begins.</p>
        </div>
        <div className="previews">
          <Link className="preview side left" href="/work">
            <span className="preview-bar"><b>SHARP CUTS</b><span>Services / Book</span></span>
            <strong>Good hair,<br />no rush.</strong>
            <small>Sample design for a barber</small>
          </Link>
          <Link className="preview main" href="/demo/restaurant">
            <Art kind="oven" />
            <span className="preview-bar"><b>OLIVE AND EMBER</b><span>Menu / Gallery / Book</span></span>
            <strong>Ember</strong>
            <small>Open our restaurant demo →</small>
          </Link>
          <Link className="preview side right" href="/work">
            <span className="preview-bar"><b>BRIGHT HOME CO.</b><span>Areas / Quote</span></span>
            <strong>A cleaner<br />home.</strong>
            <small>Sample design for a cleaner</small>
          </Link>
        </div>
      </section>

      <section className="tone-sand">
        <div className="wrap">
          <h2>What we build</h2>
          <div className="bento">
            <Tile href="/services" tone="ink" size="big" title="New websites" text="A clear site that shows what you do, where you are and how to reach you." action="Explore services">
              <Mock title="Cooked over fire" button="Book a table" color="#4d5a36" rows={[["Margherita", "$15"], ["Tagliatelle", "$19"]]} />
            </Tile>
            <Tile href="/services" tone="terra" size="half" title="Redesigns" text="Replace a hard-to-use site with one that works well on phones." action="How it works" />
            <Tile href="/pricing" tone="olive" size="half" title="Hosting and updates" text="We keep your site online and make small changes for you." action="See monthly care" />
            <Tile href="/contact" tone="tangerine" size="wide" title="Tell us about your business" text="Share what you need and we will reply with next steps and a quote." action="Get a quote" />
          </div>
        </div>
      </section>

      <section className="tone-terra">
        <div className="wrap">
          <h2>Made for your kind of business</h2>
          <ul className="index">
            {industries.map((i) => (
              <li key={i.title}><Link href="/work"><h3>{i.title}</h3><p>{i.text}</p><span aria-hidden="true">→</span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="tone-ink">
        <div className="wrap">
          <h2>Four steps to launch</h2>
          <ol className="steps">
            {steps.map(([title, text], i) => <li key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
          <Link className="more" href="/pricing">See pricing</Link>
        </div>
      </section>

      <section className="tone-teal">
        <div className="wrap split">
          <h2>Built by Mehedi Redoy, main developer</h2>
          <div>
            <p className="lead">Six years in security, managing identity and access. Your domain stays in your name.</p>
            <Link className="more" href="/about">About me</Link>
          </div>
        </div>
      </section>

      <section className="tone-olive banner">
        <div className="wrap">
          <h2>Ready to start your website?</h2>
          <div className="actions"><Link className="btn" href="/contact">Get a quote</Link></div>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import Art from "@/components/Art";
import Mock from "@/components/Mock";
import Tile from "@/components/Tile";
import { industries, steps } from "@/lib/content";

export default function Home() {
  return (
    <>
      <section className="hero tone-teal">
        <div className="wrap hero-grid">
          <div>
            <h1>Websites built to <em>bring customers in</em></h1>
            <p className="lead">We design, build and look after websites for local businesses.</p>
            <div className="actions">
              <Link className="btn" href="/contact">Start your website</Link>
              <Link className="btn outline" href="/work">See the demo</Link>
            </div>
          </div>
          <div className="stage">
            <span className="tile t1">Mobile friendly</span>
            <span className="tile t2">Booking forms</span>
            <span className="tile t3">Menus and prices</span>
            <span className="tile t4">Maps and hours</span>
            <Link className="window" href="/demo/restaurant">
              <span className="bar" aria-hidden="true"><i /><i /><i /></span>
              <Art kind="pizza" />
              <span className="caption">Open our restaurant demo →</span>
            </Link>
          </div>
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

      <section className="tone-olive banner">
        <div className="wrap">
          <h2 className="huge">Ready when you are.</h2>
          <div className="actions"><Link className="btn" href="/contact">Get a quote</Link></div>
        </div>
      </section>
    </>
  );
}

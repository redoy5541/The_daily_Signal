import Link from "next/link";
import Art from "@/components/Art";
import { industries, services, steps } from "@/lib/content";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="mist">
        <div className="wrap split">
          <div>
            <h1>Websites that make your business stand out</h1>
            <p className="lead">We design, build and look after websites that help customers find you and get in touch.</p>
            <div className="actions">
              <Link className="btn" href="/contact">Start your website</Link>
              <Link className="btn ghost" href="/pricing">See pricing</Link>
            </div>
          </div>
          <figure className="stage">
            <span className="tile t1">Mobile friendly</span>
            <span className="tile t2">Booking forms</span>
            <span className="tile t3">Menus and prices</span>
            <span className="tile t4">Maps and hours</span>
            <Link className="window" href="/demo/restaurant">
              <span className="bar" aria-hidden="true"><i /><i /><i /></span>
              <Art kind="pizza" />
              <span className="caption">Open our restaurant demo</span>
            </Link>
          </figure>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>What we do</h2>
          <div className="grid">
            {services.map((s) => (
              <Link className="card" href="/services" key={s.title}><h3>{s.title}</h3><p>{s.text}</p><span className="more">See details</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mist">
        <div className="wrap split">
          <div>
            <h2>Built around your kind of business</h2>
            <p className="lead">Every business needs customers to find something different.</p>
            <div className="actions"><Link className="btn" href="/work">See the demo work</Link></div>
          </div>
          <div className="stack">
            {industries.map((i) => <div className="card" key={i.title}><h3>{i.title}</h3><p>{i.text}</p></div>)}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2>How it works</h2>
          <ol className="grid four">
            {steps.map(([title, text], i) => (
              <li className="card" key={title}><span className="step">Step {i + 1}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
          <div className="band">
            <div><h3>Ready to talk?</h3><p>Call or text <a href={`tel:${site.phoneLink}`}>{site.phone}</a></p></div>
            <Link className="btn" href="/contact">Get a quote</Link>
          </div>
        </div>
      </section>
    </>
  );
}

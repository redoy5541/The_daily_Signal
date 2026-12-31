import Link from "next/link";
import Art from "@/components/Art";
import { industries } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Demo work", "A multi-page restaurant demo site and the businesses we build for.", site.name);

export default function Work() {
  return (
    <>
      <section className="mist">
        <div className="wrap split">
          <div>
            <h1>Demo work</h1>
            <p className="lead">Olive and Ember is a made-up restaurant we built to show what your site could do: menu filters, a gallery and a booking form.</p>
            <div className="actions">
              <Link className="btn" href="/demo/restaurant">Open the demo</Link>
              <Link className="btn ghost" href="/demo/restaurant/menu">See its menu page</Link>
            </div>
          </div>
          <div className="card media"><Art kind="oven" label="Illustration of a wood-fired oven" /></div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>Who we build for</h2>
          <div className="grid">
            {industries.map((i) => <div className="card" key={i.title}><h3>{i.title}</h3><p>{i.text}</p></div>)}
          </div>
          <div className="actions"><Link className="btn" href="/contact">Ask about your business</Link></div>
        </div>
      </section>
    </>
  );
}

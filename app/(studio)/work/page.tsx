import Art from "@/components/Art";
import Mock from "@/components/Mock";
import Tile from "@/components/Tile";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Demo work", "A multi-page restaurant demo and sample layouts for local businesses.", site.name);

export default function Work() {
  return (
    <>
      <section className="tone-olive">
        <div className="wrap">
          <h1>See it <em>before</em> you buy it</h1>
          <p className="lead">Olive and Ember is a made-up restaurant we built to show what your site could do.</p>
          <div className="bento">
            <Tile href="/demo/restaurant" tone="wine" size="big" title="Olive and Ember" text="A complete restaurant demo with several pages." action="Open the demo"><Art kind="oven" /></Tile>
            <Tile href="/demo/restaurant/menu" tone="sand" size="half" title="Menu" text="Category filters and prices." action="View page"><Art kind="pasta" /></Tile>
            <Tile href="/demo/restaurant/gallery" tone="ink" size="half" title="Gallery" text="Pictures that open full size." action="View page"><Art kind="greens" /></Tile>
            <Tile href="/demo/restaurant/reserve" tone="tangerine" size="wide" title="Table requests" text="A demo booking form. Nothing is sent." action="Try it" />
          </div>
        </div>
      </section>
      <section className="tone-sand">
        <div className="wrap">
          <h2>Sample layouts for other trades</h2>
          <p className="lead">Illustrations of what a page could contain, not client work.</p>
          <div className="bento">
            <Tile href="/contact" tone="terra" size="pair" title="Salons and barbers" text="Services, prices and booking requests." action="Ask about yours">
              <Mock title="Sharp cuts, no rush" button="Request a time" color="#4a1822" rows={[["Haircut", "Price"], ["Color", "Price"]]} />
            </Tile>
            <Tile href="/contact" tone="ink" size="pair" title="Home services" text="Service areas, past jobs and quote requests." action="Ask about yours">
              <Mock title="A cleaner home" button="Get a quote" color="#285350" rows={[["Deep clean", "Quote"], ["Move out", "Quote"]]} />
            </Tile>
          </div>
        </div>
      </section>
    </>
  );
}

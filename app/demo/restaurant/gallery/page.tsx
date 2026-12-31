import Gallery from "@/components/Gallery";
import { pageMeta } from "@/lib/meta";
import { restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("Gallery", "A look at the oven and the dishes.", restaurant.name);

export default function GalleryPage() {
  return (
    <section className="tone-ink">
      <div className="wrap">
        <h1>From the <em>oven</em></h1>
        <p className="lead">Select a picture to enlarge it. Illustrations stand in for photos.</p>
        <Gallery />
      </div>
    </section>
  );
}

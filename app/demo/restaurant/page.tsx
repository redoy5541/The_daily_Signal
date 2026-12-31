import Link from "next/link";
import Art from "@/components/Art";
import { pageMeta } from "@/lib/meta";
import { categories, restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("Wood-fired kitchen", "Wood-fired food, fresh pasta and a warm table.", restaurant.name);

export default function DemoHome() {
  return (
    <>
      <section className="mist">
        <div className="wrap split">
          <div>
            <h1>Cooked over fire, shared at the table</h1>
            <p className="lead">Fresh pasta, wood-fired pizza and seasonal plates, made in our kitchen every day.</p>
            <div className="actions">
              <Link className="btn" href="/demo/restaurant/reserve">Book a table</Link>
              <Link className="btn ghost" href="/demo/restaurant/menu">See the menu</Link>
            </div>
          </div>
          <div className="stage">
            <span className="tile t1">Wood-fired pizza</span>
            <span className="tile t2">Fresh pasta</span>
            <span className="tile t3">Seasonal plates</span>
            <span className="tile t4">Made in house</span>
            <div className="card media"><Art kind="oven" label="Illustration of the wood oven" /></div>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>From our kitchen</h2>
          <div className="grid">
            {categories.map((c) => (
              <Link className="card media" href="/demo/restaurant/menu" key={c.id}>
                <Art kind={c.art} />
                <div><h3>{c.name}</h3><p>{c.items.map(([name]) => name).join(", ")}</p></div>
              </Link>
            ))}
          </div>
          <div className="band">
            <div><h3>Visit us</h3><p>{restaurant.street}, {restaurant.city}</p></div>
            <Link className="btn" href="/demo/restaurant/about">Hours and directions</Link>
          </div>
        </div>
      </section>
    </>
  );
}

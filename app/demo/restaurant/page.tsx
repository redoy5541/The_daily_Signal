import Link from "next/link";
import Art from "@/components/Art";
import Tile from "@/components/Tile";
import { pageMeta } from "@/lib/meta";
import { categories, restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("Wood-fired kitchen", "Wood-fired food, fresh pasta and a warm table.", restaurant.name);

const menu = "/demo/restaurant/menu";

export default function DemoHome() {
  const [starters, mains, desserts] = categories;
  return (
    <>
      <section className="hero cover">
        <Art kind="oven" />
        <div className="wrap">
          <h1>Cooked over fire,<br /><em>shared at the table</em></h1>
          <p className="lead">Fresh pasta, wood-fired pizza and seasonal plates, made in our kitchen every day.</p>
          <div className="actions">
            <Link className="btn" href="/demo/restaurant/reserve">Book a table</Link>
            <Link className="btn outline" href={menu}>See the menu</Link>
          </div>
        </div>
      </section>
      <section className="tone-sand">
        <div className="wrap">
          <h2>From our kitchen</h2>
          <div className="bento">
            <Tile href={menu} tone="ink" size="big" title={mains.name} text={mains.items.map(([n]) => n).join(", ")} action="See mains"><Art kind="pizza" /></Tile>
            <Tile href={menu} tone="terra" size="half" title={starters.name} text={starters.items.map(([n]) => n).join(", ")} action="See starters"><Art kind="bread" /></Tile>
            <Tile href={menu} tone="olive" size="half" title={desserts.name} text={desserts.items.map(([n]) => n).join(", ")} action="See desserts"><Art kind="dessert" /></Tile>
          </div>
        </div>
      </section>
      <section className="tone-terra banner">
        <div className="wrap">
          <h2 className="huge">Pull up a chair.</h2>
          <p className="lead">{restaurant.street}, {restaurant.city}</p>
          <div className="actions">
            <Link className="btn dark" href="/demo/restaurant/about">Hours and directions</Link>
            <Link className="more" href="/demo/restaurant/gallery">View the gallery</Link>
          </div>
        </div>
      </section>
    </>
  );
}

import MenuList from "@/components/MenuList";
import { pageMeta } from "@/lib/meta";
import { restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("Menu", "Starters, mains and desserts from the wood oven.", restaurant.name);

export default function Menu() {
  return (
    <section>
      <div className="wrap">
        <h1>Menu</h1>
        <p className="lead">Choose a category.</p>
        <MenuList />
      </div>
    </section>
  );
}

import ReserveForm from "@/components/ReserveForm";
import { pageMeta } from "@/lib/meta";
import { restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("Book a table", "Request a table (demo form).", restaurant.name);

export default function Reserve() {
  return (
    <section className="hero contact">
      <div className="halves">
        <div className="tone-terra">
          <h1>Save your <em>seat</em></h1>
          <p className="lead">For a real restaurant, this form would connect to a booking service or email. Here nothing is sent.</p>
          <p className="lead">Phone: <a href={`tel:${restaurant.phoneLink}`}><u>{restaurant.phone}</u></a></p>
        </div>
        <div className="tone-wine"><ReserveForm /></div>
      </div>
    </section>
  );
}

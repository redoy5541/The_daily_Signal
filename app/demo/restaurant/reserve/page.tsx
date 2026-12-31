import ReserveForm from "@/components/ReserveForm";
import { pageMeta } from "@/lib/meta";
import { restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("Book a table", "Request a table (demo form).", restaurant.name);

export default function Reserve() {
  return (
    <section className="dark">
      <div className="wrap split">
        <div>
          <h1>Book a table</h1>
          <p className="lead">For a real restaurant, this form would connect to a booking service or email. Here nothing is sent.</p>
          <p className="lead">Phone: <a href={`tel:${restaurant.phoneLink}`}><u>{restaurant.phone}</u></a></p>
        </div>
        <ReserveForm />
      </div>
    </section>
  );
}

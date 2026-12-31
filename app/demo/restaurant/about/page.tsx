import Art from "@/components/Art";
import { pageMeta } from "@/lib/meta";
import { restaurant } from "@/lib/restaurant";

export const metadata = pageMeta("About and visit", "Our neighborhood kitchen, opening hours and directions.", restaurant.name);

export default function About() {
  return (
    <>
      <section className="tone-sand">
        <div className="wrap split">
          <div>
            <h1>Fire, flour and <em>a long table</em></h1>
            <p className="lead">{restaurant.name} is a neighborhood kitchen built around a wood oven. We keep the menu short, buy what is in season and make our dough and pasta in house.</p>
          </div>
          <div className="panel"><Art kind="greens" label="Illustration of a plate of seasonal greens" /></div>
        </div>
      </section>
      <section className="tone-olive">
        <div className="wrap split">
          <div>
            <h2>Visit</h2>
            <p className="lead">{restaurant.street}<br />{restaurant.city}<br />Phone: <a href={`tel:${restaurant.phoneLink}`}><u>{restaurant.phone}</u></a></p>
            <div className="actions"><a className="btn" href={restaurant.map} target="_blank" rel="noopener noreferrer">Get directions</a></div>
          </div>
          <div className="hours">
            <h3>Hours</h3>
            <ul className="menu">{restaurant.hours.map(([day, time]) => <li key={day}><b><span>{day}</span><span>{time}</span></b></li>)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}

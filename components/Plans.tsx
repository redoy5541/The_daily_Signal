import Link from "next/link";
import { plans } from "@/lib/content";

const tones = ["ivory", "ink", "olive"];

export default function Plans() {
  return (
    <div className="plans">
      {plans.map((plan, i) => (
        <div className={`plan tone-${tones[i]}${plan.featured ? " featured" : ""}`} key={plan.name}>
          <h2>{plan.name}</h2>
          <p className="price"><small>From</small> {plan.price} <small>{plan.unit}</small></p>
          <ul className="ticks">{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
          <Link className={`btn${plan.featured ? "" : " dark"}`} href={`/contact?plan=${plan.name}`}>Ask about {plan.name}</Link>
        </div>
      ))}
    </div>
  );
}

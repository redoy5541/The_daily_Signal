import Link from "next/link";
import { plans } from "@/lib/content";

export default function Plans() {
  return (
    <div className="grid">
      {plans.map((plan) => (
        <div className={`card price${plan.featured ? " featured" : ""}`} key={plan.name}>
          <h3>{plan.name}</h3>
          <b><small>From </small>{plan.price} <small>{plan.unit}</small></b>
          <ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
          <Link className={`btn${plan.featured ? "" : " ghost"}`} href={`/contact?plan=${plan.name}`}>Ask about {plan.name}</Link>
        </div>
      ))}
    </div>
  );
}

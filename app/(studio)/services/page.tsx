import Link from "next/link";
import { services, steps } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Services", "New websites, redesigns, hosting and updates for small businesses.", site.name);

export default function Services() {
  return (
    <>
      <section className="mist">
        <div className="wrap">
          <h1>Services</h1>
          <p className="lead">A new site, a better version of the one you have, or someone to look after it.</p>
          <div className="grid">
            {services.map((s) => (
              <div className="card" key={s.title}>
                <h2 className="small">{s.title}</h2><p>{s.text}</p>
                <ul className="ticks">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section>
        <div className="wrap split">
          <div>
            <h2>From first talk to launch</h2>
            <p className="lead">You see a draft and request changes before anything goes live.</p>
            <div className="actions"><Link className="btn" href="/contact">Start a conversation</Link></div>
          </div>
          <ol className="stack">
            {steps.map(([title, text], i) => <li className="card" key={title}><span className="step">Step {i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>
    </>
  );
}

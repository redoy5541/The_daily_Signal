import Link from "next/link";
import Mock from "@/components/Mock";
import { services, steps } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Services", "New websites, redesigns, hosting and updates for small businesses.", site.name);

const looks = [
  { tone: "sand", title: "Your shop, online", button: "Get directions", color: "#4d5a36", rows: [["Open today", "9 to 6"], ["Find us", "Map"]] },
  { tone: "terra", title: "Fresh look, same business", button: "Book now", color: "#1b1a19", rows: [["Haircut", "Price"], ["Beard trim", "Price"]] },
  { tone: "olive", title: "Looked after", button: "Request a change", color: "#a6432b", rows: [["Hosting", "✓"], ["Updates", "✓"]] },
] as const;

export default function Services() {
  return (
    <>
      <section className="tone-wine">
        <div className="wrap">
          <h1>A website that <em>works as hard</em> as you do</h1>
          <p className="lead">A new site, a better version of the one you have, or someone to look after it.</p>
        </div>
      </section>
      {services.map((s, i) => {
        const look = looks[i];
        return (
          <section className={`tone-${look.tone}`} key={s.title}>
            <div className={`wrap split${i % 2 ? " flip" : ""}`}>
              <div>
                <h2>{s.title}</h2>
                <p className="lead">{s.text}</p>
                <ul className="ticks">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <div className="actions"><Link className="btn dark" href="/contact">Ask about this</Link></div>
              </div>
              <Mock title={look.title} button={look.button} color={look.color} rows={look.rows.map(([a, b]) => [a, b])} />
            </div>
          </section>
        );
      })}
      <section className="tone-ink">
        <div className="wrap">
          <h2>From first talk to launch</h2>
          <ol className="steps">{steps.map(([title, text], i) => <li key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>
    </>
  );
}

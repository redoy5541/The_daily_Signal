import Link from "next/link";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("About", "Web Builders is run by a cybersecurity engineer with six years of experience.", site.name);

const habits = [
  ["Your accounts, your name", "Your domain is registered to you, so you keep control of it."],
  ["Only the access needed", "I ask for the permissions a job requires, and remove mine when you no longer need my help."],
  ["Safer sign-ins", "I turn on multi-factor sign-in wherever a service offers it."],
];

export default function About() {
  return (
    <>
      <section className="tone-teal">
        <div className="wrap split">
          <div>
            <h1>Websites from a security engineer</h1>
            <p className="lead">I’m {site.owner}, the person behind {site.name}.</p>
          </div>
          <div>
            <p className="statement">I have worked as a cybersecurity engineer for the past six years, managing identity and access management: who can sign in to what, and what they are allowed to do.</p>
            <p className="lead">I bring the same care to websites for local businesses.</p>
          </div>
        </div>
      </section>
      <section className="tone-sand">
        <div className="wrap">
          <h2>How I look after your business</h2>
          <ol className="steps three">
            {habits.map(([title, text], i) => <li key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>
      <section className="tone-ink banner">
        <div className="wrap">
          <h2>Tell me about your business</h2>
          <div className="actions"><Link className="btn" href="/contact">Get a quote</Link></div>
        </div>
      </section>
    </>
  );
}

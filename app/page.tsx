import ContactForm from "@/components/ContactForm";
import { site } from "@/lib/site";

const services = [
  ["New websites", "A clear site that shows what you do, where you are and how to reach you."],
  ["Redesigns", "Replace an old or hard-to-use site with one that works well on phones."],
  ["Hosting and updates", "We keep your site online and make small changes when you need them."],
];

const industries = [
  ["Restaurants and cafes", "Menu, opening hours, directions and table requests."],
  ["Salons and barbers", "Services, prices, photos of your work and booking requests."],
  ["Home services", "Service areas, past jobs and quote requests for cleaners and contractors."],
];

const steps = [
  ["Talk", "You tell us about your business and goals."],
  ["Design", "We build a first draft for you to review."],
  ["Refine", "You request changes within the agreed rounds."],
  ["Launch", "We publish the site on your domain."],
];

const plans = [
  { name: "Starter", price: site.setupPrice, unit: "one time", items: ["One-page website", "Works on phones", "Contact details and map link", "2 rounds of changes"] },
  { name: "Business", price: site.businessPrice, unit: "one time", featured: true, items: ["Up to 5 pages", "Works on phones", "Enquiry form", "Basic search engine setup", "2 rounds of changes"] },
  { name: "Care", price: site.monthlyPrice, unit: "per month", items: ["Hosting", "Small monthly updates", "Help when something breaks"] },
];

const questions = [
  ["What do I need to provide?", "Your business details, services, prices, logo and photos. We can talk through anything you do not have yet."],
  ["Is the domain included?", "No. The domain is a separate yearly cost, registered in your name."],
  ["How long does it take?", "It depends on the size of the site. We agree on a date before work starts."],
  ["How do I pay?", "Half before work starts and half when you approve the site, before launch."],
];

export default function Home() {
  return (
    <>
      <header className="top">
        <nav className="wrap">
          <a className="brand" href="#">{site.name}</a>
          <a className="link" href="#services">Services</a>
          <a className="link" href="#work">Demo</a>
          <a className="link" href="#pricing">Pricing</a>
          <a className="link" href="#faq">FAQ</a>
          <a className="btn" href="#contact">Get a quote</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="wrap split">
            <div>
              <h1>Websites that make your business <em>stand out</em></h1>
              <p className="lead">We design, build and look after websites that help customers find you and get in touch.</p>
              <div className="actions">
                <a className="btn" href="#contact">Start your website</a>
                <a className="btn ghost" href="#pricing">See pricing</a>
              </div>
            </div>
            <figure className="stage">
              <span className="tile t1">Mobile friendly</span>
              <span className="tile t2">Booking forms</span>
              <span className="tile t3">Menus and prices</span>
              <span className="tile t4">Maps and hours</span>
              <div className="window" aria-hidden="true">
                <div className="bar"><i /><i /><i /></div>
                <div className="mock"><strong>Cooked over fire, shared at the table</strong><span>Book a table</span></div>
                <ul className="rows">
                  <li><b>Margherita pizza</b><b>$15</b></li>
                  <li><b>Tagliatelle ragu</b><b>$19</b></li>
                </ul>
              </div>
              <figcaption>Preview of our restaurant demo</figcaption>
            </figure>
          </div>
        </section>

        <section id="services" className="glow">
          <div className="wrap">
            <h2>What we do</h2>
            <div className="grid">
              {services.map(([title, text]) => (
                <div className="card" key={title}><h3>{title}</h3><p>{text}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="mist">
          <div className="wrap">
            <h2>Built around your kind of business</h2>
            <div className="grid">
              {industries.map(([title, text]) => (
                <div className="card" key={title}><h3>{title}</h3><p>{text}</p></div>
              ))}
            </div>
            <div className="actions"><a className="btn" href="/demo/restaurant.html">View the restaurant demo</a></div>
          </div>
        </section>

        <section>
          <div className="wrap">
            <h2>How it works</h2>
            <ol className="grid four">
              {steps.map(([title, text], i) => (
                <li className="card" key={title}><span className="step">Step {i + 1}</span><h3>{title}</h3><p>{text}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section id="pricing" className="mist">
          <div className="wrap">
            <h2>Simple pricing</h2>
            <p className="lead">Starting prices. We confirm your quote in writing before any work begins.</p>
            <div className="grid">
              {plans.map((plan) => (
                <div className={`card price${plan.featured ? " featured" : ""}`} key={plan.name}>
                  <h3>{plan.name}</h3>
                  <b><small>From </small>{plan.price} <small>{plan.unit}</small></b>
                  <ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  <a className={`btn${plan.featured ? "" : " ghost"}`} href="#contact">Ask about {plan.name}</a>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
            <h2>Common questions</h2>
            {questions.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section id="contact" className="dark">
          <div className="wrap split">
            <div>
              <h2>Tell us about your business</h2>
              <p className="lead">Share what you need and we will reply with next steps and a quote.</p>
              <p className="lead">Call or text: <a href={`tel:${site.phoneLink}`}><u>{site.phone}</u></a></p>
              <p className="lead">Email: <a href={`mailto:${site.email}`}><u>{site.email}</u></a></p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer><div className="wrap">&copy; {new Date().getFullYear()} {site.name} · {site.phone} · {site.email}</div></footer>
    </>
  );
}

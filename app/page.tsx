import ContactForm from "@/components/ContactForm";
import { site } from "@/lib/site";

const services = [
  ["New website", "A clear, mobile-friendly site with your services, hours and contact details."],
  ["Redesign", "A fresh look for a site that is old or hard to use on a phone."],
  ["Updates and hosting", "We keep your site online and make small changes each month."],
];

const steps = [
  ["Talk", "Tell us about your business and what you need."],
  ["Draft", "We build a first version for you to review."],
  ["Changes", "You ask for edits until it matches what we agreed."],
  ["Launch", "We publish it on your domain."],
];

const card = "rounded-2xl border border-white/10 bg-white/5 p-6";
const wrap = "mx-auto max-w-5xl px-5 py-16";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#050816]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
          <strong className="mr-auto text-lg">{site.name}</strong>
          <a href="#services">Services</a>
          <a href="#examples">Examples</a>
          <a href="#pricing">Pricing</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className={`${wrap} py-24`}>
          <h1 className="max-w-3xl text-5xl font-black tracking-tight sm:text-7xl">
            Websites for <span className="text-fuchsia-400">local businesses</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/70">
            Help customers find you, see what you offer and get in touch.
          </p>
          <a href="#contact" className="mt-8 inline-block rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-7 py-3 font-bold">
            Get a free sample
          </a>
        </section>

        <section id="services" className={wrap}>
          <h2 className="text-3xl font-bold">Services</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {services.map(([title, text]) => (
              <div key={title} className={card}>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 text-white/70">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="examples" className={wrap}>
          <h2 className="text-3xl font-bold">Example</h2>
          <div className={`${card} mt-6`}>
            <h3 className="text-xl font-bold">Restaurant website (demo)</h3>
            <p className="mt-2 text-white/70">A made-up restaurant that shows a menu, hours and booking form.</p>
            <a href="/demo/restaurant.html" className="mt-4 inline-block text-cyan-300 underline">View the demo</a>
          </div>
        </section>

        <section id="pricing" className={wrap}>
          <h2 className="text-3xl font-bold">Pricing</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className={card}>
              <p className="text-4xl font-black">From {site.setupPrice}</p>
              <p className="mt-2 text-white/70">One-time website setup</p>
            </div>
            <div className={card}>
              <p className="text-4xl font-black">From {site.monthlyPrice}/month</p>
              <p className="mt-2 text-white/70">Hosting and small updates. Domain costs are extra.</p>
            </div>
          </div>
        </section>

        <section className={wrap}>
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-4">
            {steps.map(([title, text], index) => (
              <li key={title} className={card}>
                <h3 className="font-bold">{index + 1}. {title}</h3>
                <p className="mt-2 text-white/70">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className={wrap}>
          <h2 className="text-3xl font-bold">Get a free sample</h2>
          <ContactForm />
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-white/60">{site.name}</footer>
    </>
  );
}

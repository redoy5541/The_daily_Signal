import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Contact", "Tell us about your business and get a website quote.", site.name);

export default function Contact() {
  return (
    <section className="hero contact">
      <div className="halves">
        <div className="tone-terra">
          <h1>Let’s <em>talk</em></h1>
          <p className="lead">Share what you need and we will reply with next steps and a quote.</p>
          <p className="lead">Call or text: <a href={`tel:${site.phoneLink}`}><u>{site.phone}</u></a></p>
          <p className="lead">Email: <a href={`mailto:${site.email}`}><u>{site.email}</u></a></p>
        </div>
        <div className="tone-ink"><Suspense fallback={<p className="form">Loading the form…</p>}><ContactForm /></Suspense></div>
      </div>
    </section>
  );
}

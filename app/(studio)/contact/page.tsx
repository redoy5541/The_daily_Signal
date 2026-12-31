import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata = pageMeta("Contact", "Tell us about your business and get a website quote.", site.name);

export default function Contact() {
  return (
    <section className="dark">
      <div className="wrap split">
        <div>
          <h1>Tell us about your business</h1>
          <p className="lead">Share what you need and we will reply with next steps and a quote.</p>
          <p className="lead">Call or text: <a href={`tel:${site.phoneLink}`}><u>{site.phone}</u></a></p>
          <p className="lead">Email: <a href={`mailto:${site.email}`}><u>{site.email}</u></a></p>
        </div>
        <Suspense fallback={<p className="form">Loading the form…</p>}><ContactForm /></Suspense>
      </div>
    </section>
  );
}

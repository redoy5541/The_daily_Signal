"use client";

import { site } from "@/lib/site";

const field = "mt-1 w-full rounded-lg border border-white/15 bg-white/5 p-3 outline-none focus:border-fuchsia-400";

export default function ContactForm() {
  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = `Name: ${data.get("name")}\nBusiness: ${data.get("business")}\n\n${data.get("message")}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Free website sample")}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={send} className="mt-6 max-w-md space-y-4">
      <label className="block">Your name<input name="name" required className={field} /></label>
      <label className="block">Business name<input name="business" required className={field} /></label>
      <label className="block">What do you need?<textarea name="message" rows={4} required className={field} /></label>
      <button className="rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-6 py-3 font-bold">Create email</button>
      <p className="text-sm text-white/60">This opens your email app. Press send there, or write to {site.email}.</p>
    </form>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { plans } from "@/lib/content";
import { site } from "@/lib/site";

export default function ContactForm() {
  const chosen = useSearchParams().get("plan") ?? "";

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = `Name: ${data.get("name")}\nBusiness: ${data.get("business")}\nPlan: ${data.get("plan")}\n\n${data.get("message")}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Website enquiry")}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="form" onSubmit={send}>
      <label>Your name<input name="name" autoComplete="name" required /></label>
      <label>Business name<input name="business" autoComplete="organization" required /></label>
      <label>Plan
        <select name="plan" key={chosen} defaultValue={chosen || "Not sure yet"}>
          <option>Not sure yet</option>
          {plans.map((plan) => <option key={plan.name}>{plan.name}</option>)}
        </select>
      </label>
      <label>What do you need?<textarea name="message" rows={4} required /></label>
      <button className="btn">Create email</button>
      <small>This opens your email app. Press send there, or write to {site.email}.</small>
    </form>
  );
}

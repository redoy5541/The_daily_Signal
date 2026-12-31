"use client";

import { useState } from "react";

export default function ReserveForm() {
  const [summary, setSummary] = useState("");

  function check(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSummary(`${data.get("name")}, ${data.get("guests")} guest(s) on ${data.get("date")} at ${data.get("time")}.`);
  }

  // The earliest date is set on focus so it uses the visitor's own day
  const today = (e: React.FocusEvent<HTMLInputElement>) => { e.target.min = new Date().toLocaleDateString("en-CA"); };

  return (
    <form className="form" onSubmit={check} onChange={() => setSummary("")}>
      <label>Name<input name="name" autoComplete="name" required /></label>
      <label>Date<input name="date" type="date" onFocus={today} required /></label>
      <label>Time<input name="time" type="time" required /></label>
      <label>Guests<input name="guests" type="number" min="1" max="20" defaultValue="2" required /></label>
      <label>Phone<input name="phone" type="tel" autoComplete="tel" required /></label>
      <button className="btn">Try the form</button>
      <small role="status">{summary ? `Demo only, nothing was sent. You entered: ${summary}` : "This is a demo form. No table is booked."}</small>
    </form>
  );
}

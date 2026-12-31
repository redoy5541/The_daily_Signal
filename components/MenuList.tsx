"use client";

import { useState } from "react";
import Art from "@/components/Art";
import { categories } from "@/lib/restaurant";

export default function MenuList() {
  const [active, setActive] = useState("all");
  const shown = categories.filter((c) => active === "all" || c.id === active);

  return (
    <>
      <div className="filters" role="group" aria-label="Menu categories">
        {[{ id: "all", name: "All" }, ...categories].map((c) => (
          <button type="button" key={c.id} className={`btn${active === c.id ? "" : " outline"}`} aria-pressed={active === c.id} onClick={() => setActive(c.id)}>{c.name}</button>
        ))}
      </div>
      {shown.map((c) => (
        <div className="course" key={c.id}>
          <div className="panel"><Art kind={c.art} /></div>
          <div>
            <h2>{c.name}</h2>
            <ul className="menu">
              {c.items.map(([name, price, text]) => (
                <li key={name}><b><span>{name}</span><span>{price}</span></b><small>{text}</small></li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </>
  );
}

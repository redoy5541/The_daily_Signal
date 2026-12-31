"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type Props = { brand: string; home: string; links: [string, string][]; action: [string, string] };

export default function Header({ brand, home, links, action }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className={path === "/" ? "top over" : "top"} onKeyDown={(e) => e.key === "Escape" && close()}>
      <nav className="wrap" aria-label="Main">
        <Link className="brand" href={home} onClick={close}>{brand}</Link>
        <button type="button" className="toggle" aria-expanded={open} aria-controls="menu-links" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <div id="menu-links" className={open ? "links open" : "links"}>
          {links.map(([label, href]) => (
            <Link key={href} className="link" href={href} onClick={close} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
          <Link className="btn" href={action[1]} onClick={close}>{action[0]}</Link>
        </div>
      </nav>
    </header>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { restaurant } from "@/lib/restaurant";

export const metadata: Metadata = { robots: { index: false } };

const base = "/demo/restaurant";
const links: [string, string][] = [["Home", base], ["Menu", `${base}/menu`], ["Gallery", `${base}/gallery`], ["About and visit", `${base}/about`]];

export default function DemoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="resto">
      <p className="note">Demo website. This restaurant is made up. <Link href="/work">Back to our work</Link></p>
      <Header brand={restaurant.name} home={base} links={links} action={["Book a table", `${base}/reserve`]} />
      <main>{children}</main>
      <Footer brand={restaurant.name} links={links} note={`${restaurant.street}, ${restaurant.city}`} />
    </div>
  );
}

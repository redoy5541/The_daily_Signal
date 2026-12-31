import Link from "next/link";
import Header from "@/components/Header";
import { site } from "@/lib/site";

const links: [string, string][] = [["Home", "/"], ["Services", "/services"], ["Work", "/work"], ["Pricing", "/pricing"], ["Contact", "/contact"]];

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Header brand={site.name} home="/" links={links} action={["Get a quote", "/contact"]} />
      <main>{children}</main>
      <footer>
        <div className="wrap foot">
          <span>&copy; {new Date().getFullYear()} {site.name}</span>
          <nav aria-label="Footer">{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <span><a href={`tel:${site.phoneLink}`}>{site.phone}</a> · <a href={`mailto:${site.email}`}>{site.email}</a></span>
        </div>
      </footer>
    </>
  );
}

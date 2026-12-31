import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { site } from "@/lib/site";

const links: [string, string][] = [["Home", "/"], ["Services", "/services"], ["Work", "/work"], ["Pricing", "/pricing"], ["About", "/about"], ["Contact", "/contact"]];

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="studio">
      <Header brand={site.name} home="/" links={links} action={["Get a quote", "/contact"]} />
      <main>{children}</main>
      <Footer brand={site.name} links={links} note={<><a href={`tel:${site.phoneLink}`}>{site.phone}</a> · <a href={`mailto:${site.email}`}>{site.email}</a></>} />
    </div>
  );
}

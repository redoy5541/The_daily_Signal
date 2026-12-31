import Link from "next/link";

export default function Footer({ brand, links, note }: { brand: string; links: [string, string][]; note: React.ReactNode }) {
  return (
    <footer className="tone-ink">
      <div className="wrap">
        <p className="wordmark">{brand}</p>
        <div className="foot">
          <span>&copy; {new Date().getFullYear()} {brand}</span>
          <nav aria-label="Footer">{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <span>{note}</span>
        </div>
      </div>
    </footer>
  );
}

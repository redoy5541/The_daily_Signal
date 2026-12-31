import Link from "next/link";

type Props = {
  href: string;
  tone: "ivory" | "ink" | "terra" | "olive" | "sand" | "wine" | "tangerine" | "teal";
  size?: "big" | "half" | "pair" | "third" | "wide";
  title: string;
  text: string;
  action: string;
  children?: React.ReactNode;
};

export default function Tile({ href, tone, size = "third", title, text, action, children }: Props) {
  return (
    <Link href={href} className={`tile-card tone-${tone} ${size}`}>
      <div className="tile-copy">
        <h3>{title}</h3>
        <p>{text}</p>
        <span className="more">{action}</span>
      </div>
      {children && <div className="tile-visual">{children}</div>}
    </Link>
  );
}

import type { Art as Kind } from "@/lib/restaurant";

// Drawn placeholders. Swap for real photos (next/image) when you have them.
const drawings: Record<Kind, React.ReactNode> = {
  pizza: <><circle cx="200" cy="150" r="105" fill="#d89a52" /><circle cx="200" cy="150" r="88" fill="#b23a1e" />{[[165, 120], [235, 135], [190, 190], [240, 185], [155, 170], [205, 105]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="17" fill="#f3e6c8" />)}{[[200, 148], [170, 150], [222, 165]].map(([x, y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="13" ry="7" fill="#4f7a3a" />)}</>,
  pasta: <><circle cx="200" cy="150" r="112" fill="#efe6d4" /><circle cx="200" cy="150" r="82" fill="#e2d5bd" />{[0, 30, 60, 90, 120, 150].map((a) => <ellipse key={a} cx="200" cy="150" rx="66" ry="28" fill="none" stroke="#e3b455" strokeWidth="9" transform={`rotate(${a} 200 150)`} />)}<circle cx="200" cy="148" r="30" fill="#8f2f1c" /></>,
  bread: <><rect x="85" y="95" width="230" height="120" rx="58" fill="#c98a45" />{[140, 190, 240].map((x) => <path key={x} d={`M${x} 115l30 70`} stroke="#7a4a22" strokeWidth="12" strokeLinecap="round" />)}<circle cx="300" cy="215" r="38" fill="#f3ead8" /></>,
  dessert: <><ellipse cx="200" cy="215" rx="120" ry="28" fill="#efe6d4" /><path d="M140 210l18-105h84l18 105z" fill="#f6e7c4" /><ellipse cx="200" cy="105" rx="42" ry="13" fill="#b23a1e" /><circle cx="200" cy="92" r="15" fill="#8f2f1c" /></>,
  greens: <><circle cx="200" cy="150" r="112" fill="#efe6d4" />{[[170, 130, -30], [225, 125, 35], [195, 175, 80], [150, 175, 20], [245, 172, -50]].map(([x, y, a]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="46" ry="22" fill="#5f8a45" transform={`rotate(${a} ${x} ${y})`} />)}<circle cx="195" cy="150" r="14" fill="#d9542f" /></>,
  oven: <><path d="M80 250V160a120 110 0 0 1 240 0v90z" fill="#a4553a" /><path d="M135 250v-65a65 60 0 0 1 130 0v65z" fill="#2a1512" /><path d="M200 165c35 35 35 75 0 80-35-5-35-45 0-80z" fill="#e9a15b" /><path d="M200 200c17 18 17 38 0 41-17-3-17-23 0-41z" fill="#f6d27a" /></>,
};

export default function Art({ kind, label }: { kind: Kind; label?: string }) {
  return (
    <svg className="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {drawings[kind]}
    </svg>
  );
}

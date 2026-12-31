import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="hero tone-teal">
        <div className="wrap">
          <h1>Page not found</h1>
          <p className="lead">That address does not exist.</p>
          <div className="actions"><Link className="btn" href="/">Go to the home page</Link></div>
        </div>
      </section>
    </main>
  );
}

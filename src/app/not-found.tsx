import Link from "next/link";

export default function NotFound() {
  return (
    <section className="nf" data-theme="light">
      <p className="mono">Error 404 · Sheet not found</p>
      <h1>This drawing is missing from the set.</h1>
      <Link href="/" className="nf__link">Return to the studio →</Link>
    </section>
  );
}

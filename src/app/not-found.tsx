import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="shell empty-state">
      <p className="eyebrow">404 / NOT FOUND</p>
      <h1>This one isn’t in the collection.</h1>
      <p>The page or product you’re looking for could not be found.</p>
      <Link href="/" className="button primary">
        Back to the collection ↗
      </Link>
    </main>
  );
}

"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="shell empty-state">
      <h1>Something didn’t load.</h1>
      <p>
        Please try again. Your bag is saved when browser storage is available.
      </p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}

export default function Home() {
  return (
    <main style={{ maxWidth: 720 }}>
      <h1>publisher-frontend-noise-demo</h1>
      <p>
        This sample app emits custom span data simulating a publisher web property carrying
        third-party ad and analytics scripts. Run <code>npm run load</code> to populate Sentry
        with span data across page-render, ad-fill, content-paint, analytics-dispatch, and
        error-beacon experiences.
      </p>
      <p>
        See <code>README.md</code> for the routes and span attributes.
      </p>
    </main>
  );
}

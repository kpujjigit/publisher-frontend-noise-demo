export const metadata = {
  title: "publisher-frontend-noise-demo",
  description: "Sentry custom span instrumentation demo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: 24, color: "#111" }}>
        {children}
      </body>
    </html>
  );
}

/**
 * Separate root layout for the Sanity studio: it sits outside the localized
 * site tree and must not render the public navigation or footer.
 */
export default function StudioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trip Sheet | Golden Murugavilas Transports",
  description: "Create and print transport trip sheets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

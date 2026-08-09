import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Counter POS",
  description: "A minimal interview POS demo",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}


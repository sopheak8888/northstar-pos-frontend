import type { Metadata } from "next";
import { KeepWarm } from "@/components/keep-warm";
import "./globals.css";

export const metadata: Metadata = {
  title: "Northstar POS",
  description: "Secure inventory and checkout workspace",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <KeepWarm />
        {children}
      </body>
    </html>
  );
}

import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "LeadSpark",
  description: "AI sales system for medical clinics",
  icons: { icon: "logo.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

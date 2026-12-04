import type { ReactNode } from "react";

export const metadata = {
  title: "LeadSpark",
  description: "AI sales system for medical clinics",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

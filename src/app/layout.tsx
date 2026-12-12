import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Model / Mind — AI Study Tracker",
  description: "A 16-week, hands-on roadmap for learning to build and ship language models.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

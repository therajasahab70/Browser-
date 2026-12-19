import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Power Browser 24",
  description: "A lightweight web browsing dashboard",
  manifest: "/manifest.webmanifest",
  themeColor: "#090d18"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
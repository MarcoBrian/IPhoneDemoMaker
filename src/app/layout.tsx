import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "60fps Mockup — iPhone mockup generator",
  description:
    "Wrap your screenshots in realistic iPhone frames instantly. Free, fast, no sign-up required.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-zinc-950 text-white antialiased">{children}</body>
    </html>
  );
}

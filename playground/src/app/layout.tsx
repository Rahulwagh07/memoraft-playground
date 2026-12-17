import "./globals.css";
import { ThemeScript } from "@/components/theme-script";
export const metadata = {
  title: "memoraft",
  description:
    "Explore semantic and episodic memory, connect events to facts, and see what your agent recalls.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}

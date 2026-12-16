import "@fontsource-variable/dm-sans/wght.css";
import "./globals.css";
export const metadata = {
  title: "Memoraft Playground — Memory for AI agents",
  description:
    "Explore semantic and episodic memory, connect events to facts, and see what your agent recalls.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{document.documentElement.classList.toggle("dark",localStorage.getItem("raft-theme")==="dark")}catch{}',
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html:
          'try{document.documentElement.classList.toggle("dark",localStorage.getItem("raft-theme")==="dark")}catch{}',
      }}
    />
  );
}

import { STORAGE_KEYS } from "@/lib/storage";

/** Applies the saved theme before first paint to avoid a flash. */
export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
    STORAGE_KEYS.theme,
  )});t=t?JSON.parse(t):null;var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}

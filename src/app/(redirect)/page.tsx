import kk from "../../../messages/kk.json";
import ru from "../../../messages/ru.json";
import { LocaleRedirect } from "./LocaleRedirect";

export default function RootPage() {
  return (
    <>
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/kk" />
      </noscript>
      <LocaleRedirect />
      <p className="text-muted">
        <span lang="kk">{kk.meta.redirecting}</span> · <span lang="ru">{ru.meta.redirecting}</span>
      </p>
    </>
  );
}

import { Fragment } from "react";

/** Renders *word* fragments as emphasized English text. */
export function renderEmphasis(text: string) {
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <em key={i} lang="en" className="font-semibold not-italic text-brand-strong">
        {part}
      </em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

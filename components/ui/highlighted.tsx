/** Renders `text` with the first occurrence of `highlight` in the brand gradient. */
export function Highlighted({ text, highlight }: { text: string; highlight?: string | null }) {
  const start = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || start === -1) return text;
  return (
    <>
      {text.slice(0, start)}
      <span className="brand-text">{highlight}</span>
      {text.slice(start + highlight.length)}
    </>
  );
}

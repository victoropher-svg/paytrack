/** The PayTrack mark: a quarter ring sheltering a coin. */
export function Mark({
  size,
  ring = "#fff",
  coin = "#9fe0ff",
  className,
}: {
  size?: number;
  ring?: string;
  coin?: string;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M2 22A20 20 0 0 1 22 2v7A13 13 0 0 0 9 22Z" fill={ring} />
      <circle cx="17.5" cy="17.5" r="4" fill={coin} />
    </svg>
  );
}

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .map((word) => [...word][0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`brand-fill grid flex-none place-items-center rounded-full font-bold text-white ${className}`}
    >
      {initials}
    </span>
  );
}

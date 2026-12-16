import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Apexgrowth home">
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden="true">
        <path d="M16 3 29 28h-7.5L16 16.5 10.5 28H3L16 3Z" />
      </svg>
      <span className="text-lg font-semibold tracking-tight">Apexgrowth</span>
    </Link>
  );
}
import Link from "next/link";
import { Droplet } from "lucide-react";

export default function Logo({ compact = false, onClick }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex items-center gap-2.5"
      aria-label="Life Drop home"
    >
      <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-content shadow-sm">
        <Droplet className="size-5 fill-current" />
      </span>
      {!compact && (
        <span className="font-display text-2xl font-bold tracking-tight">
          Life Drop
        </span>
      )}
    </Link>
  );
}

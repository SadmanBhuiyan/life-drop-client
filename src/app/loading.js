import { Droplet, Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center gap-3 py-20">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Droplet className="size-7 fill-current" />
      </span>
      <p className="flex items-center gap-2 text-sm font-semibold text-base-content/65">
        <Loader2 className="size-4 animate-spin" /> Loading...
      </p>
    </div>
  );
}

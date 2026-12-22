import Link from "next/link";
import { Droplet } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-base-100 px-6 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Droplet className="size-10 fill-current" />
      </span>
      <p className="eyebrow mt-6 text-primary">404</p>
      <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
        This page could not be found
      </h1>
      <p className="mt-3 max-w-md text-base-content/65">
        The page you are looking for was moved or never existed. Let&apos;s get
        you back to safety.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary rounded-full">
          Back to home
        </Link>
        <Link href="/donation-requests" className="btn btn-outline rounded-full">
          View donation requests
        </Link>
      </div>
    </div>
  );
}

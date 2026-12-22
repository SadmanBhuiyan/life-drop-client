"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

export default function GlobalError({ error, reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-base-100 px-6 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-warning/15 text-warning">
        <TriangleAlert className="size-10" />
      </span>
      <h1 className="mt-6 font-display text-4xl font-bold">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-base-content/65">
        {error?.message ||
          "An unexpected error happened while loading this page."}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-primary rounded-full" onClick={reset}>
          <RotateCcw className="size-4" /> Try again
        </button>
        <Link href="/" className="btn btn-outline rounded-full">
          Back to home
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/logo";
import ThemeToggle from "@/components/theme-toggle";

export default function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-base-200">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-accent/70 via-base-100 to-base-200" />

      <header className="page-shell flex h-16 items-center justify-between">
        <Logo />
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link href="/" className="btn btn-ghost btn-sm rounded-full">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>
      </header>

      <main className="page-shell flex flex-1 items-center justify-center py-8 lg:py-12">
        {children}
      </main>
    </div>
  );
}

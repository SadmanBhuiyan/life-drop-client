"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { initials } from "@/lib/format";
import { roleLabel } from "@/lib/roles";
import Logo from "@/components/logo";
import ThemeToggle from "@/components/theme-toggle";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const user = session?.user;

  const links = [{ href: "/donation-requests", label: "Donation Requests" }];

  if (user) {
    links.push({ href: "/funding", label: "Funding" });
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    const { error } = await authClient.signOut();

    if (error) {
      setSigningOut(false);
      toast.error(error.message || "We could not sign you out. Please try again.");
      return;
    }

    toast.success("You have been logged out");
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      isActive(href)
        ? "bg-primary text-primary-content"
        : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-base-300/70 bg-base-100/90 backdrop-blur-md">
      <div className="page-shell flex h-16 items-center justify-between gap-4">
        <Logo />

        <div className="hidden items-center gap-6 md:flex">
          <nav className="flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />

            {isPending ? (
              <span className="size-9 animate-pulse rounded-full bg-base-300" />
            ) : user ? (
              <div className="dropdown dropdown-end">
                <button
                  type="button"
                  tabIndex={0}
                  className="btn btn-ghost btn-circle ml-1"
                  aria-label="Open account menu"
                >
                  <span className="avatar">
                    <span className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name || "User avatar"}
                          width={36}
                          height={36}
                          className="size-full object-cover"
                        />
                      ) : (
                        initials(user.name)
                      )}
                    </span>
                  </span>
                </button>

                <ul
                  tabIndex={0}
                  className="dropdown-content menu z-50 mt-3 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
                >
                  <li className="pointer-events-none">
                    <div className="block cursor-default px-2 py-1.5">
                      <span className="block truncate text-sm font-semibold">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs font-normal text-base-content/60">
                        {user.email}
                      </span>
                      <span className="badge badge-soft badge-primary badge-xs mt-1.5">
                        {roleLabel(user.role)}
                      </span>
                    </div>
                  </li>
                  <div className="my-1 h-px bg-base-300" />
                  <li>
                    <Link href="/dashboard">
                      <LayoutDashboard className="size-4" /> Dashboard
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="text-error"
                    >
                      <LogOut className="size-4" />
                      {signingOut ? "Logging out..." : "Logout"}
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm rounded-full">
                Login
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="btn btn-ghost btn-circle btn-sm"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-base-300 bg-base-100 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  isActive(link.href)
                    ? "bg-primary text-primary-content"
                    : "text-base-content hover:bg-base-200"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-base-300 pt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name || "User avatar"}
                        width={40}
                        height={40}
                        className="size-full object-cover"
                      />
                    ) : (
                      initials(user.name)
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-base-content/60">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn btn-outline btn-sm rounded-full"
                  >
                    <LayoutDashboard className="size-4" /> Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="btn btn-error btn-outline btn-sm rounded-full"
                  >
                    <LogOut className="size-4" />
                    {signingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="btn btn-primary w-full rounded-full"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
